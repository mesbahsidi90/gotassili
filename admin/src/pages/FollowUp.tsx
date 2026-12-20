import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useState } from 'react';

import type { MsgKind } from '../ai';
import { KIND_LABEL, MessageComposer, type MsgFacts } from '../compose';
import { db } from '../firebase';
import {
  addDays,
  dateRange,
  money,
  paid,
  quoteTotal,
  setRequestStatus,
  todayIso,
  useCollection,
  type AgencyDoc,
  type BookingDoc,
  type DepartureDoc,
  type Lang,
  type QuoteDoc,
  type RequestDoc,
  type WithId,
} from '../model';
import { errorText, toast } from '../ui';
import { quoteLink } from './Quotes';

type Task = {
  key: string;
  kind: MsgKind;
  due: string;
  title: string;
  detail: string;
  lang: Lang;
  facts: MsgFacts;
  contact: string;
  email: string;
  /** runs once the message is sent, or when the agency skips it */
  done: () => Promise<unknown>;
  href?: { label: string; to: string };
};

const AHEAD = 3;

/**
 * Who to write to, and when: new requests, quotes waiting for an answer, then for each booking the
 * balance reminder, the practical information before departure and the thank-you after the trip.
 */
export function FollowUpPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const only = agency ? (['agencyId', agency.id] as [string, string]) : null;
  const requests = useCollection<RequestDoc>('requests', only).rows;
  const quotes = useCollection<QuoteDoc>('quotes', only).rows;
  const bookings = useCollection<BookingDoc>('bookings', only).rows;
  const departures = useCollection<DepartureDoc>('departures', only).rows;
  const [open, setOpen] = useState<Task | null>(null);
  if (!agency) return null;

  const today = todayIso();
  const horizon = addDays(today, AHEAD);
  const tasks: Task[] = [];

  for (const r of requests ?? []) {
    if (r.status !== 'new') continue;
    tasks.push({
      key: `r-${r.id}`,
      kind: 'reply',
      due: r.createdAt ? r.createdAt.toDate().toISOString().slice(0, 10) : today,
      title: `ردّ على طلب ${r.name}`,
      detail: `${r.offerTitle || 'رحلة'} · ${r.people} أشخاص${r.date ? ` · ${r.date}` : ''}`,
      lang: r.lang ?? 'fr',
      facts: { name: r.name, agency: agency.name, trip: r.offerTitle, dates: r.date, people: r.people, extra: r.message && `Their message: ${r.message}` },
      contact: r.contact,
      email: '',
      done: () => setRequestStatus(r.id, 'contacted'),
      href: { label: 'اكتب له عرض سعر', to: `#quotes:req:${r.id}` },
    });
  }

  for (const q of quotes ?? []) {
    if (q.status !== 'sent' || !q.followUp) continue;
    tasks.push({
      key: `q-${q.id}`,
      kind: 'followup',
      due: q.followUp,
      title: `تابع عرض ${q.clientName}`,
      detail: `${q.title} · ${money(quoteTotal(q), q.currency)}${q.sentAt ? ` · أُرسل ${q.sentAt}` : ''}`,
      lang: q.lang,
      facts: { name: q.clientName, agency: agency.name, trip: q.title, dates: q.start ? dateRange(q.start, q.end, q.lang) : undefined, people: q.people, link: q.sharedId ? quoteLink(q.sharedId) : undefined },
      contact: q.contact,
      email: q.email,
      done: () => setDoc(doc(db, 'quotes', q.id), { followUp: addDays(today, 4), updatedAt: serverTimestamp() }, { merge: true }),
      href: { label: 'العرض', to: '#quotes' },
    });
  }

  for (const b of bookings ?? []) {
    if (b.status === 'cancelled') continue;
    const d = departures?.find((x) => x.id === b.departureId);
    if (!d || d.status === 'cancelled') continue;
    const lang = requests?.find((r) => r.id === b.requestId)?.lang ?? 'fr';
    const logged = (kind: string) => (b.log ?? []).some((l) => l.kind === kind);
    const dates = dateRange(d.start, d.end, lang);
    const base = { agency: agency.name, name: b.name, trip: b.offerTitle || d.offerTitle, dates, people: b.people };
    const mark = (kind: string) => () =>
      setDoc(doc(db, 'bookings', b.id), { log: [...(b.log ?? []), { kind, date: today }].slice(-100), updatedAt: serverTimestamp() }, { merge: true });
    const common = { lang, contact: b.contact, email: b.email, href: { label: 'الحجز', to: `#bookings:${d.id}` } };
    const left = b.total - paid(b);

    if (d.start >= today && left > 0 && !logged('balance')) {
      tasks.push({ ...common, key: `b-${b.id}-balance`, kind: 'balance', due: addDays(d.start, -10), title: `ذكّر ${b.name} بالمبلغ الباقي`, detail: `${money(left, b.currency)} · ${dates}`, facts: { ...base, amount: money(left, b.currency) }, done: mark('balance') });
    }
    if (d.start >= today && !logged('info')) {
      tasks.push({ ...common, key: `b-${b.id}-info`, kind: 'info', due: addDays(d.start, -4), title: `أرسل لـ${b.name} معلومات السفر`, detail: `${b.offerTitle || d.offerTitle} · ${dates}`, facts: base, done: mark('info') });
    }
    const end = d.end || d.start;
    if (end < today && end >= addDays(today, -14) && !logged('thanks')) {
      tasks.push({ ...common, key: `b-${b.id}-thanks`, kind: 'thanks', due: addDays(end, 1), title: `اشكر ${b.name} واطلب رأيه`, detail: `${b.offerTitle || d.offerTitle} · ${dates}`, facts: base, done: mark('thanks') });
    }
  }

  const loading = !requests || !quotes || !bookings || !departures;
  const now = tasks.filter((t) => t.due <= horizon).sort((a, b) => a.due.localeCompare(b.due));
  const later = tasks.filter((t) => t.due > horizon).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 12);

  const finish = (t: Task, how: string) =>
    t.done().then(() => toast(how), (e) => toast(errorText(e)));

  const row = (t: Task) => (
    <article key={t.key} className="card row" style={{ gap: 12 }}>
      <div className="stack" style={{ gap: 2, flex: '1 1 260px' }}>
        <div className="row" style={{ gap: 8 }}>
          <span className="pill">{KIND_LABEL[t.kind]}</span>
          <strong>{t.title}</strong>
        </div>
        <span className="small muted">{t.detail}</span>
      </div>
      <span className={`small num ${t.due < today ? 'pill bad' : t.due === today ? 'pill accent' : 'muted'}`}>{t.due < today ? `متأخر منذ ${t.due}` : t.due === today ? 'اليوم' : t.due}</span>
      <button className="btn primary" onClick={() => setOpen(t)}>اكتب الرسالة</button>
      {t.href && <a className="btn ghost" href={t.href.to}>{t.href.label}</a>}
      <button className="btn ghost" title="لا حاجة لهذه الرسالة" onClick={() => finish(t, 'أُغلقت المهمة')}>تخطّي</button>
    </article>
  );

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>المتابعة {now.length > 0 && <span className="pill accent">{now.length}</span>}</h1>
          <p>
            الرسائل التي ينتظرها زبائنك: الردّ على الطلبات، متابعة العروض، تذكير بالمبلغ الباقي، معلومات قبل السفر، والشكر بعد الرحلة. لكل
            رسالة نص جاهز بلغة الزبون، ويستطيع المساعد الذكي إعادة كتابتها، ثم ترسلها من واتساب وكالتك أو بريدها.
          </p>
        </div>
      </div>
      {loading && <p className="muted">جارٍ التحميل…</p>}
      {!loading && now.length === 0 && <p className="card muted">✓ لا رسائل تنتظرك الآن.</p>}
      <section className="stack" style={{ gap: 10 }}>{now.map(row)}</section>
      {later.length > 0 && (
        <>
          <h2>قريبًا</h2>
          <section className="stack" style={{ gap: 10 }}>{later.map(row)}</section>
        </>
      )}
      {open && (
        <MessageComposer
          agencyId={agency.id}
          kind={open.kind}
          lang={open.lang}
          facts={open.facts}
          contact={open.contact}
          email={open.email}
          onClose={() => setOpen(null)}
          onSent={() => finish(open, 'سُجّلت الرسالة كمُرسلة')}
        />
      )}
    </div>
  );
}

