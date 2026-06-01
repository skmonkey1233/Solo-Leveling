import { useState } from 'react';
import { getRank } from '../lib/gameSystem.js';

export default function Profile({ state, actions, userEmail }) {
  const [name, setName] = useState(state.player.name);
  const [title, setTitle] = useState(state.player.title);
  const rank = getRank(state.player.level, state.player.streak);

  function save(event) {
    event.preventDefault();
    actions.updatePlayer({ name, title, customized: true });
  }

  return (
    <div className="page-stack">
      <section className="profile-card">
        <div className="avatar">{state.player.avatar || state.player.name.slice(0, 1).toUpperCase()}</div>
        <div>
          <p className="eyebrow">Player Profile</p>
          <h2>{state.player.name}</h2>
          <p className="muted">{state.player.title} · {state.player.archetype || 'Shadow Hunter'} · {rank}</p>
          {userEmail && <p className="muted">Cloud account: {userEmail}</p>}
        </div>
      </section>

      <section className="content-card">
        <h2>Edit Profile</h2>
        <form className="settings-form" onSubmit={save}>
          <label>
            Player Name
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            Class Title
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <button className="primary-btn">Save Profile</button>
        </form>
      </section>
    </div>
  );
}
