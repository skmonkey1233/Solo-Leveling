import { NavLink } from 'react-router-dom';
import InstallPrompt from './InstallPrompt.jsx';
import NetworkStatus from './NetworkStatus.jsx';
import { BarChart3, Cloud, Crown, Home, LineChart, ListChecks, LogOut, Settings, Shield, User, ShieldCheck } from 'lucide-react';
import { getRank } from '../lib/gameSystem.js';

const baseLinks = [
  { to: '/', label: 'Dashboard', icon: Home },
  { to: '/quests', label: 'Quests', icon: ListChecks },
  { to: '/stats', label: 'Stats', icon: BarChart3 },
  { to: '/progress', label: 'Progress', icon: LineChart },
  { to: '/boss', label: 'Boss', icon: Crown },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout({ state, children, syncStatus, userEmail, isAdmin, onSignOut }) {
  const links = isAdmin ? [...baseLinks, { to: '/admin', label: 'Admin', icon: ShieldCheck }] : baseLinks;
  const rank = getRank(state.player.level, state.player.streak);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Shield size={24} /></div>
          <div>
            <h1>ShadowQuest</h1>
            <p>Arise. Level up daily.</p>
          </div>
        </div>

        <NetworkStatus />

        <nav className="nav-links">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-card">
          <span className="eyebrow">Current Rank</span>
          <strong>{rank}</strong>
          <p>Level {state.player.level} · {state.player.streak} day streak</p>
        </div>

        <InstallPrompt compact />

        <div className="sidebar-card sync-card">
          <span className="eyebrow"><Cloud size={13} /> Cloud Sync</span>
          <strong>{isAdmin ? 'Admin · ' : ''}{syncStatus || 'Local only'}</strong>
          {userEmail && <p>{userEmail}</p>}
          {onSignOut && <button className="ghost-btn small" onClick={onSignOut}><LogOut size={14} /> Sign out</button>}
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
