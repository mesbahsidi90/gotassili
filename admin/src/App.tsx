import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState, type ReactNode } from 'react';

import { auth, db, google } from './firebase';
import { findManagedAgency, useCollection, type AgencyDoc, type WithId } from './model';
import { AdminsPage } from './pages/Admins';
import { AgenciesPage } from './pages/Agencies';
import { AgencyHomePage } from './pages/AgencyHome';
import { AgencyStatsPage } from './pages/AgencyStats';
import { BookingsPage } from './pages/Bookings';
import { CalendarPage } from './pages/Calendar';
import { FollowUpPage } from './pages/FollowUp';
import { QuotesPage } from './pages/Quotes';
import { RegisterAgency } from './pages/Register';
import { CrewPage } from './pages/Crew';
import { DeparturesPage } from './pages/Departures';
import { TeamPage } from './pages/Team';
import { MyAgencyPage } from './pages/MyAgency';
import { RequestsPage } from './pages/Requests';
import { HotelsPage } from './pages/Hotels';
import { NewsPage } from './pages/News';
import { OffersPage } from './pages/Offers';
import { OverviewPage } from './pages/Overview';
import { SitesPage } from './pages/Sites';
import { EssentialsPage } from './pages/Essentials';
import { StoriesPage } from './pages/Stories';
import logo from '../../assets/brand/go-tassili-on-dark.svg';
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
  { id: 'home', label: 'اليوم', icon: '◔', Page: AgencyHomePage },
  { id: 'followup', label: 'المتابعة', icon: '✉', Page: FollowUpPage },
  { id: 'requests', label: 'طلبات الحجز', icon: '✆', Page: RequestsPage },
  { id: 'quotes', label: 'عروض الأسعار', icon: '✎', Page: QuotesPage },
  { id: 'bookings', label: 'الحجوزات', icon: '✓', Page: BookingsPage },
  { id: 'departures', label: 'مواعيد الانطلاق', icon: '◷', Page: DeparturesPage },
  { id: 'calendar', label: 'التقويم', icon: '▦', Page: CalendarPage },
  { id: 'offers', label: 'رحلاتي', icon: '✦', Page: OffersPage },
  { id: 'crew', label: 'الطاقم والسيارات', icon: '☸', Page: CrewPage },
  { id: 'astats', label: 'الإحصاءات', icon: '▤', Page: AgencyStatsPage },
  { id: 'mine', label: 'معلومات الوكالة', icon: '⌂', Page: MyAgencyPage },
  { id: 'team', label: 'الفريق والشعار', icon: '☺', Page: TeamPage },
];

/** "#bookings:abc" → page "bookings" (what follows the colon is read by the page itself). */
const hash = () => location.hash.slice(1).split(':')[0];
const AS_KEY = 'gotassili-admin-as';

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

  useEffect(() => {
    // each sign-in change starts a new check; a slower, older check never overwrites a newer one
    let seq = 0;
    return onAuthStateChanged(auth, async (user) => {
      const mine = ++seq;
      const set = (g: Gate) => mine === seq && setGate(g);
      if (!user) return set({ state: 'out' });
      if (!user.email || !user.emailVerified) return set({ state: 'denied', user });
      try {
        if ((await getDoc(doc(db, 'admins', user.email))).exists()) return set({ state: 'in', user });
      } catch {
        // not an admin: the rules refuse to read admins/ for other e-mails
      }
      try {
        const agency = await findManagedAgency(user.email);
        set(agency ? { state: 'in', user, agency } : { state: 'denied', user });
      } catch {
        set({ state: 'denied', user });
      }
    });
  }, []);

  if (gate.state === 'loading') return <div className="login"><p>جارٍ التحميل…</p></div>;

  if (gate.state === 'denied') {
    // a Google account with no role: an agency signing up (or following its request)
    return (
      <div className="login">
        <div className="box wide">
          <h1><img className="login-logo" src={logo} alt="روح التاسيلي · GoTassili" /></h1>
          <RegisterAgency user={gate.user} />
        </div>
      </div>
    );
  }

  if (gate.state !== 'in') {
    return (
      <div className="login">
        <div className="box">
          <h1><img className="login-logo" src={logo} alt="روح التاسيلي · GoTassili" /></h1>
          {page === 'join' ? (
            <>
              <h2 style={{ color: '#fff', margin: 0 }}>تسجيل وكالة سياحية</h2>
              <p>انشر رحلاتك في تطبيق GoTassili مجانًا واستقبل طلبات الحجز. ادخل بحساب Google الذي ستدير به وكالتك، ثم املأ طلب التسجيل.</p>
            </>
          ) : (
            <p>لوحة تحكم المشرفين والوكالات</p>
          )}
          <button
            className="btn primary"
            onClick={() => signInWithPopup(auth, google).catch((e) => setGate({ state: 'out', error: errorText(e) }))}
          >
            {page === 'join' ? 'المتابعة بحساب Google' : 'الدخول بحساب Google'}
          </button>
          {gate.error && <p className="notice error">{gate.error}</p>}
          {page !== 'join' && <p className="small" style={{ opacity: 0.8 }}>
            وكالة سياحية في تاسيلي ناجر؟ ادخل بحساب Google، ثم املأ طلب تسجيل وكالتك لتظهر رحلاتها في التطبيق.
          </p>}
        </div>
      </div>
    );
  }

  return <Shell user={gate.user} agency={gate.agency} page={page} />;
}

/** The signed-in dashboard. An admin may open any agency's own dashboard, to help it. */
function Shell({ user, agency: own, page }: { user: User; agency?: WithId<AgencyDoc>; page: string }) {
  const admin = !own;
  const agencies = useCollection<AgencyDoc>('agencies', admin ? undefined : null).rows;
  const [asId, setAsId] = useState(() => (admin ? sessionStorage.getItem(AS_KEY) ?? '' : ''));
  const as = admin ? agencies?.find((a) => a.id === asId) : undefined;
  const agency = own ?? as;
  const pickAs = (id: string) => {
    sessionStorage.setItem(AS_KEY, id);
    setAsId(id);
    location.hash = id ? 'home' : '';
  };
  const gate = { user, agency };
  const pages = agency ? AGENCY_PAGES : ADMIN_PAGES;
  const current = pages.find((p) => p.id === page) ?? pages[0];
  const Current = current.Page;
  return (
    <div className="shell">
      <nav className="side" aria-label="الأقسام">
        <div className="brand"><img className="brand-logo" src={logo} alt="روح التاسيلي · GoTassili" /></div>
        <div className="brand-sub">{gate.agency ? gate.agency.name : 'لوحة التحكم'}</div>
        {admin && agencies && agencies.length > 0 && (
          <select className="as-agency" aria-label="لوحة وكالة" value={asId} onChange={(e) => pickAs(e.target.value)}>
            <option value="">لوحة الإدارة</option>
            {agencies.map((a) => <option key={a.id} value={a.id}>لوحة وكالة: {a.name}</option>)}
          </select>
        )}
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
        {as && (
          <p className="notice row" style={{ marginBottom: 16 }}>
            تعرض لوحة وكالة «{as.name}» بصلاحيات المشرف. ما تغيّره هنا يُحفظ لهذه الوكالة.
            <span className="spacer" />
            <button className="btn" onClick={() => pickAs('')}>العودة إلى لوحة الإدارة</button>
          </p>
        )}
        <Current key={`${current.id}-${agency?.id ?? ''}`} me={gate.user.email!} agency={gate.agency} />
      </main>
      <Toaster />
    </div>
  );
}
