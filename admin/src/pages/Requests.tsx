import { deleteDoc, doc } from 'firebase/firestore';
import { useState } from 'react';

import { db } from '../firebase';
import { dateRange, setRequestStatus, useCollection, type AgencyDoc, type BookingDoc, type DepartureDoc, type RequestDoc, type RequestStatus, type WithId } from '../model';
import { BookingEditor, newBooking } from './Bookings';
import { errorText, toast } from '../ui';

const STATUS: Record<RequestStatus, { label: string; tone: string }> = {
  new: { label: 'جديد', tone: 'accent' },
  contacted: { label: 'تم التواصل', tone: 'good' },
  done: { label: 'تم الحجز', tone: 'good' },
  cancelled: { label: 'ملغى', tone: 'bad' },
};
const LANG = { ar: 'العربية', fr: 'الفرنسية', en: 'الإنجليزية' } as const;
const when = (r: RequestDoc) =>
  r.createdAt ? r.createdAt.toDate().toLocaleString('ar-DZ-u-nu-latn', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '…';
const digits = (s: string) => s.replace(/[^\d]/g, '');

/** Booking requests sent from the app. An agency sees its own; admins see all. */
export function RequestsPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const { rows, error } = useCollection<RequestDoc>('requests', agency ? ['agencyId', agency.id] : undefined);
  const agencies = useCollection<AgencyDoc>('agencies', agency ? null : undefined).rows;
  const [filter, setFilter] = useState<RequestStatus | 'open' | ''>('open');
  const [confirm, setConfirm] = useState<string | null>(null);
  const only = agency ? (['agencyId', agency.id] as [string, string]) : null;
  const departures = useCollection<DepartureDoc>('departures', only).rows;
  const bookings = useCollection<BookingDoc>('bookings', only).rows;
  const [convert, setConvert] = useState<WithId<RequestDoc> | null>(null);

  const list = [...(rows ?? [])]
    .filter((r) => (filter === 'open' ? r.status === 'new' || r.status === 'contacted' : !filter || r.status === filter))
    .sort((a, b) => (b.createdAt?.toMillis() ?? Infinity) - (a.createdAt?.toMillis() ?? Infinity));
  const fresh = rows?.filter((r) => r.status === 'new').length ?? 0;

  const setStatus = (id: string, s: RequestStatus) => setRequestStatus(id, s).catch((e) => toast(errorText(e)));
  const del = async (id: string) => {
    if (confirm !== id) return setConfirm(id);
    try {
      await deleteDoc(doc(db, 'requests', id));
      toast('حُذف الطلب');
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>طلبات الحجز {fresh > 0 && <span className="pill accent">{fresh} جديد</span>}</h1>
          <p>
            طلبات أرسلها الزوار من التطبيق{agency ? ' إلى وكالتك' : ''}. تواصل مع الزائر بالواتساب أو الهاتف، ثم غيّر حالة الطلب.
            الأسعار والدفع تتم مباشرة بينك وبين الزائر.
          </p>
        </div>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      <div className="chips">
        {(['open', 'new', 'contacted', 'done', 'cancelled', ''] as const).map((f) => (
          <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === 'open' ? 'المفتوحة' : f === '' ? 'الكل' : STATUS[f].label}
          </button>
        ))}
      </div>
      <section className="stack" style={{ gap: 12 }}>
        {rows === null && <p className="muted">جارٍ التحميل…</p>}
        {rows !== null && list.length === 0 && <p className="card muted">لا توجد طلبات هنا.</p>}
        {list.map((r) => {
          const wa = digits(r.contact);
          const text = encodeURIComponent(`السلام عليكم ${r.name}، بخصوص طلبكم «${r.offerTitle || 'رحلة'}» في تطبيق روح التاسيلي.`);
          return (
            <article key={r.id} className="card stack" style={{ gap: 8 }}>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                <strong style={{ fontSize: 17 }}>{r.name}</strong>
                <span className="small muted">{when(r)}</span>
              </div>
              <div className="row small" style={{ gap: 14, flexWrap: 'wrap' }}>
                <span>الرحلة: <strong>{r.offerTitle || 'غير محددة'}</strong></span>
                <span>الأشخاص: <strong className="num">{r.people}</strong></span>
                {r.departureId && departures?.find((d) => d.id === r.departureId) ? (
                  <span>الموعد: <strong>{(() => { const d = departures.find((x) => x.id === r.departureId)!; return dateRange(d.start, d.end); })()}</strong></span>
                ) : r.date ? <span>التاريخ: <strong>{r.date}</strong></span> : null}
                {r.lang && <span>لغة الزائر: {LANG[r.lang]}</span>}
                {!agency && <span>الوكالة: {agencies?.find((a) => a.id === r.agencyId)?.name ?? '…'}</span>}
              </div>
              {r.message && <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{r.message}</p>}
              <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <bdi dir="ltr" className="num">{r.contact}</bdi>
                <a className="btn primary" href={`https://wa.me/${wa}?text=${text}`} target="_blank" rel="noreferrer">واتساب</a>
                <a className="btn" href={`tel:${r.contact.replace(/[^\d+]/g, '')}`}>اتصال</a>
                {agency && r.status !== 'done' && r.status !== 'cancelled' && !bookings?.some((b) => b.requestId === r.id) && (
                  <>
                    <a className="btn" href={`#quotes:req:${r.id}`}>عرض سعر</a>
                    <button className="btn" onClick={() => setConvert(r)}>تحويل إلى حجز</button>
                  </>
                )}
                {bookings?.some((b) => b.requestId === r.id) && <a className="pill good" href="#bookings">✓ صار حجزًا</a>}
                <span className="spacer" />
                <select aria-label="حالة الطلب" value={r.status} onChange={(e) => setStatus(r.id, e.target.value as RequestStatus)}>
                  {(Object.keys(STATUS) as RequestStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
                </select>
                <button className="btn danger" onClick={() => del(r.id)}>{confirm === r.id ? 'تأكيد الحذف' : 'حذف'}</button>
              </div>
            </article>
          );
        })}
      </section>
      {convert && agency && (
        <BookingEditor
          item={null}
          start={newBooking(agency.id, {
            requestId: convert.id,
            name: convert.name,
            contact: convert.contact,
            people: convert.people,
            offerTitle: convert.offerTitle ?? '',
            departureId: departures?.some((d) => d.id === convert.departureId) ? convert.departureId! : '',
            notes: [convert.date && `التاريخ الذي طلبه: ${convert.date}`, convert.message].filter(Boolean).join('\n'),
          })}
          departures={departures ?? []}
          bookings={bookings ?? []}
          onClose={() => setConvert(null)}
        />
      )}
    </div>
  );
}
