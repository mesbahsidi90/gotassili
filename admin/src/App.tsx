import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState, type ReactNode } from 'react';

import { auth, db, google } from './firebase';
import { findManagedAgency, type AgencyDoc, type WithId } from './model';
import { AdminsPage } from './pages/Admins';
import { AgenciesPage } from './pages/Agencies';
import { AgencyStatsPage } from './pages/AgencyStats';
import { MyAgencyPage } from './pages/MyAgency';
import { RequestsPage } from './pages/Requests';
import { HotelsPage } from './pages/Hotels';
import { NewsPage } from './pages/News';
import { OffersPage } from './pages/Offers';
import { OverviewPage } from './pages/Overview';
import { SitesPage } from './pages/Sites';
import { EssentialsPage } from './pages/Essentials';
import { StoriesPage } from './pages/Stories';
import logo from '../../store/logo/logo-on-dark.svg';
import { errorText, Toaster } from './ui';

type PageProps = { me: string; agency?: WithId<AgencyDoc> };
type PageDef = { id: string; label: string; icon: string; Page: (p: PageProps) => ReactNode };

const ADMIN_PAGES: PageDef[] = [
  { id: 'overview', label: 'نظرة عامة', icon: '◔', Page: OverviewPage },
  { id: 'sites', label: 'المواقع والجولات', icon: '◎', Page: SitesPage },
  { id: 'agencies', label: 'الوكالات السياحية', icon: '⌂', Page: AgenciesPage },
  { id: 'offers', label: 'باقات الرحلات', icon: '✦', Page: OffersPage },
  { id: 'requests', label: 'طلبات الحجز', icon: '✆', Page: RequestsPage },
  { id: 'astats', label: 'إحصاءات الوكالات', icon: '▤', Page: AgencyStatsPage },
  { id: 'stories', label: 'القصص', icon: '◉', Page: StoriesPage },
  { id: 'essentials', label: 'الأساسيات', icon: '❖', Page: EssentialsPage },
  { id: 'news', label: 'الأخبار والمواعيد', icon: '✉', Page: NewsPage },
  { id: 'hotels', label: 'الإقامة والفنادق', icon: '⌂', Page: HotelsPage },
  { id: 'admins', label: 'المشرفون', icon: '☺', Page: AdminsPage },
];

/** What an agency's own staff see: their agency only. */
const AGENCY_PAGES: PageDef[] = [
  { id: 'requests', label: 'طلبات الحجز', icon: '✆', Page: RequestsPage },
  { id: 'offers', label: 'رحلاتي', icon: '✦', Page: OffersPage },
  { id: 'astats', label: 'الإحصاءات', icon: '▤', Page: AgencyStatsPage },
  { id: 'mine', label: 'معلومات الوكالة', icon: '⌂', Page: MyAgencyPage },
];

const hash = () => location.hash.slice(1);

type Gate =
  | { state: 'loading' }
  | { state: 'out'; error?: string }
  | { state: 'denied'; user: User }
  | { state: 'in'; user: User; agency?: WithId<AgencyDoc> };

export function App() {
  const [gate, setGate] = useState<Gate>({ state: 'loading' });
  const [page, setPage] = useState(hash);

  useEffect(() => {
    const onHash = () => setPage(hash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        if (!user) return setGate({ state: 'out' });
        if (!user.email || !user.emailVerified) return setGate({ state: 'denied', user });
        try {
          if ((await getDoc(doc(db, 'admins', user.email))).exists()) return setGate({ state: 'in', user });
        } catch {
          // not an admin: the rules refuse to read admins/ for other e-mails
        }
        try {
          const agency = await findManagedAgency(user.email);
          setGate(agency ? { state: 'in', user, agency } : { state: 'denied', user });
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
          <h1><img className="login-logo" src={logo} alt="روح التاسيلي · GoTassili" /></h1>
          <p>لوحة تحكم المشرفين والوكالات</p>
          {gate.state === 'denied' ? (
            <>
              <p className="notice error">
                الحساب <bdi>{gate.user.email}</bdi> ليس من المشرفين ولا مرتبطًا بوكالة. اطلب من إدارة روح التاسيلي (GoTassili) إضافته.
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

  const pages = gate.agency ? AGENCY_PAGES : ADMIN_PAGES;
  const current = pages.find((p) => p.id === page) ?? pages[0];
  const Current = current.Page;
  return (
    <div className="shell">
      <nav className="side" aria-label="الأقسام">
        <div className="brand"><img className="brand-logo" src={logo} alt="روح التاسيلي · GoTassili" /></div>
        <div className="brand-sub">{gate.agency ? gate.agency.name : 'لوحة التحكم'}</div>
        {pages.map((p) => (
          <a key={p.id} className="nav" href={`#${p.id}`} aria-current={p.id === current.id ? 'page' : undefined}>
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
        <Current key={current.id} me={gate.user.email!} agency={gate.agency} />
      </main>
      <Toaster />
    </div>
  );
}
