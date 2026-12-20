import { useState } from 'react';

import { imageToDataUrl, patch, save, useDoc, type AgencyDoc, type AgencyMediaDoc, type WithId } from '../model';
import { errorText, toast } from '../ui';

const MAX_LOGO = 60_000;
const MAX_COVER = 260_000;

/** The agency's own staff accounts, and its logo and cover photo shown in the app. */
export function TeamPage({ me, agency }: { me: string; agency?: WithId<AgencyDoc> }) {
  const live = useDoc<AgencyDoc>('agencies', agency?.id);
  const media = useDoc<AgencyMediaDoc>('agencyMedia', agency?.id);
  const [email, setEmail] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!agency) return null;

  const managers = live?.managers ?? agency.managers ?? [];
  const valid = /^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(email.trim());

  const setManagers = async (list: string[], done: string) => {
    try {
      await patch('agencies', agency.id, { managers: list });
      toast(done);
    } catch (e) {
      toast(errorText(e));
    }
  };
  const add = async () => {
    const e = email.trim().toLowerCase();
    if (managers.includes(e)) return toast('هذا الحساب موجود في الفريق');
    await setManagers([...managers, e], 'أُضيف إلى الفريق. يدخل إلى هذه اللوحة بحساب Google نفسه.');
    setEmail('');
  };
  const del = async (e: string) => {
    if (confirm !== e) return setConfirm(e);
    setConfirm(null);
    await setManagers(managers.filter((x) => x !== e), 'أُزيل من الفريق');
  };

  const upload = async (kind: 'logo' | 'cover', file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      let url = await imageToDataUrl(file, kind === 'logo' ? 320 : 1280, 0.82);
      if (url.length > (kind === 'logo' ? MAX_LOGO : MAX_COVER)) url = await imageToDataUrl(file, kind === 'logo' ? 240 : 1000, 0.7);
      if (url.length > (kind === 'logo' ? MAX_LOGO : MAX_COVER)) throw new Error('الصورة كبيرة جدًا حتى بعد تصغيرها. جرّب صورة أبسط.');
      await save('agencyMedia', agency.id, { agencyId: agency.id, logo: media?.logo ?? '', cover: media?.cover ?? '', public: true, [kind]: url });
      toast(kind === 'logo' ? 'حُفظ الشعار' : 'حُفظت صورة الغلاف');
    } catch (e) {
      toast(errorText(e));
    }
    setBusy(false);
  };
  const clear = (kind: 'logo' | 'cover') =>
    save('agencyMedia', agency.id, { agencyId: agency.id, logo: media?.logo ?? '', cover: media?.cover ?? '', public: true, [kind]: '' }).catch((e) => toast(errorText(e)));

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>الفريق والشعار</h1>
          <p>من يدخل إلى لوحة وكالتك، وشعار الوكالة وصورة غلافها كما تظهر للزوار في التطبيق والموقع.</p>
        </div>
      </div>

      <section className="card stack">
        <h2>حسابات الفريق</h2>
        <p className="small muted" style={{ margin: 0 }}>
          كل حساب Google هنا يرى ما تراه: الطلبات والحجوزات وبيانات المسافرين، ويستطيع تعديل الرحلات. أضف موظفيك الموثوقين فقط.
        </p>
        <div className="row">
          <input type="email" dir="ltr" placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ maxWidth: 320 }} aria-label="بريد الموظف" />
          <button className="btn primary" disabled={!valid || managers.length >= 10} onClick={add}>إضافة إلى الفريق</button>
        </div>
        <table className="list">
          <tbody>
            {managers.map((m) => (
              <tr key={m}>
                <td dir="ltr" style={{ textAlign: 'right' }}>{m}{m === me && <span className="pill accent" style={{ marginInlineStart: 8 }}>أنت</span>}</td>
                <td style={{ textAlign: 'left' }}>
                  {m !== me && <button className="btn danger" onClick={() => del(m)}>{confirm === m ? 'تأكيد الإزالة' : 'إزالة'}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card stack">
        <h2>الشعار وصورة الغلاف</h2>
        <p className="small muted" style={{ margin: 0 }}>تُصغَّر الصورة تلقائيًا قبل الحفظ. الشعار مربّع على خلفية فاتحة يبدو أفضل؛ الغلاف صورة أفقية من رحلاتكم.</p>
        <div className="grid k2">
          <div className="stack" style={{ gap: 8 }}>
            <strong>الشعار</strong>
            <div style={{ width: 120, height: 120, borderRadius: 60, overflow: 'hidden', background: '#f1ebe4', display: 'grid', placeItems: 'center', border: '1px solid var(--line)' }}>
              {media?.logo ? <img src={media.logo} alt="شعار الوكالة" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span className="small muted">لا شعار</span>}
            </div>
            <div className="row">
              <label className="btn">اختيار صورة<input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => upload('logo', e.target.files?.[0])} /></label>
              {media?.logo && <button className="btn ghost" onClick={() => clear('logo')}>إزالة</button>}
            </div>
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <strong>صورة الغلاف</strong>
            <div style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: 12, overflow: 'hidden', background: '#f1ebe4', display: 'grid', placeItems: 'center', border: '1px solid var(--line)' }}>
              {media?.cover ? <img src={media.cover} alt="غلاف الوكالة" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span className="small muted">لا صورة</span>}
            </div>
            <div className="row">
              <label className="btn">اختيار صورة<input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => upload('cover', e.target.files?.[0])} /></label>
              {media?.cover && <button className="btn ghost" onClick={() => clear('cover')}>إزالة</button>}
            </div>
          </div>
        </div>
        {busy && <p className="small muted">جارٍ الحفظ…</p>}
      </section>
    </div>
  );
}
