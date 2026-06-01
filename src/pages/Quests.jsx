import { useMemo, useState } from 'react';
import { Dice5, ListChecks, Repeat, Shuffle, Trash2, UserRound } from 'lucide-react';
import QuestCard from '../components/QuestCard.jsx';
import { getInactiveShufflePool, getActivePersonalQuests, todayKey } from '../lib/gameSystem.js';

const statOptions = ['strength', 'intelligence', 'discipline', 'focus', 'charisma', 'mentalFortitude'];

function QuestSection({ title, subtitle, icon: Icon, quests, children, emptyText }) {
  return (
    <section className="content-card quest-section-card">
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow">{Icon && <Icon size={14} />} {title}</p>
          <h2>{subtitle}</h2>
        </div>
        <span className="section-count">{quests.length}</span>
      </div>
      {quests.length ? <div className="quest-list">{children}</div> : <p className="muted empty-note">{emptyText}</p>}
    </section>
  );
}

export default function Quests({ state, actions, isAdmin }) {
  const [title, setTitle] = useState('');
  const [xp, setXp] = useState(25);
  const [stat, setStat] = useState('discipline');
  const [main, setMain] = useState(false);
  const [mode, setMode] = useState('daily');

  const grouped = useMemo(() => {
    const quests = state.quests || [];
    const active = getActivePersonalQuests(quests, state.date || todayKey());
    const activeIds = new Set(active.map((quest) => quest.id));
    return {
      daily: active.filter((quest) => quest.randomPool !== true),
      randomToday: active.filter((quest) => quest.randomPool === true),
      shufflePool: getInactiveShufflePool(quests, state.date || todayKey()),
      allPersonal: quests.filter((quest) => ['starter', 'custom', 'personal'].includes(quest.source || 'personal')),
      activeIds,
    };
  }, [state.quests, state.date]);

  function submit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    actions.addQuest({
      title: title.trim(),
      xp: Number(xp),
      stat,
      main,
      proofRequired: true,
      daily: mode === 'daily',
      randomPool: mode === 'shuffle',
      source: 'custom',
      difficulty: Number(xp) >= 75 ? 'Hard' : Number(xp) >= 40 ? 'Medium' : 'Easy',
    });
    setTitle('');
    setXp(25);
    setMain(false);
    setMode('daily');
  }

  function moveToDaily(quest) {
    actions.updateQuest(quest.id, { daily: true, randomPool: false });
  }

  function moveToShuffle(quest) {
    actions.updateQuest(quest.id, { daily: false, randomPool: true, completed: false, proof: undefined });
  }

  function renderQuest(quest, { active = true } = {}) {
    return (
      <QuestCard
        key={quest.id}
        quest={quest}
        onComplete={actions.completeQuest}
        onUndo={actions.undoQuest}
        onRemove={actions.removeQuest}
        onProofComplete={active ? actions.completeQuestWithProof : null}
        canRemove={true}
        canManualComplete={isAdmin}
        strictPhotoProof={!isAdmin}
        extraActions={(
          <>
            {quest.randomPool ? (
              <button type="button" className="ghost-btn small" onClick={() => moveToDaily(quest)} title="Show this quest every day"><Repeat size={14} /> Daily</button>
            ) : (
              <button type="button" className="ghost-btn small" onClick={() => moveToShuffle(quest)} title="Put this quest in the shuffled pool"><Shuffle size={14} /> Shuffle</button>
            )}
          </>
        )}
      />
    );
  }

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Daily/Main Mission Board</p>
          <h2>Your personal quest system</h2>
          <p className="muted">Choose which quests stay daily. Put the remaining quests into the shuffle pool, and one will appear as today’s Random Challenge.</p>
        </div>
        <ListChecks size={44} />
      </section>

      <section className="content-card">
        <div className="section-heading compact-heading">
          <div>
            <p className="eyebrow">Custom Quest Creator</p>
            <h2>Add a personal quest</h2>
            <p className="muted">Daily quests show every day. Shuffle quests rotate as a random challenge.</p>
          </div>
        </div>
        <form className="quest-form strict-form" onSubmit={submit}>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add custom quest" />
          <input type="number" min="5" max="300" value={xp} onChange={(event) => setXp(event.target.value)} />
          <select value={stat} onChange={(event) => setStat(event.target.value)}>
            {statOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="daily">Show daily</option>
            <option value="shuffle">Shuffle pool</option>
          </select>
          <label className="checkbox-row mini-check"><input type="checkbox" checked={main} onChange={(event) => setMain(event.target.checked)} /> Main</label>
          <button className="primary-btn">Add Quest</button>
        </form>
      </section>

      <QuestSection
        title="Daily Quests"
        subtitle="Shown every day"
        icon={UserRound}
        quests={grouped.daily}
        emptyText="No fixed daily quests yet. Add one above or move a shuffled quest to Daily."
      >
        {grouped.daily.map((quest) => renderQuest(quest, { active: true }))}
      </QuestSection>

      <QuestSection
        title="Random Challenge"
        subtitle="One shuffled quest for today"
        icon={Dice5}
        quests={grouped.randomToday}
        emptyText="No random challenge today. Add quests to the Shuffle Pool."
      >
        {grouped.randomToday.map((quest) => renderQuest(quest, { active: true }))}
      </QuestSection>

      <QuestSection
        title="Shuffle Pool"
        subtitle="These wait for future random days"
        icon={Shuffle}
        quests={grouped.shufflePool}
        emptyText="No inactive shuffled quests. Move any daily quest to Shuffle."
      >
        {grouped.shufflePool.map((quest) => renderQuest(quest, { active: false }))}
      </QuestSection>
    </div>
  );
}
