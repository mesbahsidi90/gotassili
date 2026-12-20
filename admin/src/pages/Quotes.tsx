import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { aiError, draftQuote } from '../ai';
import { MessageComposer } from '../compose';
import { db, SITE } from '../firebase';
import {
  addDays,
  CURRENCY,
  dateRange,
  LANG_LABEL,
  money,
  QUOTE_STATUS,
  quoteTotal,
  remove,
  todayIso,
  useCollection,
  useDoc,
  type AgencyDoc,
  type Currency,
  type L,
  type Lang,
  type OfferDoc,
  type QuoteDoc,
  type QuoteStatus,
  type RequestDoc,
  type SharedQuoteDoc,
  type WithId,
} from '../model';
import { Drawer, errorText, NumberField, TextField, toast } from '../ui';

const pick = (l: L | undefined, lang: Lang) => (l ? l[lang] || l.fr || l.ar || l.en || '' : '');
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
export const quoteLink = (sharedId: string) => `${SITE}/q/${sharedId}`;

export function newQuote(agencyId: string, from: Partial<QuoteDoc> = {}): QuoteDoc {
  const today = todayIso();
  return {
    agencyId,
    requestId: '',
    offerId: '',
    clientName: '',
    contact: '',
    email: '',
    lang: 'fr',
    title: '',
    start: '',
    end: '',
    people: 2,
    intro: '',
    days: [],
    includes: [],
    excludes: [],
    items: [],
    currency: 'EUR',
    notes: '',
    validUntil: addDays(today, 14),
    followUp: '',
    status: 'draft',
    sharedId: '',
    sentAt: '',
    ...from,
  };
}

/** A quote, filled from one of the agency's trips in the customer's language. */
function fromOffer(q: QuoteDoc, o: WithId<OfferDoc>): QuoteDoc {
  const lang = q.lang;
  const tiers = [...(o.priceTiers ?? [])].sort((a, b) => a.people - b.people);
  const tier = [...tiers].reverse().find((t) => t.people <= q.people) ?? tiers[0];
  const currency: Currency = o.priceDzd ? 'DZD' : (o.currency ?? q.currency);
  const unit = o.priceDzd ?? tier?.perPerson ?? 0;
  return {
    ...q,
    offerId: o.id,
    title: pick(o.title, lang),
    intro: q.intro || pick(o.description, lang),
    days: (o.program ?? []).map((d) => ({ title: pick(d.title, lang), text: [pick(d.text, lang), d.night && pick(d.night, lang)].filter(Boolean).join(' · ') })),
    includes: (o.includes ?? []).map((x) => pick(x, lang)).filter(Boolean),
    excludes: (o.excludes ?? []).map((x) => pick(x, lang)).filter(Boolean),
    items: [{ label: pick(o.title, lang), qty: q.people, unitPrice: unit }],
    currency,
    notes: q.notes || pick(o.payment, lang),
    end: q.start && o.days ? addDays(q.start, o.days - 1) : q.end,
  };
}

/** Publishes the customer's copy of a quote at /q/<id> and returns that id. */
export async function shareQuote(id: string, q: QuoteDoc, agency: WithId<AgencyDoc>) {
  const sharedId = q.sharedId || doc(collection(db, 'sharedQuotes')).id;
  const copy: SharedQuoteDoc = {
    agencyId: q.agencyId,
    agencyName: agency.name,
    agencyPhone: agency.phone,
    agencyWhatsapp: agency.whatsapp,
    agencyEmail: agency.email,
    clientName: q.clientName,
    lang: q.lang,
    title: q.title,
    start: q.start,
    end: q.end,
    people: q.people,
    intro: q.intro,
    days: q.days,
    includes: q.includes,
    excludes: q.excludes,
    items: q.items,
    currency: q.currency,
    total: quoteTotal(q),
    notes: q.notes,
    validUntil: q.validUntil,
  };
  await setDoc(doc(db, 'sharedQuotes', sharedId), { ...copy, updatedAt: serverTimestamp() });
  const sent: Partial<QuoteDoc> = {
    sharedId,
    status: q.status === 'draft' ? 'sent' : q.status,
    sentAt: q.sentAt || todayIso(),
    followUp: q.followUp || addDays(todayIso(), 3),
  };
  await setDoc(doc(db, 'quotes', id), { ...sent, updatedAt: serverTimestamp() }, { merge: true });
  return { ...q, ...sent };
}

/** Priced proposals for one customer: written by hand, from a trip, or by the assistant; shared as a link. */
export function QuotesPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const only = agency ? (['agencyId', agency.id] as [string, string]) : null;
  const { rows, error } = useCollection<QuoteDoc>('quotes', only);
  const requests = useCollection<RequestDoc>('requests', only).rows;
  const offers = useCollection<OfferDoc>('offers', only).rows;
  const [filter, setFilter] = useState<'open' | QuoteStatus | ''>('open');
  const [edit, setEdit] = useState<{ id: string | null; q: QuoteDoc } | null>(() => {
    // "#quotes:req:<requestId>": a new quote for that request (from the requests page)
    const [, kind, id] = location.hash.slice(1).split(':');
    return kind === 'req' && id && agency ? { id: null, q: newQuote(agency.id, { requestId: id }) } : null;
  });
  const [send, setSend] = useState<{ id: string; q: QuoteDoc; kind: 'quote' | 'followup' } | null>(null);
  if (!agency) return null;

  const today = todayIso();
  const list = [...(rows ?? [])]
    .filter((q) => (filter === 'open' ? q.status === 'draft' || q.status === 'sent' : !filter || q.status === filter))
    .sort((a, b) => (b.createdAt?.toMillis() ?? Infinity) - (a.createdAt?.toMillis() ?? Infinity));
  const due = (rows ?? []).filter((q) => q.status === 'sent' && q.followUp && q.followUp <= today).length;

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>عروض الأسعار {due > 0 && <span className="pill accent">{due} للمتابعة</span>}</h1>
          <p>
            عرض لكل زبون: البرنامج يومًا بيوم والسعر. اكتبه من إحدى رحلاتك أو دع المساعد الذكي يكتبه من طلب الزبون، ثم أرسل له رابط العرض
            بالواتساب أو البريد. يفتحه الزبون في صفحة باسم وكالتك، ويستطيع طباعته.
          </p>
        </div>
        <button className="btn primary" onClick={() => setEdit({ id: null, q: newQuote(agency.id) })}>+ عرض جديد</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      <div className="chips">
        {(['open', 'draft', 'sent', 'accepted', 'declined', ''] as const).map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === 'open' ? 'المفتوحة' : f === '' ? 'الكل' : QUOTE_STATUS[f].label}
          </button>
        ))}
      </div>
      <section className="stack" style={{ gap: 12 }}>
        {rows === null && <p className="muted">جارٍ التحميل…</p>}
        {rows !== null && list.length === 0 && <p className="card muted">لا توجد عروض هنا.</p>}
        {list.map((q) => {
          const late = q.status === 'sent' && q.followUp && q.followUp <= today;
          return (
            <article key={q.id} className="card stack" style={{ gap: 8 }}>
              <div className="row" style={{ alignItems: 'baseline' }}>
                <strong style={{ fontSize: 17 }}>{q.clientName || 'زبون'}</strong>
                <span>{q.title || 'بلا عنوان'}</span>
                <span className="spacer" />
                <span className={`pill ${QUOTE_STATUS[q.status].tone}`}>{QUOTE_STATUS[q.status].label}</span>
              </div>
              <div className="row small" style={{ gap: 14 }}>
                <span>المبلغ: <strong className="num">{money(quoteTotal(q), q.currency)}</strong></span>
                {q.start && <span>التاريخ: <strong>{dateRange(q.start, q.end)}</strong></span>}
                <span>الأشخاص: <strong className="num">{q.people}</strong></span>
                <span>اللغة: {LANG_LABEL[q.lang]}</span>
                {q.sentAt && <span>أُرسل: <span className="num">{q.sentAt}</span></span>}
                {q.status === 'sent' && q.followUp && (
                  <span className={late ? 'pill accent' : ''}>المتابعة: <span className="num">{q.followUp}</span></span>
                )}
              </div>
              <div className="row">
                <button className="btn" onClick={() => setEdit({ id: q.id, q })}>تعديل</button>
                <button className="btn primary" onClick={() => setSend({ id: q.id, q, kind: 'quote' })} disabled={!q.title}>
                  {q.sharedId ? 'إرسال الرابط' : 'مشاركة مع الزبون'}
                </button>
                {q.status === 'sent' && <button className="btn" onClick={() => setSend({ id: q.id, q, kind: 'followup' })}>رسالة متابعة</button>}
                {q.sharedId && <a className="btn ghost" href={quoteLink(q.sharedId)} target="_blank" rel="noreferrer">صفحة العرض ←</a>}
              </div>
            </article>
          );
        })}
      </section>

      {/* waits for requests and trips, so a quote opened from a request is filled from it */}
      {edit && requests && offers && (
        <QuoteEditor
          id={edit.id}
          start={edit.q}
          agency={agency}
          offers={offers}
          requests={requests}
          onClose={() => {
            setEdit(null);
            if (location.hash.includes(':')) history.replaceState(null, '', '#quotes');
          }}
          onShare={(id, q) => { setEdit(null); setSend({ id, q, kind: 'quote' }); }}
        />
      )}
      {send && <SendQuote {...send} agency={agency} onClose={() => setSend(null)} />}
    </div>
  );
}

/** Shares the quote (publishes its page) then opens the message with its link. */
function SendQuote({ id, q, kind, agency, onClose }: { id: string; q: QuoteDoc; kind: 'quote' | 'followup'; agency: WithId<AgencyDoc>; onClose: () => void }) {
  const [shared, setShared] = useState<QuoteDoc | null>(kind === 'followup' && q.sharedId ? q : null);
  const [failed, setFailed] = useState('');
  // the page id is fixed before writing, so a repeated effect writes the same page again
  const [sharedId] = useState(() => q.sharedId || doc(collection(db, 'sharedQuotes')).id);
  useEffect(() => {
    if (shared) return;
    shareQuote(id, { ...q, sharedId }, agency).then(setShared, (e) => setFailed(errorText(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (failed) {
    return (
      <Drawer title="مشاركة العرض" onClose={onClose} footer={<button className="btn" onClick={onClose}>إغلاق</button>}>
        <p className="notice error">{failed}</p>
      </Drawer>
    );
  }
  if (!shared) return null;
  const next = addDays(todayIso(), 3);
  return (
    <MessageComposer
      agencyId={agency.id}
      kind={kind}
      lang={q.lang}
      contact={q.contact}
      email={q.email}
      facts={{
        name: q.clientName,
        agency: agency.name,
        trip: q.title,
        dates: q.start ? dateRange(q.start, q.end, q.lang) : undefined,
        people: q.people,
        link: quoteLink(shared.sharedId),
        amount: money(quoteTotal(q), q.currency),
      }}
      onClose={onClose}
      onSent={() =>
        kind === 'followup' &&
        setDoc(doc(db, 'quotes', id), { followUp: next, updatedAt: serverTimestamp() }, { merge: true }).catch(() => {})
      }
    />
  );
}

function QuoteEditor(props: {
  id: string | null;
  start: QuoteDoc;
  agency: WithId<AgencyDoc>;
  offers: WithId<OfferDoc>[];
  requests: WithId<RequestDoc>[];
  onClose: () => void;
  onShare: (id: string, q: QuoteDoc) => void;
}) {
  const { agency } = props;
  const [q, setQ] = useState<QuoteDoc>(() => {
    const r = props.requests.find((x) => x.id === props.start.requestId);
    return r && !props.id ? fillFromRequest(props.start, r) : props.start;
  });
  const [brief, setBrief] = useState(() => props.requests.find((x) => x.id === props.start.requestId)?.message ?? '');
  const [busy, setBusy] = useState<'' | 'ai' | 'save'>('');
  const [confirmDel, setConfirmDel] = useState(false);
  const usage = useDoc<Record<string, number>>('aiUsage', agency.id);
  const set = <K extends keyof QuoteDoc>(k: K, v: QuoteDoc[K]) => setQ((x) => ({ ...x, [k]: v }));
  const total = quoteTotal(q);
  const now = new Date();
  const used = usage?.[`m_${now.getUTCFullYear()}_${String(now.getUTCMonth() + 1).padStart(2, '0')}`] ?? 0;
  const limit = agency.aiLimit ?? 100;

  function fillFromRequest(base: QuoteDoc, r: WithId<RequestDoc>): QuoteDoc {
    const offer = props.offers.find((o) => o.id === r.offerId);
    const next = { ...base, requestId: r.id, clientName: r.name, contact: r.contact, people: r.people, lang: r.lang ?? base.lang };
    return offer ? fromOffer(next, offer) : next;
  }

  const ask = async () => {
    setBusy('ai');
    try {
      const d = await draftQuote({
        agencyId: agency.id,
        lang: q.lang,
        brief,
        clientName: q.clientName,
        people: q.people,
        start: q.start,
        end: q.end,
        offerId: q.offerId,
        currency: q.currency,
      });
      setQ((x) => ({ ...x, title: d.title, intro: d.intro, days: d.days, includes: d.includes, excludes: d.excludes, items: d.items, currency: d.currency, notes: d.notes }));
      toast('كتب المساعد العرض. راجع البرنامج والأسعار قبل الإرسال.');
    } catch (e) {
      toast(aiError(e));
    } finally {
      setBusy('');
    }
  };

  const write = async () => {
    const ref = props.id ? doc(db, 'quotes', props.id) : doc(collection(db, 'quotes'));
    const clean: QuoteDoc = {
      ...q,
      days: q.days.filter((d) => d.title.trim() || d.text.trim()),
      items: q.items.filter((i) => i.label.trim()),
    };
    const { createdAt: _c, updatedAt: _u, ...data } = clean;
    await setDoc(ref, { ...data, ...(props.id ? (q.createdAt ? { createdAt: q.createdAt } : {}) : { createdAt: serverTimestamp() }), updatedAt: serverTimestamp() });
    // a shared quote keeps its public page in step
    if (clean.sharedId) await shareQuote(ref.id, clean, agency);
    return { id: ref.id, q: clean };
  };
  const saveOnly = async () => {
    setBusy('save');
    try {
      await write();
      toast('حُفظ العرض');
      props.onClose();
    } catch (e) {
      toast(errorText(e));
    } finally {
      setBusy('');
    }
  };
  const saveAndShare = async () => {
    setBusy('save');
    try {
      const r = await write();
      props.onShare(r.id, r.q);
    } catch (e) {
      toast(errorText(e));
      setBusy('');
    }
  };
  const del = async () => {
    if (!props.id) return props.onClose();
    if (!confirmDel) return setConfirmDel(true);
    try {
      await remove('quotes', props.id);
      if (q.sharedId) await remove('sharedQuotes', q.sharedId);
      toast('حُذف العرض');
      props.onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  const openRequests = props.requests.filter((r) => r.status === 'new' || r.status === 'contacted' || r.id === q.requestId);

  return (
    <Drawer
      title={props.id ? 'تعديل عرض السعر' : 'عرض سعر جديد'}
      onClose={props.onClose}
      footer={
        <>
          <button className="btn primary" disabled={!!busy || !q.clientName.trim() || !q.title.trim()} onClick={saveAndShare}>حفظ ومشاركة مع الزبون</button>
          <button className="btn" disabled={!!busy || !q.clientName.trim()} onClick={saveOnly}>{busy === 'save' ? 'جارٍ الحفظ…' : 'حفظ'}</button>
          <span className="spacer" />
          {props.id && <button className="btn danger" onClick={del}>{confirmDel ? 'تأكيد الحذف' : 'حذف'}</button>}
        </>
      }
    >
      <h3 className="section-title">الزبون</h3>
      {openRequests.length > 0 && (
        <label className="field">
          <span>من طلب حجز</span>
          <select
            value={q.requestId}
            onChange={(e) => {
              const r = props.requests.find((x) => x.id === e.target.value);
              if (!r) return set('requestId', '');
              setQ(fillFromRequest(q, r));
              setBrief(r.message ?? '');
            }}
          >
            <option value="">— بلا طلب —</option>
            {openRequests.map((r) => <option key={r.id} value={r.id}>{r.name} · {r.offerTitle || 'رحلة'} · {r.people} أشخاص</option>)}
          </select>
        </label>
      )}
      <div className="grid k2">
        <TextField label="اسم الزبون" value={q.clientName} onChange={(v) => set('clientName', v)} required />
        <label className="field">
          <span>لغة العرض</span>
          <select value={q.lang} onChange={(e) => set('lang', e.target.value as Lang)}>
            {(Object.keys(LANG_LABEL) as Lang[]).map((l) => <option key={l} value={l}>{LANG_LABEL[l]}</option>)}
          </select>
        </label>
        <TextField label="الهاتف / واتساب" type="tel" dir="ltr" value={q.contact} onChange={(v) => set('contact', v)} />
        <TextField label="البريد الإلكتروني" type="email" dir="ltr" value={q.email} onChange={(v) => set('email', v)} />
      </div>

      <h3 className="section-title">الرحلة</h3>
      <label className="field">
        <span>انطلاقًا من إحدى رحلاتك (يملأ البرنامج والسعر)</span>
        <select
          value={q.offerId}
          onChange={(e) => {
            const o = props.offers.find((x) => x.id === e.target.value);
            setQ(o ? fromOffer(q, o) : { ...q, offerId: '' });
          }}
        >
          <option value="">— عرض مخصّص —</option>
          {props.offers.map((o) => <option key={o.id} value={o.id}>{pick(o.title, 'ar')} · {o.days} أيام</option>)}
        </select>
      </label>
      <div className="grid k2">
        <label className="field">
          <span>من</span>
          <input type="date" value={q.start} onChange={(e) => {
            const o = props.offers.find((x) => x.id === q.offerId);
            setQ({ ...q, start: e.target.value, end: o?.days && e.target.value ? addDays(e.target.value, o.days - 1) : q.end });
          }} />
        </label>
        <label className="field"><span>إلى</span><input type="date" value={q.end} min={q.start} onChange={(e) => set('end', e.target.value)} /></label>
        <NumberField label="عدد الأشخاص" value={q.people} min={1} max={60} onChange={(v) => set('people', Math.max(1, Math.min(60, v ?? 1)))} />
      </div>

      <div className="card stack ai-box" style={{ gap: 8 }}>
        <div className="row">
          <strong>✨ اكتب العرض بالمساعد الذكي</strong>
          <span className="spacer" />
          <span className="small muted num">{used} / {limit} هذا الشهر</span>
        </div>
        <span className="small muted">
          اكتب ما طلبه الزبون وملاحظاتك (مستوى اللياقة، الميزانية، أماكن يريدها…). يكتب المساعد البرنامج والعناصر بلغة العرض من رحلاتك وأسعارك،
          ثم تراجعه أنت قبل الإرسال.
        </span>
        <textarea aria-label="طلب الزبون وملاحظاتك" value={brief} onChange={(e) => setBrief(e.target.value)} rows={4} placeholder="مثلًا: عائلة من 4 أشخاص، طفلان 10 و12 سنة، يريدون جانت والكثبان دون مشي طويل، 6 أيام في فيفري." />
        <div><button className="btn" disabled={!!busy || used >= limit} onClick={ask}>{busy === 'ai' ? 'يكتب العرض… (حتى دقيقة)' : 'اكتب العرض'}</button></div>
      </div>

      <h3 className="section-title">نص العرض</h3>
      <TextField label="العنوان" value={q.title} onChange={(v) => set('title', v)} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} required />
      <label className="field">
        <span>مقدّمة للزبون</span>
        <textarea value={q.intro} onChange={(e) => set('intro', e.target.value)} rows={3} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} />
      </label>

      <div className="stack" style={{ gap: 8 }}>
        <div className="row"><strong>البرنامج</strong><span className="spacer" /><button className="btn" onClick={() => set('days', [...q.days, { title: '', text: '' }])}>+ يوم</button></div>
        {q.days.map((d, i) => (
          <div key={i} className="hotspot stack" style={{ gap: 6 }}>
            <div className="row">
              <span className="small muted">اليوم {i + 1}</span>
              <span className="spacer" />
              <button className="btn ghost" aria-label="إلى الأعلى" disabled={i === 0} onClick={() => { const a = [...q.days]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set('days', a); }}>↑</button>
              <button className="btn ghost" aria-label="حذف اليوم" onClick={() => set('days', q.days.filter((_, j) => j !== i))}>✕</button>
            </div>
            <input aria-label={`عنوان اليوم ${i + 1}`} value={d.title} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} onChange={(e) => set('days', q.days.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <textarea aria-label={`نص اليوم ${i + 1}`} rows={2} value={d.text} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} onChange={(e) => set('days', q.days.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
          </div>
        ))}
      </div>
      <div className="grid k2">
        <label className="field">
          <span>يشمل (سطر لكل عنصر)</span>
          <textarea rows={5} value={q.includes.join('\n')} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} onChange={(e) => set('includes', lines(e.target.value))} />
        </label>
        <label className="field">
          <span>لا يشمل</span>
          <textarea rows={5} value={q.excludes.join('\n')} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} onChange={(e) => set('excludes', lines(e.target.value))} />
        </label>
      </div>

      <h3 className="section-title">السعر</h3>
      <table className="list">
        <thead><tr><th>البند</th><th style={{ width: 80 }}>العدد</th><th style={{ width: 120 }}>سعر الوحدة</th><th style={{ width: 110 }}>المجموع</th><th style={{ width: 40 }} /></tr></thead>
        <tbody>
          {q.items.map((it, i) => (
            <tr key={i}>
              <td><input aria-label="البند" value={it.label} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} onChange={(e) => set('items', q.items.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} style={{ width: '100%' }} /></td>
              <td><input aria-label="العدد" type="number" dir="ltr" min={0} value={it.qty} onChange={(e) => set('items', q.items.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) || 0 } : x)))} style={{ width: '100%' }} /></td>
              <td><input aria-label="سعر الوحدة" type="number" dir="ltr" min={0} value={it.unitPrice} onChange={(e) => set('items', q.items.map((x, j) => (j === i ? { ...x, unitPrice: Number(e.target.value) || 0 } : x)))} style={{ width: '100%' }} /></td>
              <td className="num">{money(it.qty * it.unitPrice, q.currency)}</td>
              <td><button className="btn ghost" aria-label="حذف البند" onClick={() => set('items', q.items.filter((_, j) => j !== i))}>✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row">
        <button className="btn" onClick={() => set('items', [...q.items, { label: '', qty: q.people, unitPrice: 0 }])}>+ بند</button>
        <label className="row" style={{ gap: 6 }}>
          العملة
          <select value={q.currency} onChange={(e) => set('currency', e.target.value as Currency)}>
            {(Object.keys(CURRENCY) as Currency[]).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <span className="spacer" />
        <strong>المجموع: <span className="num">{money(total, q.currency)}</span></strong>
      </div>
      {q.items.some((i) => !i.unitPrice) && <p className="notice small">بعض البنود بلا سعر. أكملها قبل الإرسال.</p>}
      <label className="field">
        <span>شروط الدفع وملاحظات</span>
        <textarea rows={3} value={q.notes} dir={q.lang === 'ar' ? 'rtl' : 'ltr'} onChange={(e) => set('notes', e.target.value)} />
      </label>

      <h3 className="section-title">المتابعة</h3>
      <div className="grid k2">
        <label className="field"><span>العرض صالح حتى</span><input type="date" value={q.validUntil} onChange={(e) => set('validUntil', e.target.value)} /></label>
        <label className="field"><span>تاريخ المتابعة مع الزبون</span><input type="date" value={q.followUp} onChange={(e) => set('followUp', e.target.value)} /></label>
        <label className="field">
          <span>الحالة</span>
          <select value={q.status} onChange={(e) => set('status', e.target.value as QuoteStatus)}>
            {(Object.keys(QUOTE_STATUS) as QuoteStatus[]).map((s) => <option key={s} value={s}>{QUOTE_STATUS[s].label}</option>)}
          </select>
        </label>
      </div>
      {q.status === 'accepted' && q.requestId && <p className="notice small">قَبِل الزبون العرض: حوّل طلبه إلى حجز من صفحة «طلبات الحجز».</p>}
    </Drawer>
  );
}
