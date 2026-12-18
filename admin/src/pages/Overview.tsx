import { useEffect, useMemo, useRef, useState } from 'react';

import { loadStats, useCollection, type AgencyDoc, type DayStats, type OfferDoc, type SiteDoc } from '../model';
import { errorText } from '../ui';

const RANGES = [7, 30, 90] as const;
const fmt = new Intl.NumberFormat('ar-DZ-u-nu-latn');
const dayLabel = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('ar-DZ-u-nu-latn', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const sum = (days: DayStats[], key: string) => days.reduce((n, d) => n + (d.counts[key] ?? 0), 0);

/** Totals of every counter that starts with prefix (site_, tour_…), largest first. */
function byPrefix(days: DayStats[], prefix: string) {
  const m = new Map<string, number>();
  for (const d of days) for (const [k, v] of Object.entries(d.counts)) if (k.startsWith(prefix)) m.set(k.slice(prefix.length), (m.get(k.slice(prefix.length)) ?? 0) + v);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export function OverviewPage(_: { me: string }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const [days, setDays] = useState<DayStats[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sites = useCollection<SiteDoc>('sites').rows;
  const agencies = useCollection<AgencyDoc>('agencies').rows;
  const offers = useCollection<OfferDoc>('offers').rows;

  useEffect(() => {
    setDays(null);
    loadStats(range).then(setDays, (e) => setError(errorText(e)));
  }, [range]);

  const siteName = (id: string) => sites?.find((s) => s.id === id)?.name.ar ?? id;
  const offerName = (id: string) => offers?.find((o) => o.id === id)?.title.ar ?? 'باقة محذوفة';
  const today = days?.at(-1);

  const series = useMemo(() => days?.map((d) => ({ day: d.day, value: d.counts.device ?? 0 })) ?? [], [days]);

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>نظرة عامة</h1>
          <p>استخدام التطبيق مجهول الهوية: لا تُجمع أي بيانات شخصية.</p>
        </div>
        <div className="row" role="group" aria-label="الفترة">
          {RANGES.map((r) => (
            <button key={r} className="chip" aria-pressed={r === range} onClick={() => setRange(r)}>
              آخر {r} يومًا
            </button>
          ))}
        </div>
      </div>

      {error && <p className="notice error">{error}</p>}

      <div className="grid k4">
        <Kpi label="أجهزة اليوم" value={today ? today.counts.device ?? 0 : null} sub="أجهزة مختلفة فتحت التطبيق" />
        <Kpi label={`مرات الفتح (${range} يومًا)`} value={days ? sum(days, 'open') : null} />
        <Kpi label={`تثبيتات جديدة (${range} يومًا)`} value={days ? sum(days, 'new') : null} sub="أول فتح للتطبيق على جهاز" />
        <Kpi label={`جولات 360 (${range} يومًا)`} value={days ? byPrefix(days, 'tour_').reduce((n, [, v]) => n + v, 0) : null} />
      </div>

      <section className="card stack">
        <div className="row">
          <h2>الأجهزة النشطة يوميًا</h2>
          <span className="spacer" />
          <span className="small muted">كل جهاز يُحسب مرة واحدة في اليوم</span>
        </div>
        {days ? <LineChart data={series} /> : <p className="muted">جارٍ التحميل…</p>}
      </section>

      <div className="grid k2">
        <BarList title="الأكثر زيارة: صفحات المواقع" rows={days ? byPrefix(days, 'site_').map(([k, v]) => [siteName(k), v]) : null} />
        <BarList title="الأكثر زيارة: جولات 360" rows={days ? byPrefix(days, 'tour_').map(([k, v]) => [siteName(k), v]) : null} />
        <BarList
          title="لغة المستخدمين (أجهزة/يوم)"
          rows={days ? byPrefix(days, 'lang_').map(([k, v]) => [k === 'ar' ? 'العربية' : k === 'fr' ? 'الفرنسية' : k === 'en' ? 'الإنجليزية' : k, v]) : null}
        />
        <BarList
          title="نظام التشغيل (أجهزة/يوم)"
          rows={days ? byPrefix(days, 'platform_').map(([k, v]) => [k === 'android' ? 'أندرويد' : k === 'ios' ? 'آيفون' : 'الويب', v]) : null}
        />
        <BarList title="تواصل مع الوكالات حسب الباقة" rows={days ? byPrefix(days, 'offer_').map(([k, v]) => [offerName(k), v]) : null} />
        <section className="card stack">
          <h2>المحتوى</h2>
          <table className="list">
            <tbody>
              <tr><td>مواقع منشورة</td><td className="num">{sites ? `${sites.filter((s) => s.published).length} / ${sites.length}` : '…'}</td></tr>
              <tr><td>وكالات نشطة</td><td className="num">{agencies ? `${agencies.filter((a) => a.active).length} / ${agencies.length}` : '…'}</td></tr>
              <tr><td>وكالات موثّقة</td><td className="num">{agencies ? agencies.filter((a) => a.verified).length : '…'}</td></tr>
              <tr><td>باقات معروضة</td><td className="num">{offers ? `${offers.filter((o) => o.active).length} / ${offers.length}` : '…'}</td></tr>
              <tr><td>فتح صفحة الباقات ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'offers')) : '…'}</td></tr>
              <tr><td>فتح الخط الزمني ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'timeline')) : '…'}</td></tr>
              <tr><td>فتح «ما الجديد» ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'news')) : '…'}</td></tr>
              <tr><td>استعمال مخطِّط الرحلة ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'planner')) : '…'}</td></tr>
              <tr><td>جولات بنظارة VR ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'vr')) : '…'}</td></tr>
              <tr><td>جولات مرشدة فُتحت ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'guide')) : '…'}</td></tr>
              <tr><td>انضمام زوار إلى جولة مرشدة ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'live')) : '…'}</td></tr>
              <tr><td>تحميل الجولات للعمل دون إنترنت ({range} يومًا)</td><td className="num">{days ? fmt.format(sum(days, 'download')) : '…'}</td></tr>
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub }: { label: string; value: number | null; sub?: string }) {
  return (
    <div className="card kpi">
      <div className="label">{label}</div>
      <div className="value">{value === null ? '…' : fmt.format(value)}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  );
}

function BarList({ title, rows }: { title: string; rows: [string, number][] | null }) {
  const max = Math.max(1, ...(rows ?? []).map(([, v]) => v));
  return (
    <section className="card stack">
      <h2>{title}</h2>
      {rows === null ? (
        <p className="muted">جارٍ التحميل…</p>
      ) : rows.length === 0 ? (
        <p className="muted small">لا توجد بيانات في هذه الفترة.</p>
      ) : (
        <div className="stack" style={{ gap: 8 }}>
          {rows.slice(0, 8).map(([label, v]) => (
            <div className="bar-row" key={label} title={`${label}: ${fmt.format(v)}`}>
              <span>{label}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(v / max) * 100}%` }} /></div>
              <span className="num">{fmt.format(v)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** One series over time, drawn right-to-left like the page; hover shows the day's value. */
function LineChart({ data }: { data: { day: string; value: number }[] }) {
  const W = 900, H = 220, P = { t: 12, r: 8, b: 26, l: 36 };
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const max = Math.max(4, ...data.map((d) => d.value));
  const top = Math.ceil(max / 4) * 4;
  // newest day on the left edge so time reads right-to-left with the Arabic page
  const x = (i: number) => W - P.r - (i / Math.max(1, data.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - v / top) * (H - P.t - P.b);
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join('');
  const ticks = [0, top / 4, top / 2, (3 * top) / 4, top];
  const labelEvery = Math.ceil(data.length / 7);

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((W - P.r - px) / (W - P.l - P.r)) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };

  const h = hover !== null ? data[hover] : null;
  return (
    <div ref={box} style={{ position: 'relative' }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="عدد الأجهزة النشطة يوميًا">
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid-line" x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} />
            <text className="axis" x={P.l - 8} y={y(t) + 4} textAnchor="end">{fmt.format(t)}</text>
          </g>
        ))}
        {data.map((d, i) =>
          i % labelEvery === 0 ? (
            <text key={d.day} className="axis" x={x(i)} y={H - 6} textAnchor="middle">{dayLabel(d.day)}</text>
          ) : null,
        )}
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {h && hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="var(--line-strong)" />
            <circle cx={x(hover)} cy={y(h.value)} r={5} fill="var(--accent)" stroke="#fff" strokeWidth={2} />
          </g>
        )}
        <rect x={P.l} y={P.t} width={W - P.l - P.r} height={H - P.t - P.b} fill="transparent" />
      </svg>
      {h && hover !== null && (
        <div className="tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.value) / H) * 100}%` }}>
          {dayLabel(h.day)}: {fmt.format(h.value)} جهاز
        </div>
      )}
    </div>
  );
}
