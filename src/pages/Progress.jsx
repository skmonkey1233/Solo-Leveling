import { BarChart3 } from 'lucide-react';
import ProgressCharts from '../components/ProgressCharts.jsx';

export default function Progress({ state }) {
  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Progress Analytics</p>
          <h2>Day, month, and year growth graphs</h2>
          <p className="muted">Finish Day saves a progress snapshot here. Your daily quests reset after finishing, and the graph tracks XP, completion %, perfect days, and best days.</p>
        </div>
        <BarChart3 size={44} />
      </section>
      <ProgressCharts state={state} />
    </div>
  );
}
