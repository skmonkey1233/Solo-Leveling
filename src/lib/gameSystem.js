export const LEVEL_XP = 500;

export function makeId(prefix = 'id') {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {}

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const defaultPlayer = {
  name: 'Otaku',
  title: 'Cybersecurity Hunter',
  avatar: '🗡️',
  archetype: 'Shadow Hunter',
  customized: false,
  level: 1,
  xp: 0,
  streak: 0,
  lastCompletedDate: null,
  perfectDays: 0,
  stats: {
    strength: 1,
    intelligence: 1,
    discipline: 1,
    focus: 1,
    charisma: 1,
    mentalFortitude: 1,
  },
};

export const defaultQuests = [
  { id: 'wake', title: 'Wake up on time', xp: 25, stat: 'discipline', difficulty: 'Easy', completed: false, main: true, source: 'system', daily: true, randomPool: false },
  { id: 'groom', title: 'Freshen up + skincare', xp: 15, stat: 'charisma', difficulty: 'Easy', completed: false, main: false, source: 'system', daily: true, randomPool: false },
  { id: 'workout', title: '15 min walk or workout', xp: 40, stat: 'strength', difficulty: 'Medium', completed: false, main: true, source: 'system', daily: true, randomPool: true },
  { id: 'cyber', title: '1 hour cybersecurity learning', xp: 75, stat: 'intelligence', difficulty: 'Hard', completed: false, main: true, source: 'system', daily: true, randomPool: false },
  { id: 'project', title: 'Work on ExploitArena project', xp: 75, stat: 'intelligence', difficulty: 'Hard', completed: false, main: true, source: 'system', daily: true, randomPool: false },
  { id: 'water', title: 'Drink 2L water', xp: 20, stat: 'strength', difficulty: 'Easy', completed: false, main: false, source: 'system', daily: true, randomPool: true },
  { id: 'scroll', title: 'Avoid useless scrolling for 2 hours', xp: 40, stat: 'focus', difficulty: 'Medium', completed: false, main: true, source: 'system', daily: true, randomPool: true },
  { id: 'family', title: 'Complete one responsibility', xp: 25, stat: 'discipline', difficulty: 'Easy', completed: false, main: false, source: 'system', daily: true, randomPool: false },
  { id: 'journal', title: 'Journal 5 lines', xp: 25, stat: 'mentalFortitude', difficulty: 'Easy', completed: false, main: false, source: 'system', daily: true, randomPool: true },
  { id: 'sleep', title: 'Sleep before target time', xp: 50, stat: 'discipline', difficulty: 'Medium', completed: false, main: true, source: 'system', daily: true, randomPool: false },
];

export const defaultBossQuests = [
  { id: 'boss-1', title: 'Complete one full cybersecurity lab report', xp: 250, stat: 'intelligence', completed: false, proofRequired: true, source: 'defaultBoss', resetPeriod: 'weekly', proofHistory: [] },
  { id: 'boss-2', title: 'Finish one ExploitArena feature', xp: 220, stat: 'focus', completed: false, proofRequired: true, source: 'defaultBoss', resetPeriod: 'weekly', proofHistory: [] },
  { id: 'boss-3', title: 'Clean and organize your study setup', xp: 120, stat: 'discipline', completed: false, proofRequired: true, source: 'defaultBoss', resetPeriod: 'weekly', proofHistory: [] },
];

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function weekKey(date = new Date()) {
  const current = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = current.getUTCDay() || 7;
  current.setUTCDate(current.getUTCDate() + 4 - dayNumber);
  const yearStart = new Date(Date.UTC(current.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil((((current - yearStart) / 86400000) + 1) / 7);
  return `${current.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
}

export function getRank(level, streak = 0) {
  if (streak >= 100) return 'Shadow Monarch';
  if (level >= 51) return 'S-Rank Hunter';
  if (level >= 36) return 'A-Rank Hunter';
  if (level >= 21) return 'B-Rank Hunter';
  if (level >= 11) return 'C-Rank Hunter';
  if (level >= 6) return 'D-Rank Hunter';
  return 'E-Rank Hunter';
}

export function applyXp(player, amount, stat) {
  let xp = Number(player.xp || 0) + Number(amount || 0);
  let level = Number(player.level || 1);
  while (xp >= LEVEL_XP) {
    xp -= LEVEL_XP;
    level += 1;
  }

  const stats = { ...player.stats };
  if (stat && stats[stat] !== undefined) {
    stats[stat] += Number(amount || 0) >= 75 ? 2 : 1;
  }

  return { ...player, xp, level, stats };
}

export function calculatePenalty(quests) {
  const missedMain = quests.filter((quest) => quest.main && !quest.completed).length;
  return missedMain >= 3;
}

export function difficultyFromXp(xp) {
  const value = Number(xp || 25);
  if (value >= 75) return 'Hard';
  if (value >= 40) return 'Medium';
  return 'Easy';
}

export function cleanQuestForNewDay(quest) {
  return {
    ...quest,
    completed: false,
    proof: undefined,
  };
}

export function normalizeQuest(quest, fallbackSource = 'personal') {
  const numericXp = Number(quest?.xp || 25);
  return {
    id: quest?.id || makeId('quest'),
    title: quest?.title || 'Untitled Quest',
    xp: numericXp,
    stat: quest?.stat || 'discipline',
    difficulty: quest?.difficulty || difficultyFromXp(numericXp),
    completed: Boolean(quest?.completed),
    main: Boolean(quest?.main),
    proofRequired: quest?.proofRequired !== false,
    daily: quest?.daily !== false,
    randomPool: Boolean(quest?.randomPool),
    source: quest?.source || fallbackSource,
    templateId: quest?.templateId || quest?.id,
    proof: quest?.proof,
  };
}

export function cloneQuestTemplate(template, index = 0, source = 'system') {
  const numericXp = Number(template?.xp || 25);
  const baseId = template?.id || `template-${index}`;
  return {
    id: `${source}-${baseId}-${todayKey()}`,
    templateId: baseId,
    title: template?.title || 'Untitled Quest',
    xp: numericXp,
    stat: template?.stat || 'discipline',
    difficulty: template?.difficulty || difficultyFromXp(numericXp),
    completed: false,
    main: Boolean(template?.main),
    proofRequired: template?.proofRequired !== false,
    daily: template?.daily !== false,
    randomPool: Boolean(template?.randomPool),
    source,
  };
}

export function getSystemDailyQuestsFromTemplates(templates) {
  const source = Array.isArray(templates) && templates.length ? templates : [];
  return source
    .filter((quest) => quest.daily === true && quest.randomPool !== true)
    .map((quest, index) => cloneQuestTemplate(quest, index, 'system'));
}

function seededIndex(date, length) {
  if (!length) return -1;
  let hash = 0;
  for (let index = 0; index < date.length; index += 1) {
    hash = ((hash << 5) - hash) + date.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash) % length;
}

export function getRandomChallengeFromTemplates(templates, date = todayKey()) {
  const pool = (Array.isArray(templates) && templates.length ? templates : [])
    .filter((quest) => quest.randomPool === true);
  if (!pool.length) return [];
  const selected = pool[seededIndex(date, pool.length)];
  return [{ ...cloneQuestTemplate(selected, 0, 'random'), main: Boolean(selected.main), randomPool: true }];
}

export function isPersonalQuest(quest) {
  const source = quest?.source || 'personal';
  return source === 'starter' || source === 'custom' || source === 'personal';
}

export function getPersonalQuests(quests) {
  return (Array.isArray(quests) ? quests : [])
    .filter((quest) => isPersonalQuest(quest))
    .map((quest) => normalizeQuest(quest, quest.source || 'personal'));
}

export function getActivePersonalQuests(quests, date = todayKey()) {
  const personal = getPersonalQuests(quests);
  const fixedDaily = personal.filter((quest) => quest.daily !== false && quest.randomPool !== true);
  const shufflePool = personal.filter((quest) => quest.randomPool === true);
  const randomIndex = seededIndex(date, shufflePool.length);
  const randomToday = randomIndex >= 0 ? [{ ...shufflePool[randomIndex], randomToday: true }] : [];
  return [...fixedDaily, ...randomToday];
}

export function getInactiveShufflePool(quests, date = todayKey()) {
  const personal = getPersonalQuests(quests);
  const shufflePool = personal.filter((quest) => quest.randomPool === true);
  const randomIndex = seededIndex(date, shufflePool.length);
  return shufflePool.filter((_, index) => index !== randomIndex);
}

export function buildDailyQuestBoard(existingQuests = [], templates = [], date = todayKey()) {
  // Phase 12: users own their daily board. Admin no longer injects system quests.
  return getPersonalQuests(existingQuests).map((quest) => cleanQuestForNewDay(quest));
}

export function createInitialState(templates, options = {}) {
  const useSystemTemplates = options.useSystemTemplates === true;
  return {
    player: { ...defaultPlayer },
    quests: useSystemTemplates ? buildDailyQuestBoard([], templates) : [],
    bossQuests: defaultBossQuests,
    date: todayKey(),
    logs: [],
    dayHistory: [],
    proofSubmissions: [],
  };
}

export function normalizeBossQuest(boss) {
  const numericXp = Number(boss?.xp || 150);
  return {
    id: boss?.id || makeId('boss'),
    title: boss?.title || 'Untitled Boss Quest',
    xp: numericXp,
    stat: boss?.stat || 'discipline',
    completed: Boolean(boss?.completed),
    proofRequired: boss?.proofRequired !== false,
    source: 'defaultBoss',
    resetPeriod: boss?.resetPeriod || 'weekly',
    completedDate: boss?.completedDate,
    completedWeekKey: boss?.completedWeekKey,
    proof: boss?.proof,
    proofHistory: Array.isArray(boss?.proofHistory) ? boss.proofHistory : [],
  };
}

export function resetBossQuestsIfNeeded(bossQuests = [], currentWeek = weekKey()) {
  return (Array.isArray(bossQuests) ? bossQuests : defaultBossQuests).map((item) => {
    const boss = normalizeBossQuest(item);
    if (boss.resetPeriod !== 'weekly' || !boss.completed) return boss;
    if (boss.completedWeekKey === currentWeek) return boss;

    const previousRun = boss.proof ? {
      proof: boss.proof,
      completedDate: boss.completedDate || todayKey(),
      completedWeekKey: boss.completedWeekKey || 'previous-week',
    } : null;

    return {
      ...boss,
      completed: false,
      proof: undefined,
      completedDate: undefined,
      completedWeekKey: undefined,
      proofHistory: previousRun ? [previousRun, ...boss.proofHistory].slice(0, 8) : boss.proofHistory,
    };
  });
}

export function normalizeState(state) {
  return {
    ...state,
    player: { ...defaultPlayer, ...(state?.player || {}), stats: { ...defaultPlayer.stats, ...(state?.player?.stats || {}) } },
    quests: (state?.quests || []).map((quest) => normalizeQuest(quest, quest?.source || 'personal')),
    bossQuests: resetBossQuestsIfNeeded((state?.bossQuests || defaultBossQuests).map(normalizeBossQuest)),
    date: state?.date || todayKey(),
    logs: state?.logs || [],
    dayHistory: Array.isArray(state?.dayHistory) ? state.dayHistory : [],
    proofSubmissions: Array.isArray(state?.proofSubmissions) ? state.proofSubmissions : [],
  };
}

export function resetDailyWithTemplates(state, templates) {
  const normalized = normalizeState(state);
  const today = todayKey();

  if (normalized.date === today) {
    return { ...normalized, bossQuests: resetBossQuestsIfNeeded(normalized.bossQuests) };
  }

  return {
    ...normalized,
    date: today,
    quests: getPersonalQuests(normalized.quests).map((quest) => cleanQuestForNewDay(quest)),
    bossQuests: resetBossQuestsIfNeeded(normalized.bossQuests),
  };
}


export function createDaySummary(state, bonus = 0) {
  const quests = Array.isArray(state?.quests) ? state.quests : [];
  const bosses = Array.isArray(state?.bossQuests) ? state.bossQuests : [];
  const date = todayKey();
  const completedQuests = quests.filter((quest) => quest.completed).length;
  const totalQuests = quests.length;
  const questXp = quests.filter((quest) => quest.completed).reduce((sum, quest) => sum + Number(quest.xp || 0), 0);
  const bossXp = bosses
    .filter((boss) => boss.completedDate === date)
    .reduce((sum, boss) => sum + Number(boss.xp || 0), 0);
  const bossesCleared = bosses.filter((boss) => boss.completedDate === date).length;

  return {
    date,
    completedQuests,
    totalQuests,
    completionRate: totalQuests ? Math.round((completedQuests / totalQuests) * 100) : 0,
    questXp,
    bossXp,
    bonusXp: Number(bonus || 0),
    xpEarned: questXp + bossXp + Number(bonus || 0),
    bossesCleared,
    perfect: totalQuests > 0 && completedQuests === totalQuests,
    levelAfter: state?.player?.level || 1,
    streakAfter: state?.player?.streak || 0,
  };
}

export function upsertDayHistory(history = [], summary) {
  if (!summary?.date) return Array.isArray(history) ? history : [];
  const filtered = (Array.isArray(history) ? history : []).filter((entry) => entry.date !== summary.date);
  return [summary, ...filtered].slice(0, 730);
}

export function resetQuestsAfterFinish(quests = []) {
  return getPersonalQuests(quests).map((quest) => cleanQuestForNewDay(quest));
}

export function getInitialState() {
  const saved = localStorage.getItem('shadowquest-state');
  if (saved) return normalizeState(JSON.parse(saved));

  return createInitialState();
}

export function saveState(state) {
  localStorage.setItem('shadowquest-state', JSON.stringify(state));
}

export function resetDailyIfNeeded(state) {
  return resetDailyWithTemplates(state, []);
}
