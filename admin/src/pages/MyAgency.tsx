import { useState } from 'react';

import { patch, type AgencyDoc, type WithId } from '../model';
import { errorText, LField, TextField, toast } from '../ui';

/** An agency account edits its own public profile. Name, licence and "verified" stay with the admins. */
export function MyAgencyPage({ agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const [d, setD] = useState(() => ({
    city: agency?.city ?? '',
    phone: agency?.phone ?? '',
    whatsapp: agency?.whatsapp ?? '',
    email: agency?.email ?? '',
    website: agency?.website ?? '',
    description: agency?.description ?? { ar: '', fr: '', en: '' },
  }));
  const [saving, setSaving] = useState(false);
  if (!agency) return null;
  const set = <K extends keyof typeof d>(k: K, v: (typeof d)[K]) => setD((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    setSaving(true);
    try {
      await patch('agencies', agency.id, d);
      toast('حُفظت معلومات الوكالة');
    } catch (e) {
      toast(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>{agency.name}</h1>
          <p>هذه المعلومات تظهر للزوار في التطبيق. لتغيير اسم الوكالة أو رقم الاعتماد تواصل مع إدارة روح التاسيلي.</p>
        </div>
      </div>
      <div className="row" style={{ gap: 8 }}>
        {agency.active ? <span className="pill good">ظاهرة في التطبيق</span> : <span className="pill bad">موقوفة</span>}
        {agency.verified ? (
          <span className="pill accent">✓ موثّقة: رحلاتك تُنشر مباشرة</span>
        ) : (
          <span className="pill">غير موثّقة بعد: رحلاتك الجديدة تنتظر موافقة الإدارة</span>
        )}
        {agency.license && <span className="pill">رقم الاعتماد {agency.license}</span>}
      </div>
      <section className="card stack" style={{ gap: 14 }}>
        <div className="grid k2">
          <TextField label="المدينة" value={d.city} onChange={(v) => set('city', v)} />
          <TextField label="الهاتف" type="tel" dir="ltr" placeholder="+213 …" value={d.phone} onChange={(v) => set('phone', v)} />
          <TextField label="واتساب (تصل عليه طلبات الحجز)" type="tel" dir="ltr" placeholder="+213 …" value={d.whatsapp} onChange={(v) => set('whatsapp', v)} />
          <TextField label="البريد الإلكتروني" type="email" dir="ltr" value={d.email} onChange={(v) => set('email', v)} />
          <TextField label="الموقع الإلكتروني" type="url" dir="ltr" placeholder="https://" value={d.website} onChange={(v) => set('website', v)} />
        </div>
        <LField label="نبذة عن الوكالة" value={d.description} onChange={(v) => set('description', v)} multiline />
        <div className="row">
          <button className="btn primary" disabled={saving || (!d.phone.trim() && !d.whatsapp.trim())} onClick={submit}>حفظ</button>
        </div>
      </section>
    </div>
  );
}
