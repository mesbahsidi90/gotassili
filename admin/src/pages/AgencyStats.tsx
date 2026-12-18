import { useEffect, useState } from 'react';

import { loadAgencyStats, useCollection, type AgencyDoc, type WithId } from '../model';
import { errorText } from '../ui';

const fmt = new Intl.NumberFormat('ar-DZ-u-nu-latn');
const monthLabel = (ym: string) => new Date(`${ym}-15T00:00:00Z`).toLocaleDateString('ar-DZ-u-nu-latn', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** The last 6 months, newest first, as yyyy-mm. */
function lastMonths(n = 6) {
  const out: string[] = [];
  const d = new Date();
  d.setUTCDate(15);
  for (let i = 0; i < n; i++) {
    out.push(d.toISOString().slice(0, 7));
    d.setUTCMonth(d.getUTCMonth() - 1);
  }
  return out;
}

/** Monthly figures of one agency in the app: how many saw its trips, contacted it, sent a request. */
export function AgencyStatsPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const agencies = useCollection<AgencyDoc>('agencies', agency ? null : undefined).rows;
  const [picked, setPicked] = useState('');
  const id = agency?.id ?? (picked || agencies?.[0]?.id || '');
  const [months, setMonths] = useState<Map<string, { v: number; c: number; r: number }> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let live = true;
    loadAgencyStats(id).then(
      (m) => live && (setMonths(m), setError(null)),
      (e) => live && setError(errorText(e)),
    );
    return () => {
      live = false;
    };
  }, [id]);

  const rows = lastMonths().map((m) => ({ m, ...(months?.get(m) ?? { v: 0, c: 0, r: 0 }) }));
  const now = rows[0];

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>إحصاءات {agency ? 'وكالتك' : 'الوكالات'}</h1>
          <p>
            المشاهدات: عدد المرات التي ظهرت فيها رحلاتك لزائر (مرة لكل زائر في كل فتح للتطبيق). التواصل: ضغطات «واتساب» و«اتصال». الطلبات:
            طلبات الحجز المرسلة من التطبيق. لا تُجمع أي بيانات شخصية عن الزوار.
          </p>
        </div>
      </div>
      {!agency && (
        <label className="field" style={{ maxWidth: 280 }}>
          <span>الوكالة</span>
          <select value={id} onChange={(e) => setPicked(e.target.value)}>
            {agencies?.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
      )}
      {error && <p className="notice error">{error}</p>}
      <div className="grid k3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
        {(
          [
            ['المشاهدات هذا الشهر', now.v],
            ['التواصل هذا الشهر', now.c],
            ['طلبات الحجز هذا الشهر', now.r],
          ] as const
        ).map(([label, n]) => (
          <div key={label} className="card kpi">
            <div className="label">{label}</div>
            <div className="value">{months ? fmt.format(n) : '…'}</div>
          </div>
        ))}
      </div>
      <section className="card">
        <table className="list">
          <thead>
            <tr><th>الشهر</th><th>المشاهدات</th><th>التواصل</th><th>الطلبات</th><th>نسبة التواصل</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.m}>
                <td>{monthLabel(r.m)}</td>
                <td className="num">{fmt.format(r.v)}</td>
                <td className="num">{fmt.format(r.c)}</td>
                <td className="num">{fmt.format(r.r)}</td>
                <td className="num">{r.v ? `${fmt.format(Math.round(((r.c + r.r) / r.v) * 100))}٪` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
