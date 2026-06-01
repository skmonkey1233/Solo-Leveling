import { CalendarDays, TrendingUp, Trophy } from 'lucide-react';

function parseDate(value) {
  const date = value ? new Date(`${value}T00:00:00`) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function startOfWeek(date) {
  const copy = new Date(date);
  const day = copy.getDay() || 7;
  copy.setDate(copy.getDate() - day + 1);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function dayLabel(dateString) {
  const date = parseDate(dateString);
  return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
}

function groupByMonth(history) {
  const grouped = new Map();
  history.forEach((entry) => {
    const key = monthKey(parseDate(entry.date));
    const current = grouped.get(key) || { label: key, xp: 0, completed: 0, total: 0, perfectDays: 0, days: 0 };
    current.xp += Number(entry.xpEarned || 0);
    current.completed += Number(entry.completedQuests || 0);
    current.total += Number(entry.totalQuests || 0);
    current.perfectDays += entry.perfect ? 1 : 0;
    current.days += 1;
    grouped.set(key, current);
  });
  return Array.from(grouped.values()).slice(-12);
}

function groupByYear(history) {
  const grouped = new Map();
  history.forEach((entry) => {
    const date = parseDate(entry.date);
    const key = String(date.getFullYear());
    const current = grouped.get(key) || { label: key, xp: 0, completed: 0, total: 0, perfectDays: 0, days: 0 };
    current.xp += Number(entry.xpEarned || 0);
    current.completed += Number(entry.completedQuests || 0);
    current.total += Number(entry.totalQuests || 0);
    current.perfectDays += entry.perfect ? 1 : 0;
    current.days += 1;
    grouped.set(key, current);
  });
  return Array.from(grouped.values()).slice(-5);
}

function getWeekData(history) {
  const today = new Date();
  const weekStart = startOfWeek(today);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    const key = date.toISOString().slice(0, 10);
    const entry = history.find((item) => item.date === key);
    return {
      label: date.toLocaleDateString(undefined, { weekday: 'short' }),
      date: key,
      xp: Number(entry?.xpEarned || 0),
      completed: Number(entry?.completedQuests || 0),
      total: Number(entry?.totalQuests || 0),
      perfect: Boolean(entry?.perfect),
    };
  });
  return days;
}

function maxValue(data, key = 'xp') {
  return Math.max(1, ...data.map((item) => Number(item[key] || 0)));
}

function MiniBarChart({ title, subtitle, data, valueKey = 'xp', suffix = ' XP', emptyText = 'No data yet.' }) {
  const max = maxValue(data, valueKey);
  const hasData = data.some((item) => Number(item[valueKey] || 0) > 0);

  return (
    <section className="content-card chart-card">
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow"><TrendingUp size={14} /> {title}</p>
          <h2>{subtitle}</h2>
        </div>
      </div>
      {!hasData ? <p className="muted empty-note">{emptyText}</p> : (
        <div className="bar-chart">
          {data.map((item) => {
            const value = Number(item[valueKey] || 0);
            const height = Math.max(8, Math.round((value / max) * 150));
            return (
              <div className="bar-item" key={`${title}-${item.label}-${item.date || ''}`}>
                <div className="bar-track" title={`${item.label}: ${value}${suffix}`}>
                  <div className="bar-fill" style={{ height: `${height}px` }} />
                </div>
                <strong>{value}</strong>
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function CompletionChart({ title, subtitle, data, emptyText = 'No completion data yet.' }) {
  const withRate = data.map((item) => ({
    ...item,
    rate: item.total ? Math.round((Number(item.completed || 0) / Number(item.total || 1)) * 100) : 0,
  }));
  const hasData = withRate.some((item) => item.total > 0);

  return (
    <section className="content-card chart-card">
      <div className="section-heading compact-heading">
        <div>
          <p className="eyebrow"><CalendarDays size={14} /> {title}</p>
          <h2>{subtitle}</h2>
        </div>
      </div>
      {!hasData ? <p className="muted empty-note">{emptyText}</p> : (
        <div className="completion-list">
          {withRate.map((item) => (
            <div className="completion-row" key={`${title}-${item.label}-${item.date || ''}`}>
              <span>{item.label}</span>
              <div className="completion-track"><div style={{ width: `${item.rate}%` }} /></div>
              <strong>{item.rate}%</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function ProgressCharts({ state, compact = false }) {
  const history = Array.isArray(state?.dayHistory) ? [...state.dayHistory].sort((a, b) => String(a.date).localeCompare(String(b.date))) : [];
  const weekly = getWeekData(history);
  const recentDays = history.slice(-14).map((entry) => ({ ...entry, label: dayLabel(entry.date) }));
  const monthly = groupByMonth(history);
  const yearly = groupByYear(history);
  const bestDay = history.reduce((best, entry) => Number(entry.xpEarned || 0) > Number(best?.xpEarned || 0) ? entry : best, null);
  const perfectDays = history.filter((entry) => entry.perfect).length;
  const totalXp = history.reduce((sum, entry) => sum + Number(entry.xpEarned || 0), 0);

  return (
    <div className="page-stack progress-charts">
      <section className="grid four">
        <div className="metric-card"><Trophy /><span>Tracked Days</span><strong>{history.length}</strong></div>
        <div className="metric-card"><TrendingUp /><span>Total XP Logged</span><strong>{totalXp}</strong></div>
        <div className="metric-card"><CalendarDays /><span>Perfect Days</span><strong>{perfectDays}</strong></div>
        <div className="metric-card"><Trophy /><span>Best Day</span><strong>{bestDay ? `${bestDay.xpEarned} XP` : '—'}</strong></div>
      </section>

      <div className="grid two">
        <MiniBarChart title="Week Graph" subtitle="XP earned this week" data={weekly} />
        <CompletionChart title="Week Completion" subtitle="Daily quest completion %" data={weekly} />
      </div>

      {!compact && (
        <>
          <div className="grid two">
            <MiniBarChart title="Day Graph" subtitle="Last 14 finished days" data={recentDays} emptyText="Finish your first day to unlock the daily graph." />
            <CompletionChart title="Day Completion" subtitle="Last 14 completion rates" data={recentDays} />
          </div>
          <div className="grid two">
            <MiniBarChart title="Month Graph" subtitle="XP by month" data={monthly} emptyText="Monthly graph unlocks after you finish days." />
            <CompletionChart title="Month Completion" subtitle="Monthly completion average" data={monthly} />
          </div>
          <div className="grid two">
            <MiniBarChart title="Year Graph" subtitle="XP by year" data={yearly} emptyText="Yearly graph unlocks after you finish days." />
            <CompletionChart title="Year Completion" subtitle="Yearly completion average" data={yearly} />
          </div>
        </>
      )}
    </div>
  );
}
