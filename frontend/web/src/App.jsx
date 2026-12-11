import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Briefcase,
  Megaphone,
  UserCheck,
  Users,
  MessageSquare,
  Wallet,
  UserCircle,
  LogOut,
  GraduationCap,
  Menu,
  Loader2,
} from 'lucide-react';
import { subscribeServerWakeup } from './api/client.js';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import AnnouncementsPage from './pages/AnnouncementsPage.jsx';
import MentorshipPage from './pages/MentorshipPage.jsx';
import DirectoryPage from './pages/DirectoryPage.jsx';
import CommunitiesPage from './pages/CommunitiesPage.jsx';
import FundsPage from './pages/FundsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'jobs', label: 'Jobs & Referrals', icon: Briefcase },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'mentorship', label: 'Mentorship', icon: UserCheck },
  { id: 'directory', label: 'Alumni Directory', icon: Users },
  { id: 'communities', label: 'Communities', icon: MessageSquare },
  { id: 'funds', label: 'Fund Campaigns', icon: Wallet },
  { id: 'profile', label: 'My Profile', icon: UserCircle },
];

function ServerWakeupBanner({ visible }) {
  const [elapsed, setElapsed] = useState(3);

  useEffect(() => {
    if (!visible) {
      setElapsed(3);
      return;
    }
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [visible]);

  if (!visible) return null;
  const pct = Math.min(95, Math.round((elapsed / 50) * 100));

  return (
    <div className="wakeup-banner" role="status" aria-live="polite">
      <div className="wakeup-banner-row">
        <Loader2 size={18} className="spin" />
        <span>
          <strong>Connecting to server...</strong> Waking up backend ({elapsed}s / ~50s est.). Please stay on!
        </span>
      </div>
      <div className="progress-track" style={{ height: 5, marginTop: 8 }}>
        <div className="progress-fill" style={{ width: `${pct}%`, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('alumni_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [serverWaking, setServerWaking] = useState(false);

  useEffect(() => subscribeServerWakeup(setServerWaking), []);

  const notify = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleLogin = (u) => {
    localStorage.setItem('alumni_user', JSON.stringify(u));
    setUser(u);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('alumni_user');
    setUser(null);
  };

  const handleUpdateUser = (u) => {
    localStorage.setItem('alumni_user', JSON.stringify(u));
    setUser(u);
  };

  if (!user) {
    return (
      <>
        <ServerWakeupBanner visible={serverWaking} />
        <AuthPage onLogin={handleLogin} notify={notify} />
        {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
      </>
    );
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === page) || NAV_ITEMS[0];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo"><GraduationCap size={20} /></div>
          <div>
            <div className="sidebar-title">Alumni Portal</div>
            <div className="sidebar-role">{user.usertype}</div>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${page === id ? 'active' : ''}`}
              onClick={() => {
                setPage(id);
                setSidebarOpen(false);
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-chip-name">{user.name}</div>
            <div className="user-chip-sub">{user.email}</div>
          </div>
          <button className="nav-item" style={{ width: '100%', color: '#f87171' }} onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => setSidebarOpen((o) => !o)}>
              <Menu size={20} />
            </button>
            <h2 className="page-title">{currentNav.label}</h2>
          </div>
          <span className="badge badge-primary">{user.roll_no ? `Roll: ${user.roll_no}` : user.usertype}</span>
        </header>

        <ServerWakeupBanner visible={serverWaking} />

        <main className="content">
          {page === 'dashboard' && <DashboardPage user={user} onNavigate={setPage} />}
          {page === 'events' && <EventsPage user={user} notify={notify} />}
          {page === 'jobs' && <JobsPage user={user} notify={notify} />}
          {page === 'announcements' && <AnnouncementsPage user={user} notify={notify} />}
          {page === 'mentorship' && <MentorshipPage user={user} notify={notify} />}
          {page === 'directory' && <DirectoryPage user={user} />}
          {page === 'communities' && <CommunitiesPage user={user} notify={notify} />}
          {page === 'funds' && <FundsPage user={user} notify={notify} />}
          {page === 'profile' && <ProfilePage user={user} onUpdateUser={handleUpdateUser} notify={notify} />}
        </main>
      </div>

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}
