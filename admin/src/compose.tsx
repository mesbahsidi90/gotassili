import { useState } from 'react';

import { aiError, draftMessage, type MsgKind } from './ai';
import { digits, LANG_LABEL, type Lang } from './model';
import { Drawer, toast } from './ui';

/** What a message is about; the template and the assistant both use it. */
export type MsgFacts = {
  name: string;
  agency: string;
  trip?: string;
  dates?: string;
  people?: number;
  link?: string;
  amount?: string;
  extra?: string;
};

export const KIND_LABEL: Record<MsgKind, string> = {
  reply: 'ردّ على طلب جديد',
  quote: 'إرسال عرض السعر',
  followup: 'متابعة عرض',
  balance: 'تذكير بالمبلغ الباقي',
  info: 'معلومات قبل السفر',
  thanks: 'شكر بعد الرحلة',
  custom: 'رسالة حرّة',
};

const T: Record<Lang, Record<MsgKind, (f: MsgFacts) => string>> = {
  ar: {
    reply: (f) => `السلام عليكم ${f.name}،\n\nشكرًا على طلبكم${f.trip ? ` لرحلة «${f.trip}»` : ''}${f.dates ? ` (${f.dates})` : ''}. يسعدنا أن نرافقكم في التاسيلي.\nلنُعدّ لكم عرضًا مناسبًا: كم عدد المسافرين بالضبط، وهل تواريخكم ثابتة؟\n\n${f.agency}`,
    quote: (f) => `السلام عليكم ${f.name}،\n\nهذا عرضنا لرحلتكم${f.trip ? ` «${f.trip}»` : ''}${f.dates ? ` (${f.dates})` : ''}:\n${f.link ?? ''}\n\nفيه البرنامج يومًا بيوم والسعر وما يشمله. نحن في الخدمة لأي سؤال أو تعديل.\n\n${f.agency}`,
    followup: (f) => `السلام عليكم ${f.name}،\n\nهل اطّلعتم على عرضنا${f.trip ? ` لرحلة «${f.trip}»` : ''}؟ ${f.link ? `\n${f.link}\n` : ''}\nإن أردتم تعديل البرنامج أو التواريخ فنحن جاهزون.\n\n${f.agency}`,
    balance: (f) => `السلام عليكم ${f.name}،\n\nموعد رحلتكم${f.trip ? ` «${f.trip}»` : ''} يقترب${f.dates ? ` (${f.dates})` : ''}. نذكّركم بالمبلغ الباقي: ${f.amount ?? '[المبلغ]'}، يُدفع قبل الانطلاق.\n\nشكرًا لكم،\n${f.agency}`,
    info: (f) => `السلام عليكم ${f.name}،\n\nرحلتكم${f.trip ? ` «${f.trip}»` : ''} ${f.dates ? `(${f.dates}) ` : ''}على الأبواب!\n- مكان اللقاء وموعده: [مكان اللقاء]\n- أحضروا: حذاء مشي، قبعة، نظارات شمسية، ملابس دافئة لليل، وجواز السفر.\n- المرشد: [اسم المرشد ورقمه]\n\nنراكم قريبًا،\n${f.agency}`,
    thanks: (f) => `السلام عليكم ${f.name}،\n\nشكرًا لأنكم سافرتم معنا${f.trip ? ` في «${f.trip}»` : ''}. نتمنى أن تكون الرحلة قد أعجبتكم.\nيسعدنا رأيكم في بضع كلمات، وأهلًا بكم في التاسيلي من جديد.\n\n${f.agency}`,
    custom: (f) => `السلام عليكم ${f.name}،\n\n\n\n${f.agency}`,
  },
  fr: {
    reply: (f) => `Bonjour ${f.name},\n\nMerci pour votre demande${f.trip ? ` pour « ${f.trip} »` : ''}${f.dates ? ` (${f.dates})` : ''}. Nous serons ravis de vous accueillir au Tassili.\nPour préparer une proposition adaptée : combien de voyageurs exactement, et vos dates sont-elles fixes ?\n\n${f.agency}`,
    quote: (f) => `Bonjour ${f.name},\n\nVoici notre proposition pour votre voyage${f.trip ? ` « ${f.trip} »` : ''}${f.dates ? ` (${f.dates})` : ''} :\n${f.link ?? ''}\n\nVous y trouverez le programme jour par jour, le prix et ce qu’il comprend. N’hésitez pas pour toute question ou modification.\n\n${f.agency}`,
    followup: (f) => `Bonjour ${f.name},\n\nAvez-vous pu consulter notre proposition${f.trip ? ` pour « ${f.trip} »` : ''} ?${f.link ? `\n${f.link}` : ''}\nSi vous souhaitez adapter le programme ou les dates, nous sommes à votre disposition.\n\n${f.agency}`,
    balance: (f) => `Bonjour ${f.name},\n\nVotre départ${f.trip ? ` pour « ${f.trip} »` : ''} approche${f.dates ? ` (${f.dates})` : ''}. Pour rappel, le solde restant est de ${f.amount ?? '[montant]'}, à régler avant le départ.\n\nMerci,\n${f.agency}`,
    info: (f) => `Bonjour ${f.name},\n\nVotre voyage${f.trip ? ` « ${f.trip} »` : ''} ${f.dates ? `(${f.dates}) ` : ''}arrive bientôt !\n- Rendez-vous : [lieu et heure]\n- À prévoir : chaussures de marche, chapeau, lunettes de soleil, vêtements chauds pour la nuit, passeport.\n- Votre guide : [nom et téléphone]\n\nÀ très bientôt,\n${f.agency}`,
    thanks: (f) => `Bonjour ${f.name},\n\nMerci d’avoir voyagé avec nous${f.trip ? ` (« ${f.trip} »)` : ''}. Nous espérons que le désert vous a plu.\nVotre avis en quelques mots nous ferait très plaisir. Au plaisir de vous revoir au Tassili !\n\n${f.agency}`,
    custom: (f) => `Bonjour ${f.name},\n\n\n\n${f.agency}`,
  },
  en: {
    reply: (f) => `Hello ${f.name},\n\nThank you for your request${f.trip ? ` for "${f.trip}"` : ''}${f.dates ? ` (${f.dates})` : ''}. We would be glad to welcome you to the Tassili.\nTo prepare the right proposal: how many travellers exactly, and are your dates fixed?\n\n${f.agency}`,
    quote: (f) => `Hello ${f.name},\n\nHere is our proposal for your trip${f.trip ? ` "${f.trip}"` : ''}${f.dates ? ` (${f.dates})` : ''}:\n${f.link ?? ''}\n\nIt has the day-by-day program, the price and what it includes. Any question or change, just ask.\n\n${f.agency}`,
    followup: (f) => `Hello ${f.name},\n\nDid you have a chance to look at our proposal${f.trip ? ` for "${f.trip}"` : ''}?${f.link ? `\n${f.link}` : ''}\nWe are happy to adapt the program or the dates.\n\n${f.agency}`,
    balance: (f) => `Hello ${f.name},\n\nYour trip${f.trip ? ` "${f.trip}"` : ''} is coming up${f.dates ? ` (${f.dates})` : ''}. A reminder that the balance of ${f.amount ?? '[amount]'} is due before departure.\n\nThank you,\n${f.agency}`,
    info: (f) => `Hello ${f.name},\n\nYour trip${f.trip ? ` "${f.trip}"` : ''} ${f.dates ? `(${f.dates}) ` : ''}is almost here!\n- Meeting point and time: [place and time]\n- Bring: walking shoes, a hat, sunglasses, warm clothes for the night, your passport.\n- Your guide: [name and phone]\n\nSee you soon,\n${f.agency}`,
    thanks: (f) => `Hello ${f.name},\n\nThank you for travelling with us${f.trip ? ` on "${f.trip}"` : ''}. We hope you enjoyed the desert.\nA few words about your trip would mean a lot to us. You are welcome back in the Tassili anytime!\n\n${f.agency}`,
    custom: (f) => `Hello ${f.name},\n\n\n\n${f.agency}`,
  },
};

export const template = (lang: Lang, kind: MsgKind, f: MsgFacts) => T[lang][kind](f);

const SUBJECT: Record<Lang, Record<MsgKind, string>> = {
  ar: { reply: 'طلبكم للرحلة', quote: 'عرض رحلتكم', followup: 'عرض رحلتكم', balance: 'المبلغ الباقي لرحلتكم', info: 'معلومات رحلتكم', thanks: 'شكرًا لكم', custom: 'رحلتكم' },
  fr: { reply: 'Votre demande de voyage', quote: 'Votre proposition de voyage', followup: 'Votre proposition de voyage', balance: 'Solde de votre voyage', info: 'Informations pour votre voyage', thanks: 'Merci !', custom: 'Votre voyage' },
  en: { reply: 'Your trip request', quote: 'Your trip proposal', followup: 'Your trip proposal', balance: 'Balance for your trip', info: 'Information for your trip', thanks: 'Thank you!', custom: 'Your trip' },
};

const factsText = (f: MsgFacts) =>
  [
    `Customer: ${f.name}`,
    f.trip && `Trip: ${f.trip}`,
    f.dates && `Dates: ${f.dates}`,
    f.people && `Travellers: ${f.people}`,
    f.amount && `Amount: ${f.amount}`,
    f.link && `Link to include as is: ${f.link}`,
    f.extra,
  ].filter(Boolean).join('\n');

/**
 * Writes one message to a customer: a ready template, optionally rewritten by the assistant, then sent
 * from the agency's own WhatsApp or e-mail. `onSent` runs when the agency opens one of them.
 */
export function MessageComposer(props: {
  agencyId: string;
  kind: MsgKind;
  lang: Lang;
  facts: MsgFacts;
  contact: string;
  email: string;
  onClose: () => void;
  onSent?: () => void;
}) {
  const [lang, setLang] = useState<Lang>(props.lang);
  const [text, setText] = useState(() => template(props.lang, props.kind, props.facts));
  const [ask, setAsk] = useState('');
  const [busy, setBusy] = useState(false);
  const wa = digits(props.contact);

  const switchLang = (l: Lang) => {
    setLang(l);
    setText(template(l, props.kind, props.facts));
  };
  const improve = async () => {
    setBusy(true);
    try {
      setText(await draftMessage({ agencyId: props.agencyId, lang, kind: props.kind, facts: factsText(props.facts), draft: text, instructions: ask }));
      toast('كتب المساعد الرسالة. راجعها قبل الإرسال.');
    } catch (e) {
      toast(aiError(e));
    } finally {
      setBusy(false);
    }
  };
  const sent = () => props.onSent?.();

  return (
    <Drawer
      title={`${KIND_LABEL[props.kind]} · ${props.facts.name}`}
      onClose={props.onClose}
      footer={
        <>
          <a className={`btn primary${wa ? '' : ' disabled'}`} aria-disabled={!wa} href={wa ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : undefined} target="_blank" rel="noreferrer" onClick={sent}>
            واتساب
          </a>
          <a
            className={`btn${props.email ? '' : ' disabled'}`}
            aria-disabled={!props.email}
            href={props.email ? `mailto:${props.email}?subject=${encodeURIComponent(SUBJECT[lang][props.kind])}&body=${encodeURIComponent(text)}` : undefined}
            onClick={sent}
          >
            بريد إلكتروني
          </a>
          <button className="btn" onClick={() => navigator.clipboard.writeText(text).then(() => { toast('نُسخت الرسالة'); sent(); })}>نسخ</button>
          <span className="spacer" />
          <button className="btn ghost" onClick={props.onClose}>إغلاق</button>
        </>
      }
    >
      <div className="row small" style={{ gap: 10, flexWrap: 'wrap' }}>
        <span>إلى: <strong>{props.facts.name}</strong></span>
        {props.contact && <bdi dir="ltr" className="num">{props.contact}</bdi>}
        {props.email && <bdi dir="ltr">{props.email}</bdi>}
        <span className="spacer" />
        <label className="row" style={{ gap: 6 }}>
          اللغة
          <select value={lang} onChange={(e) => switchLang(e.target.value as Lang)}>
            {(Object.keys(LANG_LABEL) as Lang[]).map((l) => <option key={l} value={l}>{LANG_LABEL[l]}</option>)}
          </select>
        </label>
      </div>
      <textarea aria-label="نص الرسالة" value={text} onChange={(e) => setText(e.target.value)} rows={14} dir={lang === 'ar' ? 'rtl' : 'ltr'} style={{ width: '100%' }} />
      <div className="card stack ai-box" style={{ gap: 8 }}>
        <strong>✨ المساعد الذكي</strong>
        <span className="small muted">يعيد كتابة الرسالة من معلومات الحجز. اكتب له توجيهًا إن أردت (مثلًا: أضف أن اللقاء في المطار الساعة 9).</span>
        <input aria-label="توجيه للمساعد" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="توجيه اختياري" />
        <div><button className="btn" disabled={busy} onClick={improve}>{busy ? 'يكتب…' : 'اكتب الرسالة بالمساعد'}</button></div>
      </div>
      {!wa && <p className="small muted">لا رقم هاتف لهذا الزبون: استعمل البريد أو انسخ الرسالة.</p>}
    </Drawer>
  );
}
