import {
  dateRange,
  money,
  paid,
  todayIso,
  useCollection,
  type AgencyDoc,
  type BookingDoc,
  type DepartureDoc,
  type QuoteDoc,
  type RequestDoc,
  type WithId,
} from '../model';

const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

/** What needs the agency's attention today: new requests, the coming departures and what they lack. */
export function AgencyHomePage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const only = agency ? (['agencyId', agency.id] as [string, string]) : null;
  const requests = useCollection<RequestDoc>('requests', only).rows;
  const departures = useCollection<DepartureDoc>('departures', only).rows;
  const bookings = useCollection<BookingDoc>('bookings', only).rows;
  const quotes = useCollection<QuoteDoc>('quotes', only).rows;
  if (!agency) return null;

  const today = todayIso();
  const soon = inDays(30);
  const fresh = (requests ?? []).filter((r) => r.status === 'new');
  const next = (departures ?? [])
    .filter((d) => d.status !== 'cancelled' && (d.end || d.start) >= today && d.start <= soon)
    .sort((a, b) => a.start.localeCompare(b.start));
  const of = (id: string) => (bookings ?? []).filter((b) => b.departureId === id && b.status !== 'cancelled');

  const todo: { text: string; href: string }[] = [];
  if (fresh.length) todo.push({ text: `${fresh.length} طلب حجز جديد ينتظر ردّك`, href: '#requests' });
  const toFollow = (quotes ?? []).filter((q) => q.status === 'sent' && q.followUp && q.followUp <= today);
  if (toFollow.length) todo.push({ text: `${toFollow.length} عرض سعر ينتظر المتابعة: ${toFollow.map((q) => q.clientName).join('، ')}`, href: '#followup' });
  for (const d of next) {
    const when = dateRange(d.start, d.end);
    const list = of(d.id);
    if (!d.crew.length) todo.push({ text: `لم تُسنِد مرشدًا ولا سيارة لموعد ${when} (${d.offerTitle})`, href: '#departures' });
    const missing = list.reduce((s, b) => s + Math.max(0, b.people - b.participants.length), 0);
    if (missing && d.start <= inDays(14)) todo.push({ text: `${missing} مسافر بلا بيانات جواز في موعد ${when}`, href: `#bookings:${d.id}` });
    const unpaid = list.filter((b) => b.total > paid(b));
    if (unpaid.length && d.start <= inDays(7)) {
      todo.push({ text: `${unpaid.length} حجز لم يُدفع كاملًا في موعد ${when}: ${unpaid.map((b) => money(b.total - paid(b), b.currency)).join('، ')}`, href: `#bookings:${d.id}` });
    }
  }

  const loading = requests === null || departures === null || bookings === null;

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>مرحبًا، {agency.name}</h1>
          <p>ما يحتاج انتباهك اليوم، ومواعيد الانطلاق في الثلاثين يومًا القادمة.</p>
        </div>
      </div>

      <div className="grid k4">
        <a className="card kpi" href="#requests" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="label">طلبات جديدة</div><div className="value">{fresh.length}</div>
        </a>
        <a className="card kpi" href="#departures" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="label">مواعيد خلال 30 يومًا</div><div className="value">{next.length}</div>
        </a>
        <a className="card kpi" href="#bookings" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="label">مسافرون خلال 30 يومًا</div><div className="value">{next.reduce((s, d) => s + of(d.id).reduce((x, b) => x + b.people, 0), 0)}</div>
        </a>
        <a className="card kpi" href="#departures" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="label">مقاعد متاحة للبيع</div><div className="value">{next.filter((d) => d.status === 'open').reduce((s, d) => s + Math.max(0, d.seats - d.seatsTaken), 0)}</div>
        </a>
      </div>

      <section className="card stack" style={{ gap: 10 }}>
        <h2>للمتابعة</h2>
        {loading ? <p className="muted">جارٍ التحميل…</p> : todo.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>✓ لا شيء ينتظرك الآن.</p>
        ) : (
          todo.map((t, i) => (
            <a key={i} href={t.href} className="row" style={{ textDecoration: 'none', color: 'inherit', padding: '8px 0', borderBottom: i < todo.length - 1 ? '1px solid var(--line)' : undefined }}>
              <span style={{ color: 'var(--accent)' }}>●</span>
              <span>{t.text}</span>
              <span className="spacer" />
              <span className="small muted">فتح ←</span>
            </a>
          ))
        )}
      </section>

      <section className="card stack" style={{ gap: 10 }}>
        <h2>المواعيد القادمة</h2>
        {!loading && next.length === 0 && <p className="muted" style={{ margin: 0 }}>لا مواعيد في الثلاثين يومًا القادمة. <a href="#departures">أضف موعد انطلاق</a>.</p>}
        {next.map((d) => (
          <div key={d.id} className="row" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
            <strong style={{ minWidth: 170 }}>{dateRange(d.start, d.end)}</strong>
            <span>{d.offerTitle}</span>
            <span className="spacer" />
            <span className="num small">{d.seatsTaken} / {d.seats} مقاعد</span>
          </div>
        ))}
      </section>
    </div>
  );
}
