const archetypes = [
  { name: 'Shadow Hunter', title: 'Balanced daily hunter', avatar: '🗡️', style: '2D Shadow' },
  { name: 'Cyber Mage', title: 'Cybersecurity learner', avatar: '🧙', style: '2D Mystic' },
  { name: 'Iron Body', title: 'Fitness focused hunter', avatar: '💪', style: '3D Power' },
  { name: 'Focus Assassin', title: 'Deep work specialist', avatar: '🥷', style: '2D Stealth' },
  { name: 'Discipline Knight', title: 'Routine and streak builder', avatar: '🛡️', style: '3D Armor' },
  { name: 'Charisma Monarch', title: 'Confidence and communication', avatar: '👑', style: '3D Royal' },
  { name: 'Study Beast', title: 'Academic grind mode', avatar: '📚', style: '2D Scholar' },
  { name: 'Code Phantom', title: 'Builder and debugger', avatar: '💻', style: '3D Tech' },
];

const emojiChoices = ['🗡️', '🧙', '💪', '🥷', '🛡️', '👑', '📚', '💻', '🔥', '⚡', '🐺', '🦊', '🐉', '🤖', '🧠', '🎯'];

export { archetypes };

export default function CharacterCustomizer({ name, setName, title, setTitle, selected, setSelected, avatar, setAvatar, mode = 'setup' }) {
  const selectedClass = archetypes.find((item) => item.name === selected) || archetypes[0];

  return (
    <div className="character-customizer">
      <div className="character-preview-card">
        <div className={`avatar big-avatar ${selectedClass.style?.toLowerCase().includes('3d') ? 'avatar-3d' : 'avatar-2d'}`}>{avatar || selectedClass.avatar}</div>
        <div>
          <p className="eyebrow">{selectedClass.style}</p>
          <h2>{name || 'New Hunter'}</h2>
          <p className="muted">{title || selectedClass.title}</p>
        </div>
      </div>

      <label>
        Player Name
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter your hunter name" required={mode === 'setup'} />
      </label>
      <label>
        Class Title
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Example: Cybersecurity Hunter" required={mode === 'setup'} />
      </label>

      <div>
        <p className="muted form-label">Choose your 2D / 3D-style archetype</p>
        <div className="class-grid">
          {archetypes.map((item) => (
            <button
              key={item.name}
              type="button"
              className={selected === item.name ? 'class-card selected' : 'class-card'}
              onClick={() => {
                setSelected(item.name);
                setTitle(item.title);
                setAvatar(item.avatar);
              }}
            >
              <span>{item.avatar}</span>
              <strong>{item.name}</strong>
              <small>{item.title}</small>
              <em>{item.style}</em>
            </button>
          ))}
        </div>
      </div>

      <label>
        Custom Emoji Avatar
        <input value={avatar} onChange={(event) => setAvatar(event.target.value.slice(0, 4))} placeholder="Paste one emoji" />
      </label>
      <div className="emoji-grid">
        {emojiChoices.map((emoji) => (
          <button key={emoji} type="button" className={avatar === emoji ? 'emoji-choice selected' : 'emoji-choice'} onClick={() => setAvatar(emoji)}>{emoji}</button>
        ))}
      </div>
    </div>
  );
}
