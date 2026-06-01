import StatCard from '../components/StatCard.jsx';

const labels = {
  strength: 'Strength',
  intelligence: 'Intelligence',
  discipline: 'Discipline',
  focus: 'Focus',
  charisma: 'Charisma',
  mentalFortitude: 'Mental Fortitude',
};

export default function Stats({ state }) {
  return (
    <div className="page-stack">
      <section className="content-card">
        <p className="eyebrow">Hunter Growth</p>
        <h2>Your Stats</h2>
        <div className="grid two stats-grid">
          {Object.entries(state.player.stats).map(([key, value]) => (
            <StatCard key={key} label={labels[key]} value={value} />
          ))}
        </div>
      </section>

      <section className="content-card">
        <p className="eyebrow">Recent Activity</p>
        <h2>System Log</h2>
        <div className="log-list">
          {state.logs.length === 0 ? <p className="muted">No logs yet. Complete your first quest.</p> : state.logs.map((log, index) => (
            <div className="log-item" key={`${log.text}-${index}`}>
              <span>{log.date}</span>
              <p>{log.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
