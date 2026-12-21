/**
 * GoTassili Cloud Functions.
 *
 * assistant: the agencies' writing assistant in the dashboard. It drafts a trip quote from a short
 * brief and the agency's own trips, or a message to a customer. The Claude API key stays here, in
 * Secret Manager (firebase functions:secrets:set ANTHROPIC_API_KEY); the browser never sees it.
 * Each agency has a monthly number of requests (agencies/{id}.aiLimit, 100 when unset), counted in
 * aiUsage/{agencyId} with the tokens used, so the cost stays under control.
 */
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { defineSecret } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import * as z from 'zod/v4';

initializeApp();
const db = getFirestore();
const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');

const MODEL = 'claude-opus-5-5';
const DEFAULT_LIMIT = 100;
const LANG_NAME = { ar: 'Arabic (Modern Standard, warm and simple)', fr: 'French', en: 'English' } as const;

// ---- what the dashboard sends ----

const Lang = z.enum(['ar', 'fr', 'en']);
const QuoteInput = z.object({
  task: z.literal('quote'),
  agencyId: z.string().min(1).max(40),
  lang: Lang,
  brief: z.string().max(4000),
  clientName: z.string().max(120).default(''),
  people: z.number().int().min(1).max(60).default(2),
  start: z.string().max(10).default(''),
  end: z.string().max(10).default(''),
  offerId: z.string().max(40).default(''),
  currency: z.enum(['DZD', 'EUR', 'USD']).default('EUR'),
});
const MessageInput = z.object({
  task: z.literal('message'),
  agencyId: z.string().min(1).max(40),
  lang: Lang,
  kind: z.enum(['reply', 'quote', 'followup', 'balance', 'info', 'thanks', 'custom']),
  facts: z.string().max(4000),
  draft: z.string().max(4000).default(''),
  instructions: z.string().max(1000).default(''),
});
const Input = z.discriminatedUnion('task', [QuoteInput, MessageInput]);

// ---- what Claude returns (structured outputs) ----

const QuoteDraft = z.object({
  title: z.string(),
  intro: z.string(),
  days: z.array(z.object({ title: z.string(), text: z.string() })),
  includes: z.array(z.string()),
  excludes: z.array(z.string()),
  items: z.array(z.object({ label: z.string(), qty: z.number(), unitPrice: z.number() })),
  currency: z.enum(['DZD', 'EUR', 'USD']),
  notes: z.string(),
  message: z.string(),
});
const MessageDraft = z.object({ text: z.string() });

const SYSTEM = `You are the writing assistant of a travel agency that runs desert trips in Djanet and the Tassili n'Ajjer national park (Algeria): rock-art sites, dunes, bivouacs, 4x4 and trekking.
You write for the agency's customers, in the agency's name.
- Use only the facts you are given about the agency, its trips, prices, dates and the customer. Never invent a price, a date, a permit rule or a promise. When something needed is missing, write a short placeholder in square brackets, such as [meeting point], so the agency fills it in.
- Be warm, clear and concise; no emojis unless the agency's own text uses them; no markdown headings.
- Write only in the language you are asked for.`;

const monthKey = () => {
  const d = new Date();
  return `${d.getUTCFullYear()}_${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

type Offer = Record<string, unknown> & { id: string };
const pick = (l: unknown, lang: 'ar' | 'fr' | 'en') => {
  if (!l || typeof l !== 'object') return typeof l === 'string' ? l : '';
  const o = l as Record<string, string>;
  return o[lang] || o.fr || o.ar || o.en || '';
};

/** A compact, language-picked summary of a trip for the prompt. */
function describeOffer(o: Offer, lang: 'ar' | 'fr' | 'en', full: boolean) {
  const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => pick(x, lang)).filter(Boolean) : []);
  const tiers = Array.isArray(o.priceTiers) ? (o.priceTiers as { people: number; perPerson: number }[]) : [];
  const price =
    typeof o.priceDzd === 'number' ? `${o.priceDzd} DZD per person`
    : tiers.length ? tiers.map((t) => `${t.perPerson} ${o.currency ?? 'EUR'} per person from ${t.people} people`).join('; ')
    : 'price not published';
  const modes = Array.isArray(o.modes) ? (o.modes as string[]).map((m) => ({ car: 'by 4x4', camel: 'on foot with camels' })[m]).filter(Boolean) : [];
  const lines = [`Trip "${pick(o.title, lang)}" (id ${o.id}), ${o.days} days${modes.length ? `, ${modes.join(' and ')}` : ''}. Price: ${price}.`];
  if (full) {
    lines.push(`Description: ${pick(o.description, lang)}`);
    const program = Array.isArray(o.program) ? (o.program as Record<string, unknown>[]) : [];
    program.forEach((d, i) => lines.push(`Day ${i + 1}: ${pick(d.title, lang)}. ${pick(d.text, lang)}${d.night ? ` Night: ${pick(d.night, lang)}.` : ''}`));
    const inc = list(o.includes);
    const exc = list(o.excludes);
    if (inc.length) lines.push(`Included: ${inc.join('; ')}`);
    if (exc.length) lines.push(`Not included: ${exc.join('; ')}`);
    if (o.payment) lines.push(`Payment terms: ${pick(o.payment, lang)}`);
  }
  return lines.join('\n');
}

const KIND_GOAL: Record<z.infer<typeof MessageInput>['kind'], string> = {
  reply: 'a first reply to a new booking request: thank them, confirm what they asked for, and ask the one or two questions needed to prepare a quote',
  quote: 'a short message that goes with the quote link: what the quote covers and an invitation to ask questions',
  followup: 'a polite follow-up on a quote sent a few days ago, without pressure, offering to adapt it',
  balance: 'a reminder of the balance still to pay before the departure, with the amount and the date',
  info: 'practical information before the departure: meeting point and time, what to bring, documents, the guide',
  thanks: 'a thank-you after the trip, asking for a short review and inviting them back',
  custom: 'the message described in the instructions',
};

export const assistant = onCall(
  { region: 'europe-west1', secrets: [ANTHROPIC_API_KEY], timeoutSeconds: 180, memory: '512MiB', maxInstances: 5 },
  async (request) => {
    const email = request.auth?.token.email;
    if (!email || request.auth?.token.email_verified !== true) throw new HttpsError('unauthenticated', 'sign in');
    const parsed = Input.safeParse(request.data);
    if (!parsed.success) throw new HttpsError('invalid-argument', 'bad request');
    const input = parsed.data;

    const agencySnap = await db.doc(`agencies/${input.agencyId}`).get();
    if (!agencySnap.exists) throw new HttpsError('not-found', 'agency');
    const agency = agencySnap.data()!;
    const isAdmin = (await db.doc(`admins/${email}`).get()).exists;
    if (!isAdmin && !(Array.isArray(agency.managers) && agency.managers.includes(email))) {
      throw new HttpsError('permission-denied', 'not this agency');
    }

    // count the request first, so parallel calls cannot pass the limit
    const usageRef = db.doc(`aiUsage/${input.agencyId}`);
    const m = monthKey();
    const limit = typeof agency.aiLimit === 'number' ? agency.aiLimit : DEFAULT_LIMIT;
    await db.runTransaction(async (t) => {
      const used = ((await t.get(usageRef)).get(`m_${m}`) as number | undefined) ?? 0;
      if (used >= limit) throw new HttpsError('resource-exhausted', `limit ${limit}`);
      t.set(usageRef, { agencyId: input.agencyId, [`m_${m}`]: used + 1 }, { merge: true });
    });

    try {
      const lang = input.lang;
      const agencyText = [
        `Agency: ${agency.name}, ${agency.city || 'Djanet'}. Licence: ${agency.license || 'n/a'}.`,
        `Contact: phone ${agency.phone || '-'}, WhatsApp ${agency.whatsapp || '-'}, e-mail ${agency.email || '-'}.`,
        pick(agency.description, lang) && `About the agency: ${pick(agency.description, lang)}`,
      ].filter(Boolean).join('\n');

      if (input.task === 'quote') {
        const offers = (await db.collection('offers').where('agencyId', '==', input.agencyId).limit(20).get()).docs.map(
          (d) => ({ id: d.id, ...d.data() }) as Offer,
        );
        const chosen = offers.find((o) => o.id === input.offerId);
        const prompt = [
          agencyText,
          offers.length ? `The agency's trips:\n${offers.map((o) => describeOffer(o, lang, o === chosen)).join('\n\n')}` : 'The agency has not published trips yet.',
          chosen ? `The quote is based on the trip "${pick(chosen.title, lang)}"; adapt it to the request.` : 'Choose the closest trip, or build a program from the request if none fits.',
          `Customer: ${input.clientName || '[name]'}, ${input.people} people.` +
            (input.start ? ` Dates: ${input.start}${input.end ? ` to ${input.end}` : ''}.` : ' Dates not fixed yet.'),
          `What the customer asked, and the agency's notes:\n${input.brief || '(nothing more)'}`,
          `Write a quote in ${LANG_NAME[lang]}: a title, a short personal intro, a day-by-day program, what is included and not included, and price lines (items) in ${input.currency} built only from the agency's prices above (qty is the number of people or units; use unitPrice 0 when no price is known and say so in notes). notes holds payment terms and anything the agency must check. message is a short WhatsApp message (3 to 5 lines) that will go with the link to the quote.`,
        ].join('\n\n');
        const res = await draft(QuoteDraft, prompt, 'medium');
        await count(usageRef, m, res.usage);
        return res.out;
      }

      const prompt = [
        agencyText,
        `Write ${KIND_GOAL[input.kind]}, in ${LANG_NAME[lang]}, to send by WhatsApp or e-mail. Plain text, short paragraphs, signed with the agency's name.`,
        `Facts:\n${input.facts}`,
        input.draft && `The agency's current draft, to improve or rewrite:\n${input.draft}`,
        input.instructions && `The agency's instructions: ${input.instructions}`,
      ].filter(Boolean).join('\n\n');
      const res = await draft(MessageDraft, prompt, 'low');
      await count(usageRef, m, res.usage);
      return res.out;
    } catch (e) {
      // a failed call is not counted against the month
      await usageRef.set({ [`m_${m}`]: FieldValue.increment(-1) }, { merge: true });
      if (e instanceof HttpsError) throw e;
      if (e instanceof Anthropic.RateLimitError) throw new HttpsError('unavailable', 'busy');
      if (e instanceof Anthropic.AuthenticationError) throw new HttpsError('failed-precondition', 'api key');
      if (e instanceof Anthropic.APIError) throw new HttpsError('internal', `claude ${e.status}`);
      throw new HttpsError('internal', String((e as Error)?.message ?? e));
    }
  },
);

type Usage = { input_tokens: number; output_tokens: number };

async function count(ref: FirebaseFirestore.DocumentReference, m: string, usage: Usage) {
  await ref.set(
    { [`in_${m}`]: FieldValue.increment(usage.input_tokens), [`out_${m}`]: FieldValue.increment(usage.output_tokens) },
    { merge: true },
  );
}

async function draft<S extends z.ZodType>(schema: S, prompt: string, effort: 'low' | 'medium'): Promise<{ out: z.infer<S>; usage: Usage }> {
  const key = ANTHROPIC_API_KEY.value();
  if (process.env.FUNCTIONS_EMULATOR === 'true' && key === 'mock') return { out: mock(schema) as z.infer<S>, usage: { input_tokens: 0, output_tokens: 0 } };

  const client = new Anthropic({ apiKey: key });
  const res = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 12000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort, format: betaZodOutputFormat(schema) },
    system: SYSTEM,
    messages: [{ role: 'user', content: prompt }],
  });
  if (res.stop_reason === 'refusal') throw new HttpsError('failed-precondition', 'refused');
  if (res.stop_reason === 'max_tokens' || res.parsed_output == null) throw new HttpsError('internal', 'incomplete answer');
  return { out: res.parsed_output as z.infer<S>, usage: res.usage };
}

/** Emulator only (key "mock"): a canned answer, to try the dashboard without spending. */
function mock(schema: z.ZodType) {
  if (schema === MessageDraft) return { text: 'Bonjour,\n\nCeci est un message d’essai écrit par l’émulateur.\n\nL’agence' };
  return {
    title: 'Tassili : Sefar et Jabbaren',
    intro: 'Merci pour votre demande. Voici notre proposition pour votre groupe.',
    days: [
      { title: 'Arrivée à Djanet', text: 'Accueil à l’aéroport, installation au campement.' },
      { title: 'Montée vers Jabbaren', text: 'Randonnée avec ânes, nuit en bivouac.' },
    ],
    includes: ['Guide', 'Repas', 'Transport 4x4'],
    excludes: ['Vols', 'Visa'],
    items: [{ label: 'Circuit 7 jours', qty: 3, unitPrice: 800 }],
    currency: 'EUR',
    notes: 'Acompte de 30 % à la réservation.',
    message: 'Bonjour, voici notre proposition pour votre séjour au Tassili.',
  };
}
