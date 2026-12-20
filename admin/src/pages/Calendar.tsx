import { useState } from 'react';

import {
  addDays,
  CREW_KIND,
  todayIso,
  useCollection,
  type AgencyDoc,
  type BookingDoc,
  type CrewDoc,
  type DepartureDoc,
  type QuoteDoc,
  type WithId,
} from '../model';
import { DEP_STATUS } from './Departures';

const WEEKDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

type Ev = { key: string; label: string; tone: 'dep' | 'full' | 'done' | 'cancel' | 'quote' | 'follow'; href: string; title: string };

/**
 * The agency's month: departures (by status), trips proposed in quotes not yet booked, and quote
 * follow-ups. Filtering by a guide, driver or vehicle shows that person's busy days.
 */
export function CalendarPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const only = agency ? (['agencyId', agency.id] as [string, string]) : null;
  const departures = useCollection<DepartureDoc>('departures', only).rows;
  const quotes = useCollection<QuoteDoc>('quotes', only).rows;
  const crew = useCollection<CrewDoc>('crew', only).rows;
  const bookings = useCollection<BookingDoc>('bookings', only).rows;
  const [month, setMonth] = useState(() => todayIso().slice(0, 7));
  const [who, setWho] = useState('');
  const [showCancelled, setShowCancelled] = useState(false);
  if (!agency) return null;

  const first = new Date(`${month}-01T12:00:00`);
  const gridStart = new Date(first);
  gridStart.setDate(1 - first.getDay());
  const days = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return iso(d);
  });
  const weeks = days[35].slice(0, 7) === month ? 6 : 5;
  const shown = days.slice(0, weeks * 7);
  const today = todayIso();
  const move = (n: number) => {
    const d = new Date(first);
    d.setMonth(d.getMonth() + n);
    setMonth(iso(d).slice(0, 7));
  };

  const people = (id: string) => (bookings ?? []).filter((b) => b.departureId === id && b.status !== 'cancelled').reduce((s, b) => s + b.people, 0);
  const deps = (departures ?? []).filter((d) => (showCancelled || d.status !== 'cancelled') && (!who || d.crew.includes(who)));
  const events = new Map<string, Ev[]>();
  const add = (day: string, e: Ev) => events.set(day, [...(events.get(day) ?? []), e]);

  for (const d of deps) {
    const tone = d.status === 'cancelled' ? 'cancel' : d.status === 'done' ? 'done' : d.status === 'full' ? 'full' : 'dep';
    const title = `${d.offerTitle} · ${DEP_STATUS[d.status].label} · ${people(d.id)}/${d.seats} مقاعد`;
    for (let day = d.start; day <= (d.end || d.start); day = addDays(day, 1)) {
      add(day, { key: d.id, label: day === d.start || new Date(`${day}T12:00:00`).getDay() === 0 ? d.offerTitle : '', tone, href: `#bookings:${d.id}`, title });
    }
  }
  if (!who) {
    for (const q of quotes ?? []) {
      if ((q.status === 'sent' || q.status === 'draft') && q.start) {
        for (let day = q.start; day <= (q.end || q.start); day = addDays(day, 1)) {
          add(day, { key: `q${q.id}`, label: day === q.start ? `عرض: ${q.clientName}` : '', tone: 'quote', href: '#quotes', title: `عرض مقترح لـ${q.clientName}: ${q.title}` });
        }
      }
      if (q.status === 'sent' && q.followUp) add(q.followUp, { key: `f${q.id}`, label: `متابعة ${q.clientName}`, tone: 'follow', href: '#followup', title: `تابع عرض ${q.clientName}` });
    }
  }

  const monthName = first.toLocaleDateString('ar-DZ-u-nu-latn', { month: 'long', year: 'numeric' });
  const member = crew?.find((c) => c.id === who);
  const busyDays = who ? shown.filter((d) => d.slice(0, 7) === month && (events.get(d) ?? []).length > 0).length : 0;

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>التقويم</h1>
          <p>مواعيد الانطلاق والرحلات المقترحة في العروض ومواعيد المتابعة، شهرًا بشهر. اختر مرشدًا أو سيارة لترى أيامه المشغولة.</p>
        </div>
      </div>
      <div className="row">
        <button className="btn" onClick={() => move(-1)} aria-label="الشهر السابق">→</button>
        <h2 style={{ minWidth: 160, textAlign: 'center' }}>{monthName}</h2>
        <button className="btn" onClick={() => move(1)} aria-label="الشهر التالي">←</button>
        <button className="btn ghost" onClick={() => setMonth(today.slice(0, 7))}>اليوم</button>
        <span className="spacer" />
        <select aria-label="الطاقم" value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="">كل الرحلات</option>
          {(crew ?? []).filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name} ({CREW_KIND[c.kind]})</option>)}
        </select>
        <label className="check small"><input type="checkbox" checked={showCancelled} onChange={(e) => setShowCancelled(e.target.checked)} />الملغاة</label>
      </div>
      {member && <p className="notice small">{member.name}: مشغول {busyDays} يومًا في {monthName}.</p>}

      <div className="cal" role="grid" aria-label={`تقويم ${monthName}`}>
        {WEEKDAYS.map((w) => <div key={w} className="cal-head" role="columnheader">{w}</div>)}
        {shown.map((day) => {
          const evs = events.get(day) ?? [];
          const out = day.slice(0, 7) !== month;
          return (
            <div key={day} role="gridcell" className={`cal-day${out ? ' out' : ''}${day === today ? ' today' : ''}`}>
              <span className="cal-num num">{Number(day.slice(8))}</span>
              {evs.slice(0, 4).map((e) => (
                <a key={e.key} href={e.href} title={e.title} className={`cal-ev ${e.tone}`}>{e.label || '\u00a0'}</a>
              ))}
              {evs.length > 4 && <span className="small muted">+{evs.length - 4}</span>}
            </div>
          );
        })}
      </div>
      <div className="row small muted" style={{ gap: 14 }}>
        <span><span className="cal-key dep" /> الحجز مفتوح</span>
        <span><span className="cal-key full" /> مكتملة</span>
        <span><span className="cal-key done" /> انتهت</span>
        <span><span className="cal-key quote" /> مقترحة في عرض</span>
        <span><span className="cal-key follow" /> متابعة عرض</span>
      </div>
    </div>
  );
}
