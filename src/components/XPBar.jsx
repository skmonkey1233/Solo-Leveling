import { LEVEL_XP } from '../lib/gameSystem.js';

export default function XPBar({ xp }) {
  const percentage = Math.min(100, Math.round((xp / LEVEL_XP) * 100));
  return (
    <div className="xp-wrap">
      <div className="xp-meta">
        <span>XP Progress</span>
        <strong>{xp} / {LEVEL_XP}</strong>
      </div>
      <div className="xp-bar">
        <div style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
