import { AlertTriangle, CheckCircle2, Crown, Flame, Sparkles, Sword } from 'lucide-react';
import XPBar from '../components/XPBar.jsx';
import QuestCard from '../components/QuestCard.jsx';
import ProgressCharts from '../components/ProgressCharts.jsx';
import { calculatePenalty, getRank } from '../lib/gameSystem.js';

export default function Dashboard({ state, actions, isAdmin }) {
  const completed = state.quests.filter((quest) => quest.completed).length;
  const total = state.quests.length;
  const totalXpToday = state.quests.filter((quest) => quest.completed).reduce((sum, quest) => sum + quest.xp, 0);
  const rank = getRank(state.player.level, state.player.streak);
  const penalty = calculatePenalty(state.quests);
  const bossCompleted = state.bossQuests.filter((quest) => quest.completed).length;
  const activeBoss = state.bossQuests.find((quest) => !quest.completed) || state.bossQuests[0];
  const priorityQuests = [
    ...state.quests.filter((quest) => quest.source === 'random'),
    ...state.quests.filter((quest) => quest.main && !quest.completed),
    ...state.quests.filter((quest) => !quest.completed && quest.source !== 'random' && !quest.main),
  ].slice(0, 6);

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Daily System Online</p>
          <h2>Welcome back, {state.player.avatar || '🗡️'} {state.player.name}</h2>
          <p className="muted">Class: {state.player.title} · {state.player.archetype || 'Shadow Hunter'}</p>
        </div>
        <div className="rank-badge"><Crown size={18} /> {rank}</div>
      </section>

      <section className="grid four">
        <div className="metric-card"><Sparkles /><span>Level</span><strong>{state.player.level}</strong></div>
        <div className="metric-card"><Flame /><span>Streak</span><strong>{state.player.streak}</strong></div>
        <div className="metric-card"><CheckCircle2 /><span>Today</span><strong>{completed}/{total}</strong></div>
        <div className="metric-card"><Sword /><span>Boss</span><strong>{bossCompleted}/{state.bossQuests.length}</strong></div>
      </section>

      <XPBar xp={state.player.xp} />

      {penalty && (
        <section className="warning-panel">
          <AlertTriangle size={20} />
          <div>
            <strong>Penalty Quest Risk</strong>
            <p>Complete more main quests to avoid penalty mode.</p>
          </div>
        </section>
      )}

      <section className="content-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Today’s Priority Log</p>
            <h2>Main Missions + Random Challenge</h2>
            <p className="muted">Your full quest board is separated into Personal, System, and Random Challenge on the Quests page.</p>
          </div>
          <button className="primary-btn" onClick={actions.finishDay}>Finish Day</button>
        </div>
        <div className="quest-list">
          {priorityQuests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              onComplete={actions.completeQuest}
              onUndo={actions.undoQuest}
              onRemove={actions.removeQuest}
              onProofComplete={actions.completeQuestWithProof}
              canRemove={isAdmin}
              canManualComplete={isAdmin}
              strictPhotoProof={!isAdmin}
            />
          ))}
          {!priorityQuests.length && <p className="muted empty-note">All daily missions are cleared. You can finish the day or enter the Boss Dungeon.</p>}
        </div>
      </section>

      <section className="content-card">
        <div className="section-heading compact-heading">
          <div>
            <p className="eyebrow">Progress Snapshot</p>
            <h2>This week’s graph</h2>
            <p className="muted">Full day/month/year graphs are available in the Progress page.</p>
          </div>
        </div>
        <ProgressCharts state={state} compact />
      </section>

      <section className="content-card boss-preview-card">
        <div className="section-heading compact-heading">
          <div>
            <p className="eyebrow"><Sword size={14} /> Boss Dungeon</p>
            <h2>{activeBoss?.title || 'No boss quest available'}</h2>
            <p className="muted">Boss quests stay in the Boss page because they are bigger weekly/high-value missions. Clear them with photo proof for heavy XP.</p>
          </div>
          <strong className="xp-pill">{activeBoss ? `+${activeBoss.xp} XP` : '0 XP'}</strong>
        </div>
      </section>
    </div>
  );
}
