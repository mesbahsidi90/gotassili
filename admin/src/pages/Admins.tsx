import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useState } from 'react';

import { db } from '../firebase';
import { useCollection } from '../model';
import { errorText, toast } from '../ui';

type AdminDoc = { note?: string; addedBy?: string };

export function AdminsPage({ me }: { me: string }) {
  const { rows, error } = useCollection<AdminDoc>('admins');
  const [email, setEmail] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const valid = /^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(email.trim());

  const add = async () => {
    const e = email.trim().toLowerCase();
    try {
      await setDoc(doc(db, 'admins', e), { addedBy: me, addedAt: serverTimestamp() });
      setEmail('');
      toast('أُضيف المشرف');
    } catch (err) {
      toast(errorText(err));
    }
  };

  const del = async (id: string) => {
    if (confirm !== id) return setConfirm(id);
    try {
      await deleteDoc(doc(db, 'admins', id));
      toast('أُزيل المشرف');
    } catch (err) {
      toast(errorText(err));
    }
    setConfirm(null);
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="page-head">
        <div>
          <h1>المشرفون</h1>
          <p>من يستطيع الدخول إلى لوحة التحكم. الدخول بحساب Google بالبريد نفسه.</p>
        </div>
      </div>
      {error && <p className="notice error">{errorText(error)}</p>}
      <section className="card row">
        <input type="email" dir="ltr" placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ maxWidth: 320 }} aria-label="بريد المشرف الجديد" />
        <button className="btn primary" disabled={!valid} onClick={add}>إضافة مشرف</button>
      </section>
      <section className="card">
        <table className="list">
          <thead><tr><th>البريد</th><th>أضافه</th><th /></tr></thead>
          <tbody>
            {rows?.map((a) => (
              <tr key={a.id}>
                <td dir="ltr" style={{ textAlign: 'right' }}>{a.id}{a.id === me && <span className="pill accent" style={{ marginInlineStart: 8 }}>أنت</span>}</td>
                <td className="small muted" dir="ltr" style={{ textAlign: 'right' }}>{a.addedBy ?? a.note ?? '—'}</td>
                <td style={{ textAlign: 'left' }}>
                  {a.id !== me && <button className="btn danger" onClick={() => del(a.id)}>{confirm === a.id ? 'تأكيد الإزالة' : 'إزالة'}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
