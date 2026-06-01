import { useState } from 'react';
import { Plus, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import { makeId } from '../lib/gameSystem.js';
import CharacterCustomizer, { archetypes } from '../components/CharacterCustomizer.jsx';

const statOptions = ['strength', 'intelligence', 'discipline', 'focus', 'charisma', 'mentalFortitude'];

const starterQuestSeed = [
  { title: '', xp: 25, stat: 'discipline' },
  { title: '', xp: 40, stat: 'strength' },
  { title: '', xp: 50, stat: 'intelligence' },
  { title: '', xp: 35, stat: 'focus' },
  { title: '', xp: 25, stat: 'mentalFortitude' },
];

function difficultyFromXp(xp) {
  const value = Number(xp);
  if (value >= 75) return 'Hard';
  if (value >= 40) return 'Medium';
  return 'Easy';
}

export default function CharacterSetup({ state, actions, userEmail }) {
  const [name, setName] = useState(state.player.name || 'Hunter');
  const [title, setTitle] = useState(state.player.title || 'Daily Hunter');
  const [selected, setSelected] = useState(state.player.archetype || 'Shadow Hunter');
  const selectedClass = archetypes.find((item) => item.name === selected) || archetypes[0];
  const [avatar, setAvatar] = useState(state.player.avatar || selectedClass.avatar);
  const [starterQuests, setStarterQuests] = useState(starterQuestSeed);

  function updateQuest(index, updates) {
    setStarterQuests((current) => current.map((quest, questIndex) => questIndex === index ? { ...quest, ...updates } : quest));
  }

  function addStarterQuest() {
    setStarterQuests((current) => [...current, { title: '', xp: 25, stat: 'discipline' }]);
  }

  function removeStarterQuest(index) {
    if (starterQuests.length <= 5) {
      window.alert('You need at least 5 starter quests.');
      return;
    }
    setStarterQuests((current) => current.filter((_, questIndex) => questIndex !== index));
  }

  function finish(event) {
    event.preventDefault();
    const cleanQuests = starterQuests
      .map((quest, index) => ({
        id: makeId('starter'),
        title: quest.title.trim(),
        xp: Number(quest.xp || 25),
        stat: quest.stat || 'discipline',
        difficulty: difficultyFromXp(quest.xp),
        completed: false,
        main: index < 3,
        proofRequired: true,
        daily: true,
        source: 'starter',
      }))
      .filter((quest) => quest.title.length > 0);

    if (cleanQuests.length < 5) {
      window.alert('Write at least 5 quests to start your system. These will be your own daily quests.');
      return;
    }

    actions.updatePlayer({
      name: name.trim() || 'Hunter',
      title: title.trim() || selectedClass.title,
      avatar: avatar || selectedClass.avatar,
      archetype: selectedClass.name,
      customized: true,
    });
    actions.replaceQuests(cleanQuests, 'Starter quests created by new hunter');
  }

  return (
    <main className="auth-page character-page">
      <section className="auth-card character-card wide-card">
        <p className="eyebrow"><Sparkles size={14} /> New Hunter Awakening</p>
        <h1>Customize Your Character</h1>
        <p className="muted">Fresh account, fresh start. Choose your character and write at least 5 quests you actually want to follow.</p>
        {userEmail && <p className="muted">Cloud account: {userEmail}</p>}

        <form className="settings-form" onSubmit={finish}>
          <CharacterCustomizer
            name={name}
            setName={setName}
            title={title}
            setTitle={setTitle}
            selected={selected}
            setSelected={setSelected}
            avatar={avatar}
            setAvatar={setAvatar}
            mode="setup"
          />

          <section className="starter-quest-builder">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow">Your First Daily Quests</p>
                <h2>Write minimum 5 compulsory quests</h2>
                <p className="muted">These become your personal daily quests. You can later move quests between Daily and Shuffle Pool from the Quests page.</p>
              </div>
              <button type="button" className="ghost-btn" onClick={addStarterQuest}><Plus size={16} /> Add More</button>
            </div>

            <div className="starter-quest-list">
              {starterQuests.map((quest, index) => (
                <div className="starter-quest-row" key={index}>
                  <input
                    value={quest.title}
                    onChange={(event) => updateQuest(index, { title: event.target.value })}
                    placeholder={`Quest ${index + 1} title`}
                    required={index < 5}
                  />
                  <input
                    type="number"
                    min="5"
                    max="300"
                    value={quest.xp}
                    onChange={(event) => updateQuest(index, { xp: event.target.value })}
                    aria-label="XP reward"
                  />
                  <select value={quest.stat} onChange={(event) => updateQuest(index, { stat: event.target.value })}>
                    {statOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                  <button type="button" className="remove-quest-btn" onClick={() => removeStarterQuest(index)} title="Remove starter quest"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </section>

          <button className="primary-btn"><ShieldCheck size={16} /> Enter The System</button>
        </form>
      </section>
    </main>
  );
}
