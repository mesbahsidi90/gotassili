import { serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';

import {
  CURRENCY,
  dateRange,
  money,
  paid,
  remove,
  save,
  setRequestStatus,
  syncSeats,
  todayIso,
  useCollection,
  type AgencyDoc,
  type BookingDoc,
  type BookingStatus,
  type Currency,
  type DepartureDoc,
  type Participant,
  type Payment,
  type WithId,
} from '../model';
import { Drawer, errorText, NumberField, TextField, toast } from '../ui';

const STATUS: Record<BookingStatus, { label: string; tone: string }> = {
  confirmed: { label: 'مؤكد', tone: 'good' },
  done: { label: 'تمّت الرحلة', tone: '' },
  cancelled: { label: 'ملغى', tone: 'bad' },
};
const METHODS = ['نقدًا', 'تحويل بنكي', 'CCP / بريدي موب', 'بطاقة', 'أخرى'];

const blankPerson = (): Participant => ({ name: '', nationality: '', passport: '', birth: '', note: '' });
const blankPayment = (): Payment => ({ amount: 0, date: todayIso(), method: METHODS[0], note: '' });

export const newBooking = (agencyId: string, from: Partial<BookingDoc> = {}): BookingDoc => ({
  agencyId,
  departureId: '',
  offerTitle: '',
  requestId: '',
  name: '',
  contact: '',
  email: '',
  people: 1,
  total: 0,
  currency: 'DZD',
  payments: [],
  participants: [],
  notes: '',
  status: 'confirmed',
  ...from,
});

type Filter = 'upcoming' | 'unpaid' | 'all' | 'cancelled';

/** Confirmed bookings: who travels on which departure, what was agreed and what is paid. */
export function BookingsPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const only = agency ? (['agencyId', agency.id] as [string, string]) : null;
  const { rows, error } = useCollection<BookingDoc>('bookings', only);
  const departures = useCollection<DepartureDoc>('departures', only).rows;
  const [edit, setEdit] = useState<WithId<BookingDoc> | 'new' | null>(null);
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [depFilter, setDepFilter] = useState(() => location.hash.split(':')[1] ?? '');
  if (!agency) return null;

  const today = todayIso();
  const month = today.slice(0, 7);
  const dep = (id: string) => departures?.find((d) => d.id === id);
  const upcoming = (b: BookingDoc) => {
    const d = dep(b.departureId);
    return !d || (d.end || d.start) >= today;
  };
  const due = (b: BookingDoc) => Math.max(0, b.total - paid(b));
  const all = rows ?? [];
  const list = all
    .filter((b) => !depFilter || b.departureId === depFilter)
    .filter((b) =>
      filter === 'cancelled' ? b.status === 'cancelled'
        : b.status === 'cancelled' ? filter === 'all'
          : filter === 'unpaid' ? due(b) > 0
            : filter === 'upcoming' ? b.status === 'confirmed' && upcoming(b)
              : true,
    )
    .sort((a, b) => (dep(a.departureId)?.start ?? '9').localeCompare(dep(b.departureId)?.start ?? '9'));

  // totals per currency: money received this month, and what is still to be paid
  const sums = new Map<Currency, { month: number; due: number }>();
  for (const b of all) {
    if (b.status === 'cancelled') continue;
    const s = sums.get(b.currency) ?? { month: 0, due: 0 };
    s.month += b.payments.filter((p) => p.date.startsWith(month)).reduce((x, p) => x + (p.amount || 0), 0);
    s.due += due(b);
    sums.set(b.currency, s);
  }
  const travellers = all.filter((b) => b.status === 'confirmed' && upcoming(b)).reduce((s, b) => s + b.people, 0);
  const lines = (k: 'month' | 'due') => (sums.size ? [...sums].map(([c, s]) => money(s[k], c)).join(' · ') : '0');

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>الحجوزات</h1>
          <p>
            الحجوزات المؤكدة، ومن يسافر في كل موعد، والسعر المتفق عليه وما دُفع منه. أضف حجزًا هنا، أو حوّل طلبًا من «طلبات الحجز». هذه البيانات
            تراها وكالتك وحدها.
          </p>
        </div>
        <button className="btn primary" onClick={() => setEdit('new')}>+ حجز جديد</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}

      <div className="grid k4">
        <div className="card kpi"><div className="label">مسافرون قادمون</div><div className="value">{travellers}</div><div className="sub">في الحجوزات المؤكدة</div></div>
        <div className="card kpi"><div className="label">حجوزات قادمة</div><div className="value">{all.filter((b) => b.status === 'confirmed' && upcoming(b)).length}</div></div>
        <div className="card kpi"><div className="label">المقبوض هذا الشهر</div><div className="value" style={{ fontSize: 20 }}>{lines('month')}</div></div>
        <div className="card kpi"><div className="label">الباقي عند الزبائن</div><div className="value" style={{ fontSize: 20 }}>{lines('due')}</div></div>
      </div>

      <div className="row">
        <div className="chips">
          {([['upcoming', 'القادمة'], ['unpaid', 'غير مدفوعة كاملًا'], ['all', 'الكل'], ['cancelled', 'الملغاة']] as const).map(([f, l]) => (
            <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>{l}</button>
          ))}
        </div>
        <span className="spacer" />
        <select aria-label="الموعد" value={depFilter} onChange={(e) => setDepFilter(e.target.value)} style={{ maxWidth: 320 }}>
          <option value="">كل المواعيد</option>
          {[...(departures ?? [])].sort((a, b) => a.start.localeCompare(b.start)).map((d) => (
            <option key={d.id} value={d.id}>{dateRange(d.start, d.end)} · {d.offerTitle}</option>
          ))}
        </select>
      </div>

      <section className="card">
        <table className="list">
          <thead><tr><th>صاحب الحجز</th><th>الموعد</th><th>العدد</th><th>المبلغ</th><th>المدفوع</th><th>الحالة</th></tr></thead>
          <tbody>
            {rows === null && <tr><td colSpan={6} className="muted">جارٍ التحميل…</td></tr>}
            {rows !== null && list.length === 0 && <tr><td colSpan={6} className="muted">لا حجوزات هنا.</td></tr>}
            {list.map((b) => {
              const d = dep(b.departureId);
              const p = paid(b);
              return (
                <tr key={b.id} className="clickable" onClick={() => setEdit(b)}>
                  <td><strong>{b.name}</strong><div className="small muted" dir="ltr" style={{ textAlign: 'right' }}>{b.contact}</div></td>
                  <td className="small">{d ? <>{dateRange(d.start, d.end)}<div className="muted">{d.offerTitle}</div></> : <span className="muted">{b.offerTitle || 'بلا موعد'}</span>}</td>
                  <td className="num">{b.people}{b.participants.length < b.people && <div className="small" style={{ color: 'var(--bad)' }}>{b.people - b.participants.length} بلا بيانات</div>}</td>
                  <td className="num">{money(b.total, b.currency)}</td>
                  <td className="num">
                    {money(p, b.currency)}
                    {b.total > 0 && <div className="small">{p >= b.total ? <span className="pill good">مدفوع</span> : <span className="pill accent">باقي {money(b.total - p, b.currency)}</span>}</div>}
                  </td>
                  <td><span className={`pill ${STATUS[b.status].tone}`}>{STATUS[b.status].label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {edit && (
        <BookingEditor
          item={edit === 'new' ? null : edit}
          start={newBooking(agency.id, { departureId: depFilter })}
          departures={departures ?? []}
          bookings={all}
          onClose={() => setEdit(null)}
        />
      )}
    </div>
  );
}

/** Edits one booking; also opened from a booking request (`start` filled from it). */
export function BookingEditor(props: {
  item: WithId<BookingDoc> | null;
  start: BookingDoc;
  departures: WithId<DepartureDoc>[];
  bookings: WithId<BookingDoc>[];
  onClose: () => void;
}) {
  const { item, departures, bookings, onClose } = props;
  const [d, setD] = useState<BookingDoc>(() => {
    if (!item) return props.start;
    const { id: _id, updatedAt: _u, ...rest } = item;
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const set = <K extends keyof BookingDoc>(k: K, v: BookingDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const setPerson = (i: number, v: Partial<Participant>) => set('participants', d.participants.map((x, j) => (j === i ? { ...x, ...v } : x)));
  const setPay = (i: number, v: Partial<Payment>) => set('payments', d.payments.map((x, j) => (j === i ? { ...x, ...v } : x)));

  const today = todayIso();
  const choices = [...departures]
    .filter((x) => (x.end || x.start) >= today || x.id === d.departureId)
    .sort((a, b) => a.start.localeCompare(b.start));
  const dep = departures.find((x) => x.id === d.departureId);
  // seats left on the chosen departure, not counting this booking itself
  const others = bookings.filter((b) => b.id !== item?.id && b.departureId === d.departureId && b.status !== 'cancelled').reduce((s, b) => s + b.people, 0);
  const left = dep ? dep.seats - others : null;
  const p = paid(d);

  const problem = !d.name.trim() ? 'اسم صاحب الحجز مطلوب' : !(d.people >= 1) ? 'عدد الأشخاص شخص واحد على الأقل' : null;

  const submit = async () => {
    setSaving(true);
    try {
      const data: BookingDoc = {
        ...d,
        name: d.name.trim(),
        contact: d.contact.trim(),
        email: d.email.trim(),
        offerTitle: dep?.offerTitle ?? d.offerTitle,
        notes: d.notes.trim(),
        participants: d.participants.filter((x) => x.name.trim()),
        payments: d.payments.filter((x) => x.amount > 0),
      };
      const id = await save('bookings', item?.id ?? null, item ? data : { ...data, createdAt: serverTimestamp() });
      const after = [...bookings.filter((b) => b.id !== id), { ...data, id }];
      await syncSeats(data.departureId, after);
      if (item && item.departureId !== data.departureId) await syncSeats(item.departureId, after);
      if (!item && data.requestId) await setRequestStatus(data.requestId, 'done').catch(() => {});
      toast('حُفظ الحجز');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };
  const del = async () => {
    if (!item) return;
    if (!confirm) return setConfirm(true);
    try {
      await remove('bookings', item.id);
      await syncSeats(item.departureId, bookings.filter((b) => b.id !== item.id));
      toast('حُذف الحجز');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={item ? `حجز: ${item.name}` : 'حجز جديد'}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !!problem} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          {problem && <span className="small muted">{problem}</span>}
          <span className="spacer" />
          {item && <button className="btn danger" onClick={del}>{confirm ? 'تأكيد الحذف' : 'حذف'}</button>}
        </>
      }
    >
      <label className="field">
        <span>موعد الانطلاق</span>
        <select value={d.departureId} onChange={(e) => set('departureId', e.target.value)}>
          <option value="">بلا موعد بعد</option>
          {choices.map((x) => (
            <option key={x.id} value={x.id}>{dateRange(x.start, x.end)} · {x.offerTitle} · بقي {Math.max(0, x.seats - x.seatsTaken)}</option>
          ))}
        </select>
      </label>
      {left !== null && d.status !== 'cancelled' && d.people > left && (
        <p className="notice error small" style={{ margin: 0 }}>هذا الموعد بقي فيه {Math.max(0, left)} مقاعد فقط، والحجز لـ {d.people} أشخاص.</p>
      )}
      {!d.departureId && d.offerTitle && <p className="small muted" style={{ margin: 0 }}>الرحلة المطلوبة: {d.offerTitle}</p>}
      <div className="grid k2">
        <TextField label="صاحب الحجز" value={d.name} onChange={(v) => set('name', v)} />
        <TextField label="الهاتف / واتساب" type="tel" dir="ltr" value={d.contact} onChange={(v) => set('contact', v)} />
        <TextField label="البريد الإلكتروني (اختياري)" type="email" dir="ltr" value={d.email} onChange={(v) => set('email', v)} />
        <NumberField label="عدد الأشخاص" value={d.people} min={1} max={60} onChange={(v) => set('people', v ?? 1)} />
        <NumberField label="المبلغ الكلي المتفق عليه" value={d.total || null} min={0} onChange={(v) => set('total', v ?? 0)} />
        <label className="field">
          <span>العملة</span>
          <select value={d.currency} onChange={(e) => set('currency', e.target.value as Currency)}>
            {(Object.keys(CURRENCY) as Currency[]).map((c) => <option key={c} value={c}>{c} ({CURRENCY[c]})</option>)}
          </select>
        </label>
        <label className="field">
          <span>الحالة</span>
          <select value={d.status} onChange={(e) => set('status', e.target.value as BookingStatus)}>
            {(Object.keys(STATUS) as BookingStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
          </select>
        </label>
      </div>

      <div className="section-title">
        الدفعات · المدفوع {money(p, d.currency)}
        {d.total > 0 && (p >= d.total ? <span className="pill good" style={{ marginInlineStart: 8 }}>مدفوع كاملًا</span> : <span className="pill accent" style={{ marginInlineStart: 8 }}>الباقي {money(d.total - p, d.currency)}</span>)}
      </div>
      {d.payments.map((x, i) => (
        <div key={i} className="row" style={{ alignItems: 'flex-end' }}>
          <div style={{ width: 130 }}><NumberField label="المبلغ" value={x.amount || null} min={0} onChange={(v) => setPay(i, { amount: v ?? 0 })} /></div>
          <label className="field"><span>التاريخ</span><input type="date" value={x.date} onChange={(e) => setPay(i, { date: e.target.value })} /></label>
          <label className="field">
            <span>الطريقة</span>
            <select value={x.method} onChange={(e) => setPay(i, { method: e.target.value })}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <div style={{ flex: 1, minWidth: 140 }}><TextField label="ملاحظة (عربون، رقم الوصل…)" value={x.note} onChange={(v) => setPay(i, { note: v })} /></div>
          <button className="btn ghost" aria-label="حذف الدفعة" onClick={() => set('payments', d.payments.filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      <div><button className="btn" onClick={() => set('payments', [...d.payments, blankPayment()])}>+ تسجيل دفعة</button></div>

      <div className="section-title">المسافرون ({d.participants.length} من {d.people})</div>
      <p className="small muted" style={{ margin: 0 }}>بيانات الجوازات لتصاريح الحظيرة الوطنية وورقة الرحلة. لا تظهر لأحد خارج وكالتك.</p>
      {d.participants.map((x, i) => (
        <div key={i} className="hotspot stack" style={{ gap: 8 }}>
          <div className="grid k2">
            <TextField label={`الاسم الكامل ${i + 1}`} value={x.name} onChange={(v) => setPerson(i, { name: v })} />
            <TextField label="الجنسية" value={x.nationality} onChange={(v) => setPerson(i, { nationality: v })} />
            <TextField label="رقم الجواز" dir="ltr" value={x.passport} onChange={(v) => setPerson(i, { passport: v })} />
            <label className="field"><span>تاريخ الميلاد</span><input type="date" value={x.birth} onChange={(e) => setPerson(i, { birth: e.target.value })} /></label>
          </div>
          <div className="row">
            <div style={{ flex: 1 }}><TextField label="ملاحظة (حمية، صحة…)" value={x.note} onChange={(v) => setPerson(i, { note: v })} /></div>
            <button className="btn ghost" aria-label="حذف المسافر" onClick={() => set('participants', d.participants.filter((_, j) => j !== i))}>✕</button>
          </div>
        </div>
      ))}
      <div>
        <button className="btn" disabled={d.participants.length >= 60} onClick={() => set('participants', [...d.participants, blankPerson()])}>+ إضافة مسافر</button>
      </div>

      <label className="field">
        <span>ملاحظات داخلية</span>
        <textarea value={d.notes} onChange={(e) => set('notes', e.target.value)} placeholder="موعد الوصول، الفندق، طلبات خاصة…" />
      </label>
    </Drawer>
  );
}
