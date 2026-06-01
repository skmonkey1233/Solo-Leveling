export default function StatCard({ label, value }) {
  return (
    <article className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <div className="stat-line"><div style={{ width: `${Math.min(100, value * 8)}%` }} /></div>
    </article>
  );
}
