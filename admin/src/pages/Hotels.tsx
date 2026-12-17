import { useState } from 'react';

import { STAYS, type StayKind } from '@/data/stays';

import { emptyL, remove, save, useCollection, type L, type WithId } from '../model';
import { Check, Drawer, errorText, LField, NumberField, TextField, toast } from '../ui';

/** hotels/{id}: where to stay, shown in the app's Visit tab as slides. */
export type HotelDoc = {
  name: string;
  kind: StayKind;
  area: L;
  description: L;
  phone: string;
  whatsapp: string;
  website: string;
  order: number;
  active: boolean;
};

const KINDS: Record<StayKind, string> = { hotel: 'فندق', lodge: 'نُزُل', camp: 'مخيم', hostel: 'نُزُل شباب' };

const blank = (order: number): HotelDoc => ({
  name: '',
  kind: 'hotel',
  area: emptyL(),
  description: emptyL(),
  phone: '',
  whatsapp: '',
  website: '',
  order,
  active: true,
});

export function HotelsPage(_: { me: string }) {
  const { rows, error } = useCollection<HotelDoc>('hotels');
  const [edit, setEdit] = useState<WithId<HotelDoc> | 'new' | null>(null);
  const [busy, setBusy] = useState(false);
  const list = [...(rows ?? [])].sort((a, b) => a.order - b.order);
  const nextOrder = list.length ? Math.max(...list.map((h) => h.order)) + 1 : 1;

  // the guidebook list bundled in the app, as a starting point to complete with phones and prices
  const importStarter = async () => {
    setBusy(true);
    try {
      const have = new Set(rows?.map((r) => r.id));
      const todo = STAYS.filter((s) => !have.has(s.id));
      for (const { id, ...rest } of todo) await save('hotels', id, { ...rest, active: true });
      toast(`أُضيف ${todo.length} مكان إقامة`);
    } catch (e) {
      toast(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>الإقامة والفنادق</h1>
          <p>تظهر في التطبيق في «الزيارة» على شكل شرائح. ما دامت القائمة هنا فارغة، يعرض التطبيق قائمة أولية من أدلة السفر.</p>
        </div>
        <button className="btn primary" onClick={() => setEdit('new')}>+ مكان إقامة</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      {rows?.length === 0 && (
        <p className="notice">
          القائمة فارغة.{' '}
          <button className="btn" disabled={busy} onClick={importStarter}>
            استيراد القائمة الأولية ({STAYS.length})
          </button>{' '}
          ثم أكمل الهواتف وتحقق من المعلومات.
        </p>
      )}
      <section className="card">
        <table className="list">
          <thead>
            <tr><th>الاسم</th><th>النوع</th><th>الهاتف</th><th>الترتيب</th><th>الحالة</th></tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={5} className="muted">جارٍ التحميل…</td></tr>}
            {list.map((h) => (
              <tr key={h.id} className="clickable" onClick={() => setEdit(h)}>
                <td><strong dir="ltr">{h.name}</strong><div className="small muted">{h.area.ar}</div></td>
                <td>{KINDS[h.kind] ?? h.kind}</td>
                <td dir="ltr" className="num" style={{ textAlign: 'right' }}>{h.phone || h.whatsapp || '—'}</td>
                <td className="num">{h.order}</td>
                <td>{h.active ? <span className="pill good">ظاهر</span> : <span className="pill bad">مخفي</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {edit && <HotelEditor hotel={edit === 'new' ? null : edit} order={nextOrder} onClose={() => setEdit(null)} />}
    </div>
  );
}

function HotelEditor({ hotel, order, onClose }: { hotel: WithId<HotelDoc> | null; order: number; onClose: () => void }) {
  const [d, setD] = useState<HotelDoc>(() => {
    if (!hotel) return blank(order);
    const { id: _id, updatedAt: _u, ...rest } = hotel as WithId<HotelDoc> & { updatedAt?: unknown };
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof HotelDoc>(k: K, v: HotelDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const problem = !d.name.trim() ? 'الاسم مطلوب' : null;

  const submit = async () => {
    setSaving(true);
    try {
      await save('hotels', hotel?.id ?? null, { ...d, name: d.name.trim() });
      toast('حُفظ مكان الإقامة');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };

  const del = async () => {
    if (!hotel) return;
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await remove('hotels', hotel.id);
      toast('حُذف مكان الإقامة');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={hotel ? `تعديل: ${hotel.name}` : 'مكان إقامة جديد'}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !!problem} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {problem && <span className="small" style={{ color: 'var(--bad)' }}>{problem}</span>}
          {hotel && <button className="btn danger" onClick={del}>{confirmDelete ? 'تأكيد الحذف النهائي' : 'حذف'}</button>}
        </>
      }
    >
      <div className="row">
        <Check label="ظاهر في التطبيق" checked={d.active} onChange={(v) => set('active', v)} />
      </div>
      <div className="row" role="radiogroup" aria-label="النوع" style={{ gap: 8 }}>
        {(Object.keys(KINDS) as StayKind[]).map((k) => (
          <button key={k} type="button" className={`btn${d.kind === k ? ' primary' : ''}`} aria-pressed={d.kind === k} onClick={() => set('kind', k)}>
            {KINDS[k]}
          </button>
        ))}
      </div>
      <div className="grid k2">
        <TextField label="الاسم (كما يُكتب على اللافتة)" value={d.name} onChange={(v) => set('name', v)} required />
        <NumberField label="الترتيب في الشرائح" value={d.order} min={0} onChange={(v) => set('order', v ?? 0)} />
        <TextField label="الهاتف" type="tel" dir="ltr" placeholder="+213 …" value={d.phone} onChange={(v) => set('phone', v)} />
        <TextField label="واتساب" type="tel" dir="ltr" placeholder="+213 …" value={d.whatsapp} onChange={(v) => set('whatsapp', v)} />
        <TextField label="الموقع الإلكتروني" type="url" dir="ltr" placeholder="https://" value={d.website} onChange={(v) => set('website', v)} />
      </div>
      <LField label="المكان (الحي أو المسافة)" value={d.area} onChange={(v) => set('area', v)} />
      <LField label="وصف قصير (السعر، الخدمات…)" value={d.description} onChange={(v) => set('description', v)} multiline />
    </Drawer>
  );
}
