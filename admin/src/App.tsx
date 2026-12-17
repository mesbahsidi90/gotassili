import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { auth, db, google } from './firebase';
import { AdminsPage } from './pages/Admins';
import { AgenciesPage } from './pages/Agencies';
import { HotelsPage } from './pages/Hotels';
import { NewsPage } from './pages/News';
import { OffersPage } from './pages/Offers';
import { OverviewPage } from './pages/Overview';
import { SitesPage } from './pages/Sites';
import { errorText, Toaster } from './ui';

const PAGES = [
  { id: 'overview', label: 'نظرة عامة', icon: '◔', Page: OverviewPage },
  { id: 'sites', label: 'المواقع والجولات', icon: '◎', Page: SitesPage },
  { id: 'agencies', label: 'الوكالات السياحية', icon: '⌂', Page: AgenciesPage },
  { id: 'offers', label: 'باقات الرحلات', icon: '✦', Page: OffersPage },
  { id: 'news', label: 'الأخبار والمواعيد', icon: '✉', Page: NewsPage },
  { id: 'hotels', label: 'الإقامة والفنادق', icon: '⌂', Page: HotelsPage },
  { id: 'admins', label: 'المشرفون', icon: '☺', Page: AdminsPage },
] as const;
type PageId = (typeof PAGES)[number]['id'];

const fromHash = (): PageId => {
  const h = location.hash.slice(1);
  return (PAGES.find((p) => p.id === h)?.id ?? 'overview') as PageId;
};

type Gate = { state: 'loading' } | { state: 'out'; error?: string } | { state: 'denied'; user: User } | { state: 'in'; user: User };

export function App() {
  const [gate, setGate] = useState<Gate>({ state: 'loading' });
  const [page, setPage] = useState<PageId>(fromHash);

  useEffect(() => {
    const onHash = () => setPage(fromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) return setGate({ state: 'out' });
        try {
          const ok = user.email && user.emailVerified && (await getDoc(doc(db, 'admins', user.email))).exists();
          setGate(ok ? { state: 'in', user } : { state: 'denied', user });
        } catch {
          setGate({ state: 'denied', user });
        }
      }),
    [],
  );

  if (gate.state === 'loading') return <div className="login"><p>جارٍ التحميل…</p></div>;

  if (gate.state !== 'in') {
    return (
      <div className="login">
        <div className="box">
          <h1>روح التاسيلي</h1>
          <p>لوحة تحكم المشرفين</p>
          {gate.state === 'denied' ? (
            <>
              <p className="notice error">
                الحساب <bdi>{gate.user.email}</bdi> ليس من المشرفين. اطلب من أحد المشرفين إضافته.
              </p>
              <button className="btn" onClick={() => signOut(auth)}>تسجيل الدخول بحساب آخر</button>
            </>
          ) : (
            <>
              <button
                className="btn primary"
                onClick={() => signInWithPopup(auth, google).catch((e) => setGate({ state: 'out', error: errorText(e) }))}
              >
                الدخول بحساب Google
              </button>
              {gate.error && <p className="notice error">{gate.error}</p>}
            </>
          )}
        </div>
      </div>
    );
  }

  const Current = PAGES.find((p) => p.id === page)!.Page;
  return (
    <div className="shell">
      <nav className="side" aria-label="الأقسام">
        <div className="brand">روح التاسيلي</div>
        <div className="brand-sub">لوحة التحكم</div>
        {PAGES.map((p) => (
          <a key={p.id} className="nav" href={`#${p.id}`} aria-current={p.id === page ? 'page' : undefined}>
            <span aria-hidden>{p.icon}</span>
            {p.label}
          </a>
        ))}
        <div className="side-foot">
          <bdi>{gate.user.email}</bdi>
          <br />
          <button className="btn ghost" style={{ color: 'inherit', padding: '6px 0' }} onClick={() => signOut(auth)}>
            تسجيل الخروج
          </button>
        </div>
      </nav>
      <main className="main">
        <Current me={gate.user.email!} />
      </main>
      <Toaster />
    </div>
  );
}
