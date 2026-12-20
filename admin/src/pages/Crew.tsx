import { useState } from 'react';

import {
  CREW_KIND,
  dateRange,
  remove,
  save,
  todayIso,
  useCollection,
  type AgencyDoc,
  type CrewDoc,
  type CrewKind,
  type DepartureDoc,
  type WithId,
} from '../model';
import { Check, Drawer, errorText, NumberField, TextField, toast } from '../ui';

const KINDS = Object.keys(CREW_KIND) as CrewKind[];

const blank = (agencyId: string): CrewDoc => ({ agencyId, kind: 'guide', name: '', phone: '', detail: '', seats: 0, active: true });

/** The agency's guides, drivers, cooks and vehicles, with the departures each one is on. */
export function CrewPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const { rows, error } = useCollection<CrewDoc>('crew', agency ? ['agencyId', agency.id] : null);
  const departures = useCollection<DepartureDoc>('departures', agency ? ['agencyId', agency.id] : null).rows;
  const [edit, setEdit] = useState<WithId<CrewDoc> | 'new' | null>(null);
  const [kind, setKind] = useState<CrewKind | ''>('');
  if (!agency) return null;

  const today = todayIso();
  const upcoming = (id: string) =>
    (departures ?? [])
      .filter((d) => d.crew.includes(id) && (d.end || d.start) >= today && d.status !== 'cancelled')
      .sort((a, b) => a.start.localeCompare(b.start));
  const list = [...(rows ?? [])]
    .filter((c) => !kind || c.kind === kind)
    .sort((a, b) => Number(b.active) - Number(a.active) || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.name.localeCompare(b.name, 'ar'));

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>الطاقم والسيارات</h1>
          <p>مرشدو وكالتك وسائقوها وطبّاخوها وسياراتها. تُسندهم إلى مواعيد الانطلاق، فتظهر أسماؤهم وأرقامهم في ورقة الرحلة. لا يراهم الزوار.</p>
        </div>
        <button className="btn primary" onClick={() => setEdit('new')}>+ إضافة</button>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      <div className="chips">
        <button type="button" className="chip" aria-pressed={kind === ''} onClick={() => setKind('')}>الكل</button>
        {KINDS.map((k) => (
          <button key={k} type="button" className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>
            {CREW_KIND[k]} <span className="num">({rows?.filter((c) => c.kind === k).length ?? 0})</span>
          </button>
        ))}
      </div>
      <section className="card">
        <table className="list">
          <thead>
            <tr><th>الاسم</th><th>الدور</th><th>الهاتف</th><th>تفاصيل</th><th>الرحلات القادمة</th></tr>
          </thead>
          <tbody>
            {rows === null && <tr><td colSpan={5} className="muted">جارٍ التحميل…</td></tr>}
            {rows?.length === 0 && <tr><td colSpan={5} className="muted">لم تُضف أحدًا بعد. ابدأ بمرشديك وسائقيك وسياراتك.</td></tr>}
            {list.map((c) => {
              const next = upcoming(c.id);
              return (
                <tr key={c.id} className="clickable" onClick={() => setEdit(c)} style={c.active ? undefined : { opacity: 0.55 }}>
                  <td><strong>{c.name}</strong>{!c.active && <span className="pill" style={{ marginInlineStart: 6 }}>متوقف</span>}</td>
                  <td>{CREW_KIND[c.kind]}</td>
                  <td dir="ltr" className="num" style={{ textAlign: 'right' }}>{c.phone || '—'}</td>
                  <td className="small">{c.detail || '—'}{c.kind === 'vehicle' && c.seats ? ` · ${c.seats} مقاعد` : ''}</td>
                  <td className="small">
                    {next.length === 0 ? <span className="muted">متاح</span> : next.slice(0, 2).map((d) => <div key={d.id}>{dateRange(d.start, d.end)} · {d.offerTitle}</div>)}
                    {next.length > 2 && <span className="muted">و{next.length - 2} أخرى</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {edit && <CrewEditor item={edit === 'new' ? null : edit} agencyId={agency.id} onClose={() => setEdit(null)} />}
    </div>
  );
}

function CrewEditor({ item, agencyId, onClose }: { item: WithId<CrewDoc> | null; agencyId: string; onClose: () => void }) {
  const [d, setD] = useState<CrewDoc>(() => {
    if (!item) return blank(agencyId);
    const { id: _id, updatedAt: _u, ...rest } = item;
    return rest;
  });
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const set = <K extends keyof CrewDoc>(k: K, v: CrewDoc[K]) => setD((p) => ({ ...p, [k]: v }));
  const vehicle = d.kind === 'vehicle';

  const submit = async () => {
    setSaving(true);
    try {
      await save('crew', item?.id ?? null, { ...d, name: d.name.trim(), phone: d.phone.trim(), detail: d.detail.trim(), seats: vehicle ? d.seats || 0 : 0 });
      toast('حُفظ');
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
      await remove('crew', item.id);
      toast('حُذف');
      onClose();
    } catch (e) {
      toast(errorText(e));
    }
  };

  return (
    <Drawer
      title={item ? item.name : 'إضافة إلى الطاقم'}
      onClose={onClose}
      footer={
        <>
          <button className="btn primary" disabled={saving || !d.name.trim()} onClick={submit}>حفظ</button>
          <button className="btn" onClick={onClose}>إلغاء</button>
          <span className="spacer" />
          {item && <button className="btn danger" onClick={del}>{confirm ? 'تأكيد الحذف' : 'حذف'}</button>}
        </>
      }
    >
      <label className="field">
        <span>الدور</span>
        <select value={d.kind} onChange={(e) => set('kind', e.target.value as CrewKind)}>
          {KINDS.map((k) => <option key={k} value={k}>{CREW_KIND[k]}</option>)}
        </select>
      </label>
      <div className="grid k2">
        <TextField label={vehicle ? 'السيارة (مثل: تويوتا لاندكروزر)' : 'الاسم الكامل'} value={d.name} onChange={(v) => set('name', v)} />
        <TextField label={vehicle ? 'هاتف السائق المعتاد (اختياري)' : 'الهاتف'} type="tel" dir="ltr" placeholder="+213 …" value={d.phone} onChange={(v) => set('phone', v)} />
        <TextField
          label={vehicle ? 'رقم اللوحة' : d.kind === 'guide' ? 'اللغات ورقم بطاقة المرشد' : 'ملاحظة'}
          value={d.detail}
          onChange={(v) => set('detail', v)}
        />
        {vehicle && <NumberField label="عدد المقاعد للركاب" value={d.seats || null} min={1} max={60} onChange={(v) => set('seats', v ?? 0)} />}
      </div>
      <Check label="متاح للعمل (أزل العلامة لمن توقف عن العمل مع الوكالة)" checked={d.active} onChange={(v) => set('active', v)} />
    </Drawer>
  );
}
