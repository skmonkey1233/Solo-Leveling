import { useState } from 'react';
import { Save } from 'lucide-react';
import InstallPrompt from '../components/InstallPrompt.jsx';
import NetworkStatus from '../components/NetworkStatus.jsx';
import CharacterCustomizer, { archetypes } from '../components/CharacterCustomizer.jsx';

export default function Settings({ state, actions, syncStatus, userEmail }) {
  const selectedDefault = state.player.archetype || 'Shadow Hunter';
  const selectedClass = archetypes.find((item) => item.name === selectedDefault) || archetypes[0];
  const [name, setName] = useState(state.player.name || 'Hunter');
  const [title, setTitle] = useState(state.player.title || selectedClass.title);
  const [selected, setSelected] = useState(selectedDefault);
  const [avatar, setAvatar] = useState(state.player.avatar || selectedClass.avatar);

  function saveCharacter(event) {
    event.preventDefault();
    const nextClass = archetypes.find((item) => item.name === selected) || archetypes[0];
    actions.updatePlayer({
      name: name.trim() || 'Hunter',
      title: title.trim() || nextClass.title,
      avatar: avatar || nextClass.avatar,
      archetype: nextClass.name,
      customized: true,
    });
    window.alert('Character updated.');
  }

  return (
    <div className="page-stack">
      <section className="content-card">
        <p className="eyebrow">Cloud Sync</p>
        <h2>Account</h2>
        <p className="muted">Status: {syncStatus || 'Local only'}</p>
        {userEmail && <p className="muted">Signed in as {userEmail}</p>}
        {userEmail && <button className="ghost-btn" onClick={actions.signOut}>Sign Out</button>}
      </section>

      <section className="content-card">
        <p className="eyebrow">Character Customization</p>
        <h2>Edit Your 2D / 3D Style Character</h2>
        <p className="muted">Change your hunter name, title, archetype, and emoji avatar anytime.</p>
        <form className="settings-form" onSubmit={saveCharacter}>
          <CharacterCustomizer
            name={name}
            setName={setName}
            title={title}
            setTitle={setTitle}
            selected={selected}
            setSelected={setSelected}
            avatar={avatar}
            setAvatar={setAvatar}
            mode="settings"
          />
          <button className="primary-btn"><Save size={16} /> Save Character</button>
        </form>
      </section>

      <section className="content-card">
        <p className="eyebrow">System Settings</p>
        <h2>Data</h2>
        <p className="muted">Resetting data clears your browser save. If you are signed in, the clean state will also sync to your cloud save.</p>
        <button className="danger-btn" onClick={actions.hardReset}>Reset All Data</button>
      </section>

      <section className="content-card">
        <p className="eyebrow">Installable App</p>
        <h2>PWA + Offline Mode</h2>
        <p className="muted">Install ShadowQuest on your phone and laptop. Your app shell works offline, and progress syncs again when your internet comes back.</p>
        <div className="settings-tools">
          <NetworkStatus />
          <InstallPrompt />
        </div>
      </section>
    </div>
  );
}
