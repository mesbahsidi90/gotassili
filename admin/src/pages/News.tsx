import { useState } from 'react';

import { emptyL, remove, save, useCollection, type L, type WithId } from '../model';
import { Check, Drawer, errorText, isFilled, LField, toast } from '../ui';

/** news/{auto id}: what the app shows under "What's on". */
export type NewsDoc = {
  kind: 'news' | 'event' | 'alert';
  title: L;
  body: L;
  place: L;
  date: string;
  endDate: string;
  pinned: boolean;
  published: boolean;
};

const KINDS: Record<NewsDoc['kind'], { label: string; hint: string }> = {
  event: { label: 'موعد / حدث', hint: 'يظهر في «المواعيد القادمة» ويختفي بعد انتهائه.' },
  news: { label: 'خبر', hint: 'يبقى ظاهرًا حتى تخفيه.' },
  alert: { label: 'تنبيه', hint: 'يظهر أعلى الصفحة الرئيسية للتطبيق حتى تاريخ انتهائه (مثلًا: إغلاق مسار، عاصفة رملية).' },
};

const today = () => new Date().toISOString().slice(0, 10);
const blank = (): NewsDoc => ({ kind: 'event', title: emptyL(), body: emptyL(), place: emptyL(), date: today(), endDate: '', pinned: false, published: true });

function status(n: NewsDoc) {
  if (!n.published) return <span className="pill bad">مخفي</span>;
  if (n.kind !== 'news' && (n.endDate || n.date) < today()) return <span className="pill">منتهٍ</span>;
  return <span className="pill good">ظاهر</span>;
}

export function NewsPage(_: { me: string }) {
  const { rows, error } = useCollection<NewsDoc>('news');
  const [edit, setEdit] = useState<WithId<NewsDoc> | 'new' | null>(null);
  const list = [...(rows ?? [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>الأخبار والمواعيد</h1>
          <p>تظهر في التطبيق في «ما الجديد». التنبيهات والمثبّتة تظهر أيضًا في الصفحة الرئيسية.</p>
        </div>
        <button className="btn primary" onClick={() => setEdit('new')}>+ إضافة</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      <section className="card">
        <table className="list">
          <thead>
            <tr><th>العنوان</th><th>النوع</th><th>التاريخ</th><th>الحالة</th></tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={4} className="muted">جارٍ التحميل…</td></tr>}
            {rows?.length === 0 && <tr><td colSpan={4} className="muted">لا توجد أخبار بعد. أضف موعد السبيبة القادم مثلًا.</td></tr>}
            {list.map((n) => (
              <tr key={n.id} className="clickable" onClick={() => setEdit(n)}>
                <td>
                  <strong>{n.title.ar}</strong>
                  {n.pinned && <span className="pill accent" style={{ marginInlineStart: 8 }}>مثبّت</span>}
                </td>
                <td>{KINDS[n.kind].label}</td>
                <td className="num" dir="ltr" style={{ textAlign: 'right' }}>{n.date}{n.endDate && n.endDate !== n.date ? ` → ${n.endDate}` : ''}</td>
                <td>{status(n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {edit && <NewsEditor item={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function NewsEditor({ item, onClose }: { item: WithId<NewsDoc> | null; onClose: () => void }) {
  const [d, setD] = useState<NewsDoc>(() => {
    if (!item) return blank();
    const { id: _id, updatedAt: _u, ...rest } = item as WithId<NewsDoc> & { updatedAt?: unknown };
    return { ...blank(), ...rest };
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof NewsDoc>(k: K, v: NewsDoc[K]) => setD((p) => ({ ...p, [k]: v }));

  const problem = !isFilled(d.title)
    ? 'العنوان مطلوب بالعربية والفرنسية'
    : !/^\d{4}-\d{2}-\d{2}$/.test(d.date)
      ? 'التاريخ مطلوب'
      : d.endDate && d.endDate < d.date
        ? 'تاريخ الانتهاء قبل تاريخ البداية'
        : null;

  const submit = async () => {
    setSaving(true);
    try {
      await save('news', item?.id ?? null, d);
      toast('حُفظ');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };

  const del = async () => {
    if (!item) return;
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await remove('news', item.id);
      toast('حُذف');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={item ? `تعديل: ${item.title.ar}` : 'خبر أو موعد جديد'}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !!problem} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {problem && <span className="small" style={{ color: 'var(--bad)' }}>{problem}</span>}
          {item && <button className="btn danger" onClick={del}>{confirmDelete ? 'تأكيد الحذف النهائي' : 'حذف'}</button>}
        </>
      }
    >
      <div className="stack" style={{ gap: 6 }}>
        <span className="small" style={{ fontWeight: 600, color: 'var(--muted)' }}>النوع</span>
        <div className="chips">
          {(Object.keys(KINDS) as NewsDoc['kind'][]).map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={d.kind === k} onClick={() => set('kind', k)}>
              {KINDS[k].label}
            </button>
          ))}
        </div>
        <span className="small muted">{KINDS[d.kind].hint}</span>
      </div>
      <div className="row">
        <Check label="ظاهر في التطبيق" checked={d.published} onChange={(v) => set('published', v)} />
        <Check label="مثبّت في الصفحة الرئيسية" checked={d.pinned} onChange={(v) => set('pinned', v)} />
      </div>
      <div className="grid k2">
        <label className="field">
          <span>{d.kind === 'news' ? 'تاريخ النشر' : 'تاريخ البداية'}</span>
          <input type="date" dir="ltr" value={d.date} onChange={(e) => set('date', e.target.value)} />
        </label>
        {d.kind !== 'news' && (
          <label className="field">
            <span>تاريخ الانتهاء (اختياري)</span>
            <input type="date" dir="ltr" value={d.endDate} min={d.date} onChange={(e) => set('endDate', e.target.value)} />
          </label>
        )}
      </div>
      <LField label="العنوان" value={d.title} onChange={(v) => set('title', v)} />
      {d.kind === 'event' && <LField label="المكان" value={d.place} onChange={(v) => set('place', v)} />}
      <LField label="النص" value={d.body} onChange={(v) => set('body', v)} multiline />
    </Drawer>
  );
}
