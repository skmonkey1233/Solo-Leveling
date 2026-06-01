import { useMemo, useState } from 'react';
import { CheckCircle2, LockKeyhole, Pencil, ShieldCheck, Sword, Trash2, X } from 'lucide-react';
import PhotoProofButton from '../components/PhotoProofButton.jsx';

const statOptions = ['strength', 'intelligence', 'discipline', 'focus', 'charisma', 'mentalFortitude'];
const resetOptions = [
  { value: 'weekly', label: 'Repeat weekly' },
  { value: 'manual', label: 'One-time/manual reset' },
];

export default function BossQuests({ state, actions, isAdmin }) {
  const emptyBoss = useMemo(() => ({ title: '', xp: 150, stat: 'discipline', resetPeriod: 'weekly' }), []);
  const [newBoss, setNewBoss] = useState(emptyBoss);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(emptyBoss);

  function addBoss(event) {
    event.preventDefault();
    if (!newBoss.title.trim()) return;
    actions.addBossQuest({
      ...newBoss,
      title: newBoss.title.trim(),
      xp: Number(newBoss.xp),
      proofRequired: true,
      resetPeriod: newBoss.resetPeriod || 'weekly',
      source: 'customBoss',
    });
    setNewBoss(emptyBoss);
  }

  function startEdit(boss) {
    setEditingId(boss.id);
    setDraft({ title: boss.title, xp: boss.xp, stat: boss.stat, resetPeriod: boss.resetPeriod || 'weekly' });
  }

  function saveEdit(event) {
    event.preventDefault();
    if (!draft.title.trim()) return;
    actions.updateBossQuest(editingId, { ...draft, title: draft.title.trim(), xp: Number(draft.xp), proofRequired: true, resetPeriod: draft.resetPeriod || 'weekly' });
    setEditingId(null);
  }

  function removeBoss(boss) {
    const confirmed = window.confirm(`Remove boss quest: ${boss.title}?`);
    if (!confirmed) return;
    actions.removeBossQuest(boss.id);
  }

  return (
    <div className="page-stack">
      <section className="hero-panel boss-hero">
        <div>
          <p className="eyebrow">Boss Dungeon</p>
          <h2>High XP weekly missions</h2>
          <p className="muted">Create your own boss quests, choose whether they repeat weekly, and clear them with photo proof. Weekly bosses reopen next week so you can fight them again.</p>
        </div>
        <Sword size={44} />
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Custom Boss Creator</p>
            <h2>Add your own Boss Quest</h2>
            <p className="muted">Use boss quests for bigger goals like weekly reports, project milestones, workouts, or exams.</p>
          </div>
        </div>
        <form className="quest-form" onSubmit={addBoss}>
          <input value={newBoss.title} onChange={(event) => setNewBoss((current) => ({ ...current, title: event.target.value }))} placeholder="Boss quest title" />
          <input type="number" min="20" max="1000" value={newBoss.xp} onChange={(event) => setNewBoss((current) => ({ ...current, xp: event.target.value }))} />
          <select value={newBoss.stat} onChange={(event) => setNewBoss((current) => ({ ...current, stat: event.target.value }))}>
            {statOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select value={newBoss.resetPeriod} onChange={(event) => setNewBoss((current) => ({ ...current, resetPeriod: event.target.value }))}>
            {resetOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button className="primary-btn">Add Boss</button>
        </form>
      </section>

      <section className="grid two">
        {state.bossQuests.map((boss) => (
          <article className={boss.completed ? 'boss-card completed' : 'boss-card'} key={boss.id}>
            <div className="boss-icon">{boss.completed ? <CheckCircle2 /> : isAdmin ? <Sword /> : <LockKeyhole />}</div>
            {editingId === boss.id ? (
              <form className="settings-form" onSubmit={saveEdit}>
                <input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} />
                <input type="number" min="20" max="1000" value={draft.xp} onChange={(event) => setDraft((current) => ({ ...current, xp: event.target.value }))} />
                <select value={draft.stat} onChange={(event) => setDraft((current) => ({ ...current, stat: event.target.value }))}>
                  {statOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
                <select value={draft.resetPeriod} onChange={(event) => setDraft((current) => ({ ...current, resetPeriod: event.target.value }))}>
                  {resetOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <div className="inline-actions">
                  <button className="primary-btn">Save</button>
                  <button className="ghost-btn" type="button" onClick={() => setEditingId(null)}><X size={16} /> Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <h3>{boss.title}</h3>
                <p>{boss.stat} · +{boss.xp} XP</p>
                <div className="tag-row">
                  <span className="proof-tag"><ShieldCheck size={13} /> Photo Proof Required</span>
                  <span className="proof-tag">{boss.resetPeriod === 'weekly' ? 'Repeats weekly' : 'Manual reset'}</span>
                </div>
                {boss.completed && boss.completedWeekKey && <p className="muted small">Cleared for {boss.completedWeekKey}</p>}
                {boss.proof?.status === 'verified' && (
                  <div className="proof-preview boss-proof">
                    <img src={boss.proof.imageDataUrl} alt={`Proof for ${boss.title}`} />
                    <span><ShieldCheck size={13} /> Current proof saved · {boss.proof.note}</span>
                  </div>
                )}
                {boss.proofHistory?.length > 0 && (
                  <details className="proof-history">
                    <summary>Previous clears: {boss.proofHistory.length}</summary>
                    <div className="proof-history-grid">
                      {boss.proofHistory.slice(0, 3).map((entry, index) => (
                        <figure key={`${boss.id}-history-${index}`}>
                          <img src={entry.proof?.imageDataUrl} alt={`Previous proof for ${boss.title}`} />
                          <figcaption>{entry.completedWeekKey || entry.completedDate || 'Previous run'}</figcaption>
                        </figure>
                      ))}
                    </div>
                  </details>
                )}
                <div className="inline-actions">
                  {isAdmin && (
                    <button className="primary-btn" disabled={boss.completed} onClick={() => actions.completeBoss(boss.id)}>
                      {boss.completed ? 'Cleared' : 'Admin Clear'}
                    </button>
                  )}
                  <PhotoProofButton item={boss} onProof={actions.completeBossWithProof} label={boss.completed ? 'Retake Proof' : 'Verify Photo'} />
                  <button className="ghost-btn" onClick={() => actions.resetBossQuest(boss.id)}>Reset Run</button>
                  <button className="ghost-btn" onClick={() => startEdit(boss)}><Pencil size={16} /> Edit</button>
                  <button className="remove-quest-btn" onClick={() => removeBoss(boss)} title="Remove boss"><Trash2 size={18} /></button>
                </div>
              </>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
