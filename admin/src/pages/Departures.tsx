import { useState } from 'react';
import { createPortal } from 'react-dom';

import {
  CREW_KIND,
  dateRange,
  money,
  overlaps,
  paid,
  remove,
  save,
  todayIso,
  useCollection,
  type AgencyDoc,
  type BookingDoc,
  type CrewDoc,
  type CrewKind,
  type DepartureDoc,
  type DepartureStatus,
  type OfferDoc,
  type WithId,
} from '../model';
import { Check, Drawer, errorText, NumberField, toast } from '../ui';

export const DEP_STATUS: Record<DepartureStatus, { label: string; tone: string }> = {
  open: { label: 'الحجز مفتوح', tone: 'good' },
  full: { label: 'مكتملة', tone: 'accent' },
  cancelled: { label: 'ملغاة', tone: 'bad' },
  done: { label: 'انتهت', tone: '' },
};

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Dated runs of the agency's trips: seats, crew, and the printable trip sheet. */
export function DeparturesPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const only = agency ? (['agencyId', agency.id] as [string, string]) : null;
  const { rows, error } = useCollection<DepartureDoc>('departures', only);
  const offers = useCollection<OfferDoc>('offers', only).rows;
  const crew = useCollection<CrewDoc>('crew', only).rows;
  const bookings = useCollection<BookingDoc>('bookings', only).rows;
  const [edit, setEdit] = useState<WithId<DepartureDoc> | 'new' | null>(null);
  const [sheet, setSheet] = useState<WithId<DepartureDoc> | null>(null);
  const [past, setPast] = useState(false);
  if (!agency) return null;

  const today = todayIso();
  const list = [...(rows ?? [])]
    .filter((d) => ((d.end || d.start) >= today) !== past)
    .sort((a, b) => (past ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)));
  const booked = (id: string) => (bookings ?? []).filter((b) => b.departureId === id && b.status !== 'cancelled');

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>مواعيد الانطلاق</h1>
          <p>
            تواريخ انطلاق رحلاتك وعدد مقاعدها. الموعد «الظاهر للزوار» يُعرض في صفحة الرحلة في التطبيق والموقع مع المقاعد الباقية، ويستطيع الزائر
            اختياره في طلب الحجز. المقاعد المحجوزة تُحسب من صفحة «الحجوزات».
          </p>
        </div>
        <button className="btn primary" disabled={!offers?.length} onClick={() => setEdit('new')}>+ موعد جديد</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      {offers?.length === 0 && <p className="notice">أضف رحلة أولًا من «رحلاتي»، ثم أضف مواعيد انطلاقها هنا.</p>}
      <div className="chips">
        <button type="button" className="chip" aria-pressed={!past} onClick={() => setPast(false)}>القادمة</button>
        <button type="button" className="chip" aria-pressed={past} onClick={() => setPast(true)}>السابقة</button>
      </div>

      <section className="stack" style={{ gap: 12 }}>
        {rows === null && <p className="muted">جارٍ التحميل…</p>}
        {rows !== null && list.length === 0 && <p className="card muted">{past ? 'لا توجد مواعيد سابقة.' : 'لا توجد مواعيد قادمة. أضف أول موعد انطلاق.'}</p>}
        {list.map((d) => {
          const left = Math.max(0, d.seats - d.seatsTaken);
          const team = d.crew.map((id) => crew?.find((c) => c.id === id)).filter((c): c is WithId<CrewDoc> => !!c);
          const st = DEP_STATUS[d.status];
          return (
            <article key={d.id} className="card stack" style={{ gap: 10 }}>
              <div className="row" style={{ alignItems: 'baseline' }}>
                <strong style={{ fontSize: 17 }}>{dateRange(d.start, d.end)}</strong>
                <span>{d.offerTitle}</span>
                <span className="spacer" />
                <span className={`pill ${st.tone}`}>{st.label}</span>
                {d.public ? <span className="pill good">ظاهر للزوار</span> : <span className="pill">داخلي</span>}
              </div>
              <div className="row small" style={{ gap: 14 }}>
                <div style={{ flex: '1 1 220px' }}>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span>المقاعد: <strong className="num">{d.seatsTaken}</strong> / <span className="num">{d.seats}</span></span>
                    <span className={left === 0 ? 'pill accent' : 'muted'}>{left === 0 ? 'لا مقاعد' : `بقي ${left}`}</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 4, background: '#f1ebe4', marginTop: 4 }}>
                    <div style={{ height: 8, borderRadius: 4, background: 'var(--accent)', width: `${d.seats ? Math.min(100, (d.seatsTaken / d.seats) * 100) : 0}%` }} />
                  </div>
                </div>
                <span>الحجوزات: <strong className="num">{booked(d.id).length}</strong></span>
                <span>
                  الطاقم:{' '}
                  {team.length ? team.map((c) => `${c.name} (${CREW_KIND[c.kind]})`).join('، ') : <span className="pill bad">لم يُسنَد أحد</span>}
                </span>
              </div>
              {d.note && <p className="small muted" style={{ margin: 0 }}>{d.note}</p>}
              <div className="row">
                <button className="btn" onClick={() => setEdit(d)}>تعديل</button>
                <button className="btn" onClick={() => setSheet(d)}>ورقة الرحلة</button>
                <a className="btn ghost" href={`#bookings:${d.id}`}>حجوزات هذا الموعد ←</a>
              </div>
            </article>
          );
        })}
      </section>

      {edit && offers && (
        <DepartureEditor
          item={edit === 'new' ? null : edit}
          agencyId={agency.id}
          offers={offers}
          crew={crew ?? []}
          departures={rows ?? []}
          onClose={() => setEdit(null)}
        />
      )}
      {sheet && <TripSheet dep={sheet} agency={agency} crew={crew ?? []} bookings={booked(sheet.id)} onClose={() => setSheet(null)} />}
    </div>
  );
}

function DepartureEditor(props: {
  item: WithId<DepartureDoc> | null;
  agencyId: string;
  offers: WithId<OfferDoc>[];
  crew: WithId<CrewDoc>[];
  departures: WithId<DepartureDoc>[];
  onClose: () => void;
}) {
  const { item, offers, crew, departures, onClose } = props;
  const [d, setD] = useState<DepartureDoc>(() => {
    if (item) {
      const { id: _id, updatedAt: _u, ...rest } = item;
      return rest;
    }
    const o = offers[0];
    const start = addDays(todayIso(), 14);
    return {
      agencyId: props.agencyId,
      offerId: o?.id ?? '',
      offerTitle: o?.title.ar ?? '',
      start,
      end: addDays(start, Math.max(0, (o?.days ?? 1) - 1)),
      seats: 8,
      seatsTaken: 0,
      status: 'open',
      public: true,
      crew: [],
      note: '',
    };
  });
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const set = <K extends keyof DepartureDoc>(k: K, v: DepartureDoc[K]) => setD((p) => ({ ...p, [k]: v }));

  const pickOffer = (id: string) => {
    const o = offers.find((x) => x.id === id);
    setD((p) => ({ ...p, offerId: id, offerTitle: o?.title.ar ?? '', end: addDays(p.start, Math.max(0, (o?.days ?? 1) - 1)) }));
  };
  const setStart = (start: string) => {
    const days = offers.find((x) => x.id === d.offerId)?.days ?? 1;
    setD((p) => ({ ...p, start, end: start ? addDays(start, Math.max(0, days - 1)) : p.end }));
  };
  const toggle = (id: string) => set('crew', d.crew.includes(id) ? d.crew.filter((x) => x !== id) : [...d.crew, id]);
  // the same person or car already on another departure in these days
  const busy = (id: string) =>
    departures.find((x) => x.id !== item?.id && x.status !== 'cancelled' && x.crew.includes(id) && d.start && overlaps(x, d));

  const problem = !d.offerId
    ? 'اختر الرحلة'
    : !d.start || !d.end
      ? 'حدّد تاريخ الانطلاق والعودة'
      : d.end < d.start
        ? 'تاريخ العودة قبل الانطلاق'
        : !(d.seats >= 1)
          ? 'عدد المقاعد مقعد واحد على الأقل'
          : null;

  const submit = async () => {
    setSaving(true);
    try {
      const status: DepartureStatus = d.status === 'open' && d.seatsTaken >= d.seats ? 'full' : d.status;
      await save('departures', item?.id ?? null, { ...d, status, note: d.note.trim() });
      toast('حُفظ الموعد');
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
      await remove('departures', item.id);
      toast('حُذف الموعد');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  const kinds = Object.keys(CREW_KIND) as CrewKind[];
  const seatsInCars = crew.filter((c) => c.kind === 'vehicle' && d.crew.includes(c.id)).reduce((s, c) => s + (c.seats || 0), 0);

  return (
    <Drawer
      title={item ? `موعد: ${item.offerTitle}` : 'موعد انطلاق جديد'}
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
        <span>الرحلة</span>
        <select value={d.offerId} onChange={(e) => pickOffer(e.target.value)}>
          {offers.map((o) => <option key={o.id} value={o.id}>{o.title.ar} ({o.days} أيام){o.active ? '' : ' · مخفية'}</option>)}
        </select>
      </label>
      <div className="grid k2">
        <label className="field">
          <span>الانطلاق</span>
          <input type="date" value={d.start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="field">
          <span>العودة</span>
          <input type="date" value={d.end} min={d.start} onChange={(e) => set('end', e.target.value)} />
        </label>
        <NumberField label="عدد المقاعد" value={d.seats} min={1} max={60} onChange={(v) => set('seats', v ?? 1)} />
        <label className="field">
          <span>الحالة</span>
          <select value={d.status} onChange={(e) => set('status', e.target.value as DepartureStatus)}>
            {(Object.keys(DEP_STATUS) as DepartureStatus[]).map((s) => <option key={s} value={s}>{DEP_STATUS[s].label}</option>)}
          </select>
        </label>
      </div>
      {item && <p className="small muted" style={{ margin: 0 }}>محجوز الآن: {d.seatsTaken} مقعد.</p>}
      <Check label="ظاهر للزوار في التطبيق والموقع (مع عدد المقاعد الباقية)" checked={d.public} onChange={(v) => set('public', v)} />

      <div className="section-title">الطاقم والسيارات</div>
      {crew.length === 0 ? (
        <p className="small muted">أضف مرشديك وسائقيك وسياراتك من صفحة «الطاقم والسيارات»، ثم أسندهم هنا.</p>
      ) : (
        kinds.map((k) => {
          const people = crew.filter((c) => c.kind === k && (c.active || d.crew.includes(c.id)));
          if (!people.length) return null;
          return (
            <div key={k} className="stack" style={{ gap: 6 }}>
              <span className="small" style={{ fontWeight: 600 }}>{CREW_KIND[k]}</span>
              <div className="row" style={{ gap: 14 }}>
                {people.map((c) => {
                  const clash = busy(c.id);
                  return (
                    <span key={c.id} className="stack" style={{ gap: 0 }}>
                      <Check label={`${c.name}${k === 'vehicle' && c.seats ? ` (${c.seats} مقاعد)` : ''}`} checked={d.crew.includes(c.id)} onChange={() => toggle(c.id)} />
                      {clash && <span className="small" style={{ color: 'var(--bad)' }}>⚠ مُسنَد إلى {clash.offerTitle} ({dateRange(clash.start, clash.end)})</span>}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
      {seatsInCars > 0 && seatsInCars < d.seats && (
        <p className="notice small">السيارات المختارة تتسع لـ {seatsInCars} ركاب فقط، والموعد فيه {d.seats} مقاعد.</p>
      )}
      <label className="field">
        <span>ملاحظات داخلية (تظهر في ورقة الرحلة فقط)</span>
        <textarea value={d.note} onChange={(e) => set('note', e.target.value)} placeholder="مكان اللقاء، رقم الرحلة الجوية، التصاريح…" />
      </label>
    </Drawer>
  );
}

/** A one-page sheet for the guide and the driver, and for the park permit: printed from the browser. */
function TripSheet(props: { dep: WithId<DepartureDoc>; agency: WithId<AgencyDoc>; crew: WithId<CrewDoc>[]; bookings: WithId<BookingDoc>[]; onClose: () => void }) {
  const { dep, agency, crew, bookings, onClose } = props;
  const team = dep.crew.map((id) => crew.find((c) => c.id === id)).filter((c): c is WithId<CrewDoc> => !!c);
  const people = bookings.flatMap((b) => (b.participants.length ? b.participants.map((p) => ({ ...p, lead: b.name })) : [{ name: `${b.name} (+${b.people - 1})`, nationality: '', passport: '', birth: '', note: '', lead: b.name }]));
  return createPortal(
    <div className="sheet-overlay" role="dialog" aria-modal="true" aria-label="ورقة الرحلة">
      <div className="sheet-actions">
        <button className="btn primary" onClick={() => window.print()}>طباعة / حفظ PDF</button>
        <button className="btn" onClick={onClose}>إغلاق</button>
      </div>
      <div className="sheet" dir="rtl">
        <header className="row" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 22 }}>{dep.offerTitle}</h1>
            <div>{dateRange(dep.start, dep.end)} · {dep.seatsTaken} مسافر من {dep.seats}</div>
          </div>
          <span className="spacer" />
          <div className="small" style={{ textAlign: 'left' }}>
            <strong>{agency.name}</strong>
            {agency.license && <div>اعتماد رقم {agency.license}</div>}
            <div dir="ltr">{agency.phone || agency.whatsapp}</div>
          </div>
        </header>

        <h2>الطاقم والسيارات</h2>
        {team.length ? (
          <table className="list">
            <thead><tr><th>الدور</th><th>الاسم</th><th>الهاتف</th><th>تفاصيل</th></tr></thead>
            <tbody>
              {team.map((c) => (
                <tr key={c.id}><td>{CREW_KIND[c.kind]}</td><td>{c.name}</td><td dir="ltr" style={{ textAlign: 'right' }}>{c.phone}</td><td>{c.detail}</td></tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">لم يُسنَد أحد.</p>}

        <h2>المسافرون ({people.length})</h2>
        <table className="list">
          <thead><tr><th>#</th><th>الاسم</th><th>الجنسية</th><th>رقم الجواز</th><th>تاريخ الميلاد</th><th>ملاحظة</th></tr></thead>
          <tbody>
            {people.map((p, i) => (
              <tr key={i}><td className="num">{i + 1}</td><td>{p.name}</td><td>{p.nationality}</td><td dir="ltr" style={{ textAlign: 'right' }}>{p.passport}</td><td className="num">{p.birth}</td><td>{p.note}</td></tr>
            ))}
            {people.length === 0 && <tr><td colSpan={6} className="muted">لا حجوزات بعد.</td></tr>}
          </tbody>
        </table>

        <h2>الحجوزات وأصحابها</h2>
        <table className="list">
          <thead><tr><th>صاحب الحجز</th><th>الهاتف</th><th>العدد</th><th>الباقي للدفع</th></tr></thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}><td>{b.name}</td><td dir="ltr" style={{ textAlign: 'right' }}>{b.contact}</td><td className="num">{b.people}</td><td className="num">{money(Math.max(0, b.total - paid(b)), b.currency)}</td></tr>
            ))}
          </tbody>
        </table>
        {dep.note && (
          <>
            <h2>ملاحظات</h2>
            <p style={{ whiteSpace: 'pre-wrap' }}>{dep.note}</p>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}
