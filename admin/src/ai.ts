import { httpsCallable } from 'firebase/functions';

import { functions } from './firebase';
import type { Currency, Lang, QuoteDay, QuoteItem } from './model';

/** Kinds of messages to a customer; the same keys as the assistant function and the templates. */
export type MsgKind = 'reply' | 'quote' | 'followup' | 'balance' | 'info' | 'thanks' | 'custom';

export type QuoteDraft = {
  title: string;
  intro: string;
  days: QuoteDay[];
  includes: string[];
  excludes: string[];
  items: QuoteItem[];
  currency: Currency;
  notes: string;
  message: string;
};

type QuoteAsk = {
  task: 'quote';
  agencyId: string;
  lang: Lang;
  brief: string;
  clientName: string;
  people: number;
  start: string;
  end: string;
  offerId: string;
  currency: Currency;
};
type MessageAsk = { task: 'message'; agencyId: string; lang: Lang; kind: MsgKind; facts: string; draft: string; instructions: string };

const call = httpsCallable<QuoteAsk | MessageAsk, unknown>(functions, 'assistant', { timeout: 190_000 });

export const draftQuote = (a: Omit<QuoteAsk, 'task'>) => call({ task: 'quote', ...a }).then((r) => r.data as QuoteDraft);
export const draftMessage = (a: Omit<MessageAsk, 'task'>) => call({ task: 'message', ...a }).then((r) => (r.data as { text: string }).text);

/** The assistant's errors, in Arabic. */
export function aiError(e: unknown) {
  const code = String((e as { code?: string })?.code ?? '');
  const msg = String((e as { message?: string })?.message ?? '');
  if (code.endsWith('resource-exhausted')) return 'بلغت وكالتك حدّ المساعد لهذا الشهر. اطلب من إدارة المنصة رفعه.';
  if (code.endsWith('permission-denied') || code.endsWith('unauthenticated')) return 'ليست لديك صلاحية استعمال المساعد لهذه الوكالة.';
  if (code.endsWith('not-found') && !msg.includes('agency')) return 'المساعد غير مفعّل بعد على المنصة.';
  if (code.endsWith('unavailable')) return 'المساعد مشغول الآن، أعد المحاولة بعد دقيقة.';
  if (msg === 'refused') return 'لم يقبل المساعد هذا الطلب. أعد صياغته.';
  if (msg === 'api key') return 'مفتاح المساعد غير صالح. على إدارة المنصة مراجعته.';
  if (code.endsWith('deadline-exceeded')) return 'استغرق المساعد وقتًا طويلًا. أعد المحاولة.';
  return `تعذّر الوصول إلى المساعد (${msg || code}).`;
}
