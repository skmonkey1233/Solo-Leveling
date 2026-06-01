import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, Mail, RotateCcw, ShieldCheck, Trash2, Users } from 'lucide-react';
import { deleteUserForAdmin, loadAllUsersForAdmin, loadUserStateForAdmin, saveUserStateForAdmin, sendPasswordResetForAdmin } from '../lib/adminApi.js';
import { getRank } from '../lib/gameSystem.js';
import ProgressCharts from '../components/ProgressCharts.jsx';

function ProgressOverview({ state }) {
  if (!state) return null;
  const quests = state.quests || [];
  const bosses = state.bossQuests || [];
  const completedQuests = quests.filter((quest) => quest.completed).length;
  const completedBosses = bosses.filter((boss) => boss.completed).length;
  const pendingProofs = (state.proofSubmissions || []).filter((proof) => proof.status !== 'rejected').length;
  const player = state.player || {};

  return (
    <div className="admin-overview-grid">
      <div className="mini-stat"><span>Level</span><strong>{player.level || 1}</strong></div>
      <div className="mini-stat"><span>XP</span><strong>{player.xp || 0}/500</strong></div>
      <div className="mini-stat"><span>Rank</span><strong>{getRank(player.level || 1, player.streak || 0)}</strong></div>
      <div className="mini-stat"><span>Streak</span><strong>{player.streak || 0}</strong></div>
      <div className="mini-stat"><span>Daily</span><strong>{completedQuests}/{quests.length}</strong></div>
      <div className="mini-stat"><span>Boss</span><strong>{completedBosses}/{bosses.length}</strong></div>
      <div className="mini-stat"><span>Proofs</span><strong>{pendingProofs}</strong></div>
    </div>
  );
}

function getProofSubmissions(state) {
  const modern = (state?.proofSubmissions || [])
    .filter((submission) => submission?.proof?.imageDataUrl && submission.status !== 'rejected')
    .map((submission) => ({ ...submission, source: 'submission' }));

  // Fallback for proofs submitted before this fix. These were stored only on the quest/boss object.
  const legacyQuestProofs = (state?.quests || [])
    .filter((item) => item?.proof?.imageDataUrl)
    .map((item) => ({
      id: item.proof.submissionId || `legacy-quest-${item.id}`,
      type: 'quest',
      itemId: item.id,
      title: item.title,
      xp: item.xp,
      stat: item.stat,
      proof: item.proof,
      status: 'pending',
      submittedAt: item.proof.createdAt || item.proof.submittedAt || state?.date,
      date: item.proof.date || state?.date,
      source: 'legacy',
    }));

  const legacyBossProofs = (state?.bossQuests || [])
    .filter((item) => item?.proof?.imageDataUrl)
    .map((item) => ({
      id: item.proof.submissionId || `legacy-boss-${item.id}`,
      type: 'boss',
      itemId: item.id,
      title: item.title,
      xp: item.xp,
      stat: item.stat,
      proof: item.proof,
      status: 'pending',
      submittedAt: item.proof.createdAt || item.proof.submittedAt || item.completedDate || state?.date,
      date: item.completedDate || state?.date,
      source: 'legacy',
    }));

  const seen = new Set();
  return [...modern, ...legacyQuestProofs, ...legacyBossProofs].filter((item) => {
    const key = item.id || `${item.type}-${item.itemId}-${item.submittedAt}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function ProofReviewList({ submissions, onReject }) {
  const questProofs = submissions.filter((item) => item.type === 'quest');
  const bossProofs = submissions.filter((item) => item.type === 'boss');
  const groups = [
    ['Daily Quest Proofs', questProofs],
    ['Boss Quest Proofs', bossProofs],
  ];

  return (
    <>
      {groups.map(([title, items]) => (
        <section className="content-card" key={title}>
          <div className="section-heading compact-heading">
            <div>
              <p className="eyebrow"><Eye size={14} /> Proof Review</p>
              <h2>{title}</h2>
              <p className="muted">Proofs now stay visible even after the user clicks Finish Day. Reject wrong proof to remove it and make the hunter upload again.</p>
            </div>
            <span className="section-count">{items.length}</span>
          </div>

          {items.length ? (
            <div className="admin-proof-grid">
              {items.map((item) => (
                <article className="proof-review-card" key={item.id}>
                  <img src={item.proof.imageDataUrl} alt={`Proof for ${item.title}`} />
                  <div>
                    <h3>{item.title}</h3>
                    <p className="muted">+{item.xp} XP · {item.stat || 'discipline'} · {item.date || 'No date'}</p>
                    <p className="muted small">Submitted: {item.submittedAt ? new Date(item.submittedAt).toLocaleString() : 'Unknown time'}</p>
                    <p className="muted small">{item.proof.note || 'Photo proof saved for admin review.'}</p>
                    <button className="danger-btn" onClick={() => onReject(item)}><RotateCcw size={15} /> Reject & remove proof</button>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="muted empty-note">No submitted proof yet.</p>}
        </section>
      ))}
    </>
  );
}

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedEmail, setSelectedEmail] = useState('');
  const [userState, setUserState] = useState(null);
  const [message, setMessage] = useState('Loading users...');

  const selectedUser = useMemo(() => users.find((user) => user.user_id === selectedUserId), [users, selectedUserId]);
  const proofSubmissions = useMemo(() => getProofSubmissions(userState), [userState]);

  async function refreshUsers() {
    const data = await loadAllUsersForAdmin();
    setUsers(data);
    setMessage(data.length ? 'Select a hunter to review their progress.' : 'No users found yet.');
  }

  useEffect(() => {
    refreshUsers().catch((error) => setMessage(`Admin load error: ${error.message}`));
  }, []);

  async function openUser(user) {
    setSelectedUserId(user.user_id);
    setSelectedEmail(user.email);
    setMessage('Loading hunter overview...');
    try {
      const result = await loadUserStateForAdmin(user.user_id);
      if (!result?.state) {
        setUserState(null);
        setMessage('This user has no cloud save yet. Ask them to log in once.');
        return;
      }
      setUserState(result.state);
      setMessage(`Loaded ${user.email}`);
    } catch (error) {
      setMessage(`Admin user load error: ${error.message}`);
    }
  }

  async function deleteSelectedUser() {
    if (!selectedUserId) return;
    const confirmed = window.confirm(`Delete user ${selectedEmail || selectedUserId}? This removes their auth account, profile, and ShadowQuest cloud save. This cannot be undone.`);
    if (!confirmed) return;

    try {
      setMessage('Deleting user...');
      await deleteUserForAdmin(selectedUserId);
      setSelectedUserId('');
      setSelectedEmail('');
      setUserState(null);
      await refreshUsers();
      setMessage('User deleted successfully.');
    } catch (error) {
      setMessage(`Delete failed: ${error.message}`);
    }
  }

  async function sendReset() {
    if (!selectedEmail) return;
    try {
      await sendPasswordResetForAdmin(selectedEmail);
      setMessage(`Password reset email sent to ${selectedEmail}`);
    } catch (error) {
      setMessage(`Password reset failed: ${error.message}`);
    }
  }

  async function saveNextState(next, successMessage) {
    setUserState(next);
    try {
      await saveUserStateForAdmin(selectedUserId, next);
      setMessage(successMessage);
    } catch (error) {
      setMessage(`Save failed: ${error.message}`);
    }
  }

  function rejectProof(submission) {
    if (!userState || !submission) return;
    const confirmed = window.confirm(`Reject proof for ${submission.type === 'boss' ? 'boss quest' : 'daily quest'}: ${submission.title}? The proof will be deleted and the quest will become incomplete again if it is still active.`);
    if (!confirmed) return;

    const next = {
      ...userState,
      quests: (userState.quests || []).map((quest) => quest.id === submission.itemId ? { ...quest, completed: false, proof: undefined } : quest),
      bossQuests: (userState.bossQuests || []).map((boss) => boss.id === submission.itemId ? { ...boss, completed: false, proof: undefined, completedDate: undefined, completedWeekKey: undefined } : boss),
      proofSubmissions: (userState.proofSubmissions || []).filter((item) => item.id !== submission.id && item.proof?.submissionId !== submission.id),
      logs: [{ date: new Date().toISOString().slice(0, 10), text: `Admin rejected and removed proof for ${submission.type}: ${submission.title}. Reupload required.` }, ...(userState.logs || [])].slice(0, 25),
    };

    saveNextState(next, `Proof rejected and removed for ${submission.title}.`);
  }

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Admin Review Mode</p>
          <h2>User management + proof review</h2>
          <p className="muted">Admin tools are focused on users: delete accounts, send password reset, view progress, and reject wrong photo proofs.</p>
        </div>
        <ShieldCheck size={44} />
      </section>

      <section className="grid two admin-grid">
        <div className="content-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><Users size={14} /> Users</p>
              <h2>Normal Hunters</h2>
            </div>
          </div>
          <div className="user-list">
            {users.map((user) => (
              <button key={user.user_id} className={user.user_id === selectedUserId ? 'user-row active' : 'user-row'} onClick={() => openUser(user)}>
                <strong>{user.email || 'No email saved'}</strong>
                <span>{user.user_id}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="content-card">
          <p className="eyebrow">Selected Hunter</p>
          <h2>{selectedUser?.email || 'No user selected'}</h2>
          <p className="muted">{message}</p>

          {selectedUserId && (
            <div className="inline-actions admin-user-actions">
              <button className="ghost-btn" onClick={sendReset}><Mail size={16} /> Send password reset</button>
              <button className="danger-btn admin-delete-user" onClick={deleteSelectedUser}><Trash2 size={16} /> Delete User</button>
            </div>
          )}

          {userState && <ProgressOverview state={{ ...userState, proofSubmissions }} />}
        </div>
      </section>

      {userState && (
        <>
          <section className="content-card">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow">Hunter Progress Graphs</p>
                <h2>Day, month, and year overview</h2>
                <p className="muted">These graphs are generated from the user’s Finish Day history.</p>
              </div>
            </div>
            <ProgressCharts state={userState} />
          </section>

          <ProofReviewList submissions={proofSubmissions} onReject={rejectProof} />

          <section className="content-card">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow"><CheckCircle2 size={14} /> Recent Activity</p>
                <h2>Hunter logs</h2>
              </div>
            </div>
            <div className="log-list">
              {(userState.logs || []).slice(0, 10).map((log, index) => (
                <p key={`${log.date}-${index}`}><strong>{log.date}</strong> — {log.text}</p>
              ))}
              {!(userState.logs || []).length && <p className="muted">No logs yet.</p>}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
