import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Quests from './pages/Quests.jsx';
import Stats from './pages/Stats.jsx';
import BossQuests from './pages/BossQuests.jsx';
import Profile from './pages/Profile.jsx';
import Settings from './pages/Settings.jsx';
import AdminPanel from './pages/AdminPanel.jsx';
import Progress from './pages/Progress.jsx';

export default function App({ state, actions, syncStatus, userEmail, isAdmin }) {
  return (
    <Layout state={state} syncStatus={syncStatus} userEmail={userEmail} isAdmin={isAdmin} onSignOut={actions.signOut}>
      <Routes>
        <Route path="/" element={<Dashboard state={state} actions={actions} isAdmin={isAdmin} />} />
        <Route path="/quests" element={<Quests state={state} actions={actions} isAdmin={isAdmin} />} />
        <Route path="/stats" element={<Stats state={state} />} />
        <Route path="/progress" element={<Progress state={state} />} />
        <Route path="/boss" element={<BossQuests state={state} actions={actions} isAdmin={isAdmin} />} />
        <Route path="/profile" element={<Profile state={state} actions={actions} userEmail={userEmail} />} />
        <Route path="/settings" element={<Settings state={state} actions={actions} syncStatus={syncStatus} userEmail={userEmail} />} />
        {isAdmin && <Route path="/admin" element={<AdminPanel />} />}
      </Routes>
    </Layout>
  );
}
