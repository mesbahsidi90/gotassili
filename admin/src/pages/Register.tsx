import { signOut, type User } from 'firebase/auth';
import { collection, doc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { useState } from 'react';

import { auth, db } from '../firebase';
import { useCollection, useDoc, type AgencyApplicationDoc, type WithId } from '../model';
import { Check, Drawer, errorText, TextField, toast } from '../ui';

type Form = Pick<AgencyApplicationDoc, 'name' | 'city' | 'phone' | 'whatsapp' | 'email' | 'website' | 'license' | 'description' | 'message'>;

const blank = (email: string): Form => ({
  name: '',
  city: 'جانت',
  phone: '',
  whatsapp: '',
  email,
  website: '',
  license: '',
  description: '',
  message: '',
});

const problemOf = (f: Form) =>
  !f.name.trim()
    ? 'اسم الوكالة مطلوب'
    : !f.phone.trim() && !f.whatsapp.trim()
      ? 'أدخل هاتفًا أو رقم واتساب'
      : !f.license.trim()
        ? 'رقم الاعتماد مطلوب'
        : null;

/**
 * Shown to a Google account that is neither an admin nor an agency's staff:
 * the agency fills its sign-up request, then follows its review here.
 */
export function RegisterAgency({ user }: { user: User }) {
  const email = user.email!;
  const app = useDoc<AgencyApplicationDoc>('agencyApplications', email);
  const [editing, setEditing] = useState(false);

  const signOutBtn = (
    <button className="btn ghost" onClick={() => signOut(auth)}>تسجيل الدخول بحساب آخر</button>
  );

  if (app === undefined) return <p>جارٍ التحميل…</p>;

  if (app === null || editing) {
    return (
      <ApplicationForm
        email={email}
        existing={app}
        onDone={() => setEditing(false)}
        onCancel={app ? () => setEditing(false) : undefined}
        footer={signOutBtn}
      />
    );
  }

  return (
    <div className="card register stack">
      {app.status === 'pending' && (
        <>
          <h2>طلبك قيد المراجعة</h2>
          <p>
            وصلنا طلب تسجيل «{app.name}». تراجعه إدارة GoTassili وتتحقق من رقم الاعتماد، ثم تُفتح لوحة وكالتك على هذا الحساب
            (<bdi>{email}</bdi>). يمكنك تعديل الطلب إلى أن يُقبل.
          </p>
        </>
      )}
      {app.status === 'rejected' && (
        <>
          <h2>لم يُقبل الطلب بعد</h2>
          {app.note && <p className="notice error">{app.note}</p>}
          <p>صحّح ما يلزم وأعد إرسال الطلب.</p>
        </>
      )}
      {app.status === 'approved' && (
        <>
          <h2>قُبلت وكالتك ✓</h2>
          <p>أصبحت لوحة «{app.name}» جاهزة: أضف رحلاتك ومواعيدك، واستقبل طلبات الحجز من التطبيق.</p>
          <button className="btn primary" onClick={() => location.reload()}>ادخل إلى لوحة وكالتك</button>
        </>
      )}
      <div className="row">
        {app.status !== 'approved' && (
          <button className="btn primary" onClick={() => setEditing(true)}>
            {app.status === 'rejected' ? 'تعديل وإعادة الإرسال' : 'تعديل الطلب'}
          </button>
        )}
        <span className="spacer" />
        {signOutBtn}
      </div>
    </div>
  );
}

function ApplicationForm(props: {
  email: string;
  existing: AgencyApplicationDoc | null;
  onDone: () => void;
  onCancel?: () => void;
  footer: React.ReactNode;
}) {
  const [f, setF] = useState<Form>(() => {
    if (!props.existing) return blank(props.email);
    const { name, city, phone, whatsapp, email, website, license, description, message } = props.existing;
    return { name, city, phone, whatsapp, email, website, license, description, message };
  });
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const problem = problemOf(f);

  const submit = async () => {
    setBusy(true);
    const clean = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])) as Form;
    try {
      const ref = doc(db, 'agencyApplications', props.email);
      if (props.existing) {
        await setDoc(ref, { ...clean, status: 'pending', updatedAt: serverTimestamp() }, { merge: true });
      } else {
        const data: AgencyApplicationDoc = { ...clean, applicant: props.email, status: 'pending', note: '', agencyId: '' };
        await setDoc(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      props.onDone();
    } catch (e) {
      toast(errorText(e));
      setBusy(false);
    }
  };

  return (
    <div className="card register stack">
      <div>
        <h2>تسجيل وكالة سياحية</h2>
        <p className="muted small">
          سجّل وكالتك في GoTassili لتظهر رحلاتها في التطبيق ويصلك زوار تاسيلي ناجر. بعد مراجعة الطلب تُفتح لوحة وكالتك على حساب Google
          هذا: <bdi>{props.email}</bdi>
        </p>
      </div>
      <div className="grid k2">
        <TextField label="اسم الوكالة" value={f.name} onChange={(v) => set('name', v)} required />
        <TextField label="المدينة" value={f.city} onChange={(v) => set('city', v)} />
        <TextField label="رقم الاعتماد (وزارة السياحة)" dir="ltr" value={f.license} onChange={(v) => set('license', v)} required />
        <TextField label="الهاتف" type="tel" dir="ltr" placeholder="+213 …" value={f.phone} onChange={(v) => set('phone', v)} />
        <TextField label="واتساب" type="tel" dir="ltr" placeholder="+213 …" value={f.whatsapp} onChange={(v) => set('whatsapp', v)} />
        <TextField label="بريد الوكالة" type="email" dir="ltr" value={f.email} onChange={(v) => set('email', v)} />
        <TextField label="الموقع الإلكتروني أو صفحة فيسبوك" type="url" dir="ltr" placeholder="https://" value={f.website} onChange={(v) => set('website', v)} />
      </div>
      <label className="field">
        <span>نبذة عن الوكالة (تظهر للزوار)</span>
        <textarea rows={3} maxLength={1500} value={f.description} onChange={(e) => set('description', e.target.value)} />
      </label>
      <label className="field">
        <span>رسالة إلى الإدارة (اختيارية)</span>
        <textarea rows={2} maxLength={1000} value={f.message} onChange={(e) => set('message', e.target.value)} />
      </label>
      <div className="row">
        <button className="btn primary" disabled={busy || !!problem} onClick={submit}>
          {props.existing ? 'إعادة إرسال الطلب' : 'إرسال الطلب'}
        </button>
        {props.onCancel && <button className="btn" onClick={props.onCancel}>إلغاء</button>}
        {problem && <span className="small" style={{ color: 'var(--bad)' }}>{problem}</span>}
        <span className="spacer" />
        {props.footer}
      </div>
    </div>
  );
}

const STATUS_LABEL = { pending: 'بانتظار المراجعة', approved: 'قُبلت', rejected: 'مرفوضة' } as const;

/** Admins: the agencies' sign-up requests, at the top of the agencies page. */
export function ApplicationsSection() {
  const { rows } = useCollection<AgencyApplicationDoc>('agencyApplications');
  const [open, setOpen] = useState<WithId<AgencyApplicationDoc> | null>(null);
  const [showAll, setShowAll] = useState(false);
  const pending = (rows ?? []).filter((a) => a.status === 'pending');
  const list = showAll ? rows ?? [] : pending;
  if (!rows || (rows.length === 0)) return null;
  return (
    <section className="card stack" style={{ gap: 10 }}>
      <div className="row">
        <h2 style={{ margin: 0 }}>طلبات التسجيل {pending.length > 0 && <span className="pill accent">{pending.length} جديد</span>}</h2>
        <span className="spacer" />
        <Check label="عرض الطلبات السابقة" checked={showAll} onChange={setShowAll} />
      </div>
      {list.length === 0 && <p className="muted small">لا توجد طلبات تنتظر المراجعة.</p>}
      {list.map((a) => (
        <div key={a.id} className="row clickable" style={{ borderTop: '1px solid var(--line)', paddingTop: 8 }} onClick={() => setOpen(a)}>
          <strong>{a.name}</strong>
          <span className="small muted">{a.city}</span>
          <span className="small muted" dir="ltr">{a.applicant}</span>
          <span className="spacer" />
          <span className={`pill ${a.status === 'approved' ? 'good' : a.status === 'rejected' ? 'bad' : 'accent'}`}>{STATUS_LABEL[a.status]}</span>
          <button className="btn">مراجعة</button>
        </div>
      ))}
      {open && <ReviewApplication app={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function ReviewApplication({ app, onClose }: { app: WithId<AgencyApplicationDoc>; onClose: () => void }) {
  const [verified, setVerified] = useState(false);
  const [note, setNote] = useState(app.note);
  const [busy, setBusy] = useState(false);
  const decided = app.status === 'approved';

  const approve = async () => {
    setBusy(true);
    try {
      const batch = writeBatch(db);
      const agency = doc(collection(db, 'agencies'));
      batch.set(agency, {
        name: app.name,
        city: app.city,
        phone: app.phone,
        whatsapp: app.whatsapp,
        email: app.email,
        website: app.website,
        license: app.license,
        description: { ar: app.description, fr: '', en: '' },
        verified,
        active: true,
        managers: [app.applicant],
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'agencyApplications', app.id), { status: 'approved', agencyId: agency.id, note: '', updatedAt: serverTimestamp() }, { merge: true });
      await batch.commit();
      toast(`أُنشئت وكالة «${app.name}»`);
      onClose();
    } catch (e) {
      toast(errorText(e));
      setBusy(false);
    }
  };

  const reject = async () => {
    setBusy(true);
    try {
      await setDoc(doc(db, 'agencyApplications', app.id), { status: 'rejected', note: note.trim(), updatedAt: serverTimestamp() }, { merge: true });
      toast('رُفض الطلب، ويرى صاحبه السبب عند دخوله');
      onClose();
    } catch (e) {
      toast(errorText(e));
      setBusy(false);
    }
  };

  const row = (label: string, value: string, ltr = false) =>
    value ? <p style={{ margin: 0 }}><span className="muted">{label}: </span><bdi dir={ltr ? 'ltr' : undefined}>{value}</bdi></p> : null;

  return (
    <Drawer
      title={`طلب تسجيل: ${app.name}`}
      onClose={onClose}
      footer={
        decided ? (
          <button className="btn" onClick={onClose}>إغلاق</button>
        ) : (
          <>
            <button className="btn primary" disabled={busy} onClick={approve}>قبول وإنشاء الوكالة</button>
            <button className="btn danger" disabled={busy || !note.trim()} onClick={reject} title={!note.trim() ? 'اكتب سبب الرفض' : undefined}>رفض</button>
            <span className="spacer" />
            <button className="btn" onClick={onClose}>إغلاق</button>
          </>
        )
      }
    >
      <div className="stack" style={{ gap: 6 }}>
        {row('حساب Google', app.applicant, true)}
        {row('المدينة', app.city)}
        {row('رقم الاعتماد', app.license, true)}
        {row('الهاتف', app.phone, true)}
        {row('واتساب', app.whatsapp, true)}
        {row('البريد', app.email, true)}
        {row('الموقع', app.website, true)}
        {app.description && <p style={{ whiteSpace: 'pre-wrap' }}><span className="muted">النبذة: </span>{app.description}</p>}
        {app.message && <p className="notice" style={{ whiteSpace: 'pre-wrap' }}>{app.message}</p>}
      </div>
      {decided ? (
        <p className="notice">قُبل الطلب وأُنشئت الوكالة. تجدها في القائمة أدناه.</p>
      ) : (
        <>
          <p className="small muted">
            تحقّق من رقم الاعتماد قبل القبول. عند القبول تُنشأ الوكالة نشطةً ويصبح هذا الحساب مديرها. ما لم تكن «موثّقة» تبقى رحلاتها مخفية
            حتى تُظهرها أنت.
          </p>
          <Check label="موثّقة (تحقّقنا من اعتمادها): تُنشر رحلاتها مباشرة" checked={verified} onChange={setVerified} />
          <label className="field">
            <span>سبب الرفض (يراه صاحب الطلب)</span>
            <textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </>
      )}
    </Drawer>
  );
}
