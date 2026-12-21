import { useState } from 'react';

import { emptyL, remove, save, useCollection, useDoc, type AgencyDoc, type OfferDoc, type WithId } from '../model';
import { ApplicationsSection } from './Register';
import { Check, Drawer, errorText, LField, NumberField, TextField, toast } from '../ui';

const blank = (): AgencyDoc => ({
  name: '',
  city: 'جانت',
  phone: '',
  whatsapp: '',
  email: '',
  website: '',
  license: '',
  description: emptyL(),
  verified: false,
  active: true,
});

export function AgenciesPage(_: { me: string }) {
  const { rows, error } = useCollection<AgencyDoc>('agencies');
  const offers = useCollection<OfferDoc>('offers').rows;
  const [edit, setEdit] = useState<WithId<AgencyDoc> | 'new' | null>(null);
  const [q, setQ] = useState('');

  const list = [...(rows ?? [])]
    .filter((a) => (a.name + a.city).toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, 'ar'));

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>الوكالات السياحية</h1>
          <p>الوكالات التي تظهر باقاتها في التطبيق. الوكالة غير النشطة تُخفى مع كل باقاتها.</p>
        </div>
        <button className="btn primary" onClick={() => setEdit('new')}>+ وكالة جديدة</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      <ApplicationsSection />
      <input type="text" placeholder="بحث بالاسم أو المدينة…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320 }} aria-label="بحث" />
      <section className="card">
        <table className="list">
          <thead>
            <tr><th>الوكالة</th><th>الهاتف</th><th>رقم الاعتماد</th><th>الباقات</th><th>الحالة</th></tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={5} className="muted">جارٍ التحميل…</td></tr>}
            {rows?.length === 0 && <tr><td colSpan={5} className="muted">لا توجد وكالات بعد. أضف أول وكالة.</td></tr>}
            {list.map((a) => (
              <tr key={a.id} className="clickable" onClick={() => setEdit(a)}>
                <td><strong>{a.name}</strong><div className="small muted">{a.city}</div></td>
                <td dir="ltr" className="num" style={{ textAlign: 'right' }}>{a.phone || '—'}</td>
                <td className="num">{a.license || '—'}</td>
                <td className="num">{offers?.filter((o) => o.agencyId === a.id).length ?? '…'}</td>
                <td>
                  <div className="row" style={{ gap: 6 }}>
                    {a.active ? <span className="pill good">نشطة</span> : <span className="pill bad">موقوفة</span>}
                    {a.verified && <span className="pill accent">✓ موثّقة</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {edit && (
        <AgencyEditor
          agency={edit === 'new' ? null : edit}
          offerCount={edit === 'new' ? 0 : offers?.filter((o) => o.agencyId === edit.id).length ?? 0}
          onClose={() => setEdit(null)}
        />
      )}
    </div>
  );
}

function AgencyEditor({ agency, offerCount, onClose }: { agency: WithId<AgencyDoc> | null; offerCount: number; onClose: () => void }) {
  const [d, setD] = useState<AgencyDoc>(() => {
    if (!agency) return blank();
    const { id: _id, updatedAt: _u, ...rest } = agency;
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof AgencyDoc>(k: K, v: AgencyDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const [managers, setManagers] = useState((agency?.managers ?? []).join('\n'));
  const managerList = managers.split(/[\s,;]+/).map((m) => m.trim().toLowerCase()).filter(Boolean);
  const badManager = managerList.find((m) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m));

  const problem = !d.name.trim()
    ? 'اسم الوكالة مطلوب'
    : !d.phone.trim() && !d.whatsapp.trim()
      ? 'أدخل هاتفًا أو رقم واتساب'
      : badManager
        ? `بريد غير صحيح: ${badManager}`
        : null;

  const submit = async () => {
    setSaving(true);
    try {
      const { aiLimit, ...rest } = d;
      await save('agencies', agency?.id ?? null, { ...rest, ...(aiLimit != null ? { aiLimit } : {}), name: d.name.trim(), managers: [...new Set(managerList)] });
      toast('حُفظت الوكالة');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setSaving(false);
    }
  };

  const del = async () => {
    if (!agency) return;
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await remove('agencies', agency.id);
      toast('حُذفت الوكالة');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={agency ? `تعديل: ${agency.name}` : 'وكالة جديدة'}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !!problem} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {problem && <span className="small" style={{ color: 'var(--bad)' }}>{problem}</span>}
          {agency && (
            <button className="btn danger" onClick={del} disabled={offerCount > 0} title={offerCount > 0 ? 'احذف باقاتها أولًا أو أوقف الوكالة' : undefined}>
              {confirmDelete ? 'تأكيد الحذف النهائي' : 'حذف'}
            </button>
          )}
        </>
      }
    >
      <div className="row">
        <Check label="نشطة (تظهر في التطبيق)" checked={d.active} onChange={(v) => set('active', v)} />
        <Check label="موثّقة (تحقّقنا من اعتمادها)" checked={d.verified} onChange={(v) => set('verified', v)} />
      </div>
      <div className="grid k2">
        <TextField label="اسم الوكالة" value={d.name} onChange={(v) => set('name', v)} required />
        <TextField label="المدينة" value={d.city} onChange={(v) => set('city', v)} />
        <TextField label="الهاتف" type="tel" dir="ltr" placeholder="+213 …" value={d.phone} onChange={(v) => set('phone', v)} />
        <TextField label="واتساب" type="tel" dir="ltr" placeholder="+213 …" value={d.whatsapp} onChange={(v) => set('whatsapp', v)} />
        <TextField label="البريد الإلكتروني" type="email" dir="ltr" value={d.email} onChange={(v) => set('email', v)} />
        <TextField label="الموقع الإلكتروني" type="url" dir="ltr" placeholder="https://" value={d.website} onChange={(v) => set('website', v)} />
        <TextField label="رقم الاعتماد" dir="ltr" value={d.license} onChange={(v) => set('license', v)} />
      </div>
      <LField label="نبذة عن الوكالة" value={d.description} onChange={(v) => set('description', v)} multiline />
      <label className="field">
        <span>حسابات Google لموظفي الوكالة (بريد في كل سطر)</span>
        <textarea dir="ltr" rows={3} placeholder="agence@gmail.com" value={managers} onChange={(e) => setManagers(e.target.value)} />
        <span className="small muted">
          يدخلون إلى لوحة التحكم نفسها ({location.origin}/admin) بحساب Google هذا، فيرون وكالتهم فقط: معلوماتها ورحلاتها وطلبات الحجز وإحصاءاتها.
        </span>
      </label>
      <AiLimit agencyId={agency?.id} value={d.aiLimit ?? null} onChange={(v) => set('aiLimit', v ?? undefined)} />
      {agency && offerCount > 0 && <p className="small muted">لهذه الوكالة {offerCount} باقة. لحذفها احذف باقاتها أولًا، أو أوقفها فقط.</p>}
    </Drawer>
  );
}

/** The writing assistant's monthly allowance for one agency, with this month's use. */
function AiLimit({ agencyId, value, onChange }: { agencyId?: string; value: number | null; onChange: (v: number | null) => void }) {
  const usage = useDoc<Record<string, number>>('aiUsage', agencyId);
  const now = new Date();
  const m = `${now.getUTCFullYear()}_${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const tokens = (usage?.[`in_${m}`] ?? 0) * 4 / 1e6 + (usage?.[`out_${m}`] ?? 0) * 20 / 1e6;
  return (
    <div className="stack" style={{ gap: 6 }}>
      <NumberField label="طلبات المساعد الذكي في الشهر (فارغ = 100، و0 يوقفه)" value={value} min={0} max={5000} onChange={onChange} />
      {agencyId && (
        <span className="small muted num">
          هذا الشهر: {usage?.[`m_${m}`] ?? 0} طلب، والتكلفة التقريبية {tokens.toFixed(2)} $
        </span>
      )}
    </div>
  );
}
