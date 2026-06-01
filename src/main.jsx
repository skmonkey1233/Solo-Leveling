import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import App from './App.jsx';
import Auth from './pages/Auth.jsx';
import CharacterSetup from './pages/CharacterSetup.jsx';
import './styles.css';
import { applyXp, createDaySummary, createInitialState, getInitialState, makeId, resetBossQuestsIfNeeded, resetDailyIfNeeded, resetDailyWithTemplates, resetQuestsAfterFinish, saveState, todayKey, upsertDayHistory, weekKey } from './lib/gameSystem.js';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient.js';
import { loadCloudState, saveCloudState } from './lib/cloudSync.js';
import { checkIsAdmin, ensureUserProfile, loadDailyQuestTemplates } from './lib/adminApi.js';

function Root() {
  const [state, setState] = useState(() => resetDailyIfNeeded(getInitialState()));
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'Connecting...' : 'Local only');
  const [isAdmin, setIsAdmin] = useState(false);
  const [dailyTemplates, setDailyTemplates] = useState(null);
  const hasLoadedCloud = useRef(false);

  useEffect(() => saveState(state), [state]);

  useEffect(() => {
    setState((current) => ({ ...current, bossQuests: resetBossQuestsIfNeeded(current.bossQuests) }));
  }, []);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        hasLoadedCloud.current = false;
        setIsAdmin(false);
        setSyncStatus('Signed out');
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || hasLoadedCloud.current) return;

    let cancelled = false;
    setSyncStatus('Loading cloud save...');

    Promise.all([ensureUserProfile(session), checkIsAdmin(userId)])
      .then(([, adminStatus]) => setIsAdmin(adminStatus))
      .catch(() => setIsAdmin(false));

    Promise.all([loadCloudState(userId), loadDailyQuestTemplates()])
      .then(([cloudState, templates]) => {
        if (cancelled) return;
        setDailyTemplates(templates);
        if (cloudState) {
          setState(resetDailyWithTemplates(cloudState, templates));
          setSyncStatus('Cloud save loaded');
        } else {
          const starterState = createInitialState(templates);
          setState(starterState);
          saveCloudState(userId, starterState).then(() => setSyncStatus('New cloud save created'));
        }
        hasLoadedCloud.current = true;
      })
      .catch((error) => setSyncStatus(`Sync error: ${error.message}`));

    return () => { cancelled = true; };
  }, [session]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || !hasLoadedCloud.current) return;

    setSyncStatus('Saving...');
    const timer = setTimeout(() => {
      saveCloudState(userId, state)
        .then(() => setSyncStatus('Synced'))
        .catch((error) => setSyncStatus(`Sync error: ${error.message}`));
    }, 700);

    return () => clearTimeout(timer);
  }, [state, session]);

  const actions = useMemo(() => ({
    completeQuest: (id) => {
      setState((current) => {
        const quest = current.quests.find((item) => item.id === id);
        if (!quest || quest.completed) return current;
        const quests = current.quests.map((item) => item.id === id ? { ...item, completed: true } : item);
        const player = applyXp(current.player, quest.xp, quest.stat);
        return {
          ...current,
          quests,
          player,
          logs: [{ date: todayKey(), text: `Completed ${quest.title} (+${quest.xp} XP)` }, ...current.logs].slice(0, 25),
        };
      });
    },
    completeQuestWithProof: (id, proof) => {
      setState((current) => {
        const quest = current.quests.find((item) => item.id === id);
        if (!quest) return current;
        const wasCompleted = quest.completed;
        const submissionId = makeId('proof');
        const storedProof = { ...proof, submissionId };
        const submission = {
          id: submissionId,
          type: 'quest',
          itemId: id,
          title: quest.title,
          xp: quest.xp,
          stat: quest.stat,
          proof: storedProof,
          status: 'pending',
          submittedAt: new Date().toISOString(),
          date: todayKey(),
        };
        const quests = current.quests.map((item) => item.id === id ? { ...item, completed: true, proof: storedProof } : item);
        const player = wasCompleted ? current.player : applyXp(current.player, quest.xp, quest.stat);
        return {
          ...current,
          quests,
          player,
          proofSubmissions: [submission, ...(current.proofSubmissions || [])].slice(0, 250),
          logs: [{ date: todayKey(), text: `Photo proof submitted for ${quest.title}${wasCompleted ? '' : ` (+${quest.xp} XP)`}` }, ...current.logs].slice(0, 25),
        };
      });
    },
    undoQuest: (id) => {
      setState((current) => ({
        ...current,
        quests: current.quests.map((item) => item.id === id ? { ...item, completed: false } : item),
      }));
    },
    completeBoss: (id) => {
      setState((current) => {
        const boss = current.bossQuests.find((item) => item.id === id);
        if (!boss || boss.completed) return current;
        const bossQuests = current.bossQuests.map((item) => item.id === id ? { ...item, completed: true, completedDate: todayKey(), completedWeekKey: weekKey() } : item);
        const player = applyXp(current.player, boss.xp, boss.stat);
        return {
          ...current,
          bossQuests,
          player,
          logs: [{ date: todayKey(), text: `Boss Quest cleared: ${boss.title} (+${boss.xp} XP)` }, ...current.logs].slice(0, 25),
        };
      });
    },
    completeBossWithProof: (id, proof) => {
      setState((current) => {
        const boss = current.bossQuests.find((item) => item.id === id);
        if (!boss) return current;
        const wasCompleted = boss.completed;
        const submissionId = makeId('proof');
        const storedProof = { ...proof, submissionId };
        const submission = {
          id: submissionId,
          type: 'boss',
          itemId: id,
          title: boss.title,
          xp: boss.xp,
          stat: boss.stat,
          proof: storedProof,
          status: 'pending',
          submittedAt: new Date().toISOString(),
          date: todayKey(),
        };
        const bossQuests = current.bossQuests.map((item) => item.id === id ? { ...item, completed: true, proof: storedProof, completedDate: todayKey(), completedWeekKey: weekKey() } : item);
        const player = wasCompleted ? current.player : applyXp(current.player, boss.xp, boss.stat);
        return {
          ...current,
          bossQuests,
          player,
          proofSubmissions: [submission, ...(current.proofSubmissions || [])].slice(0, 250),
          logs: [{ date: todayKey(), text: `Photo proof submitted for boss: ${boss.title}${wasCompleted ? '' : ` (+${boss.xp} XP)`}` }, ...current.logs].slice(0, 25),
        };
      });
    },

    resetBossQuest: (id) => {
      setState((current) => {
        const boss = current.bossQuests.find((item) => item.id === id);
        if (!boss) return current;
        const historyEntry = boss.proof ? {
          proof: boss.proof,
          completedDate: boss.completedDate || todayKey(),
          completedWeekKey: boss.completedWeekKey || weekKey(),
        } : null;
        return {
          ...current,
          bossQuests: current.bossQuests.map((item) => item.id === id ? {
            ...item,
            completed: false,
            proof: undefined,
            completedDate: undefined,
            completedWeekKey: undefined,
            proofHistory: historyEntry ? [historyEntry, ...(item.proofHistory || [])].slice(0, 8) : (item.proofHistory || []),
          } : item),
          logs: [{ date: todayKey(), text: `Boss quest reset for another run: ${boss.title}` }, ...current.logs].slice(0, 25),
        };
      });
    },
    addBossQuest: (boss) => {
      setState((current) => ({
        ...current,
        bossQuests: [{ id: makeId('boss'), completed: false, resetPeriod: 'weekly', proofHistory: [], ...boss }, ...current.bossQuests],
        logs: [{ date: todayKey(), text: `Added boss quest: ${boss.title}` }, ...current.logs].slice(0, 25),
      }));
    },
    updateBossQuest: (id, updates) => {
      setState((current) => {
        const boss = current.bossQuests.find((item) => item.id === id);
        if (!boss) return current;
        return {
          ...current,
          bossQuests: current.bossQuests.map((item) => item.id === id ? { ...item, ...updates } : item),
          logs: [{ date: todayKey(), text: `Edited boss quest: ${updates.title || boss.title}` }, ...current.logs].slice(0, 25),
        };
      });
    },
    removeBossQuest: (id) => {
      setState((current) => {
        const boss = current.bossQuests.find((item) => item.id === id);
        if (!boss) return current;
        return {
          ...current,
          bossQuests: current.bossQuests.filter((item) => item.id !== id),
          logs: [{ date: todayKey(), text: `Removed boss quest: ${boss.title}` }, ...current.logs].slice(0, 25),
        };
      });
    },
    addQuest: (quest) => {
      setState((current) => ({
        ...current,
        quests: [{ id: makeId('quest'), completed: false, main: false, daily: true, randomPool: false, source: 'custom', ...quest }, ...current.quests],
      }));
    },
    updateQuest: (id, updates) => {
      setState((current) => {
        const quest = current.quests.find((item) => item.id === id);
        if (!quest) return current;
        return {
          ...current,
          quests: current.quests.map((item) => item.id === id ? { ...item, ...updates } : item),
          logs: [{ date: todayKey(), text: `Updated quest: ${updates.title || quest.title}` }, ...current.logs].slice(0, 25),
        };
      });
    },

    replaceQuests: (quests, reason = 'Quest list updated') => {
      setState((current) => ({
        ...current,
        quests,
        logs: [{ date: todayKey(), text: reason }, ...current.logs].slice(0, 25),
      }));
    },
    removeQuest: (id) => {
      setState((current) => {
        const quest = current.quests.find((item) => item.id === id);
        if (!quest) return current;
        return {
          ...current,
          quests: current.quests.filter((item) => item.id !== id),
          logs: [{ date: todayKey(), text: `Removed quest: ${quest.title}` }, ...current.logs].slice(0, 25),
        };
      });
    },
    updatePlayer: (updates) => {
      setState((current) => ({ ...current, player: { ...current.player, ...updates } }));
    },
    finishDay: () => {
      setState((current) => {
        const completed = current.quests.filter((quest) => quest.completed).length;
        const total = current.quests.length;
        const isPerfect = total > 0 && completed === total;
        const alreadyFinishedToday = current.player.lastCompletedDate === todayKey();
        const bonus = isPerfect && !alreadyFinishedToday ? 100 : 0;
        const playerWithBonus = bonus ? applyXp(current.player, bonus, 'discipline') : current.player;
        const player = {
          ...playerWithBonus,
          streak: alreadyFinishedToday ? current.player.streak : current.player.streak + 1,
          perfectDays: current.player.perfectDays + (isPerfect && !alreadyFinishedToday ? 1 : 0),
          lastCompletedDate: todayKey(),
        };
        const summary = createDaySummary({ ...current, player }, bonus);
        return {
          ...current,
          player,
          quests: resetQuestsAfterFinish(current.quests),
          dayHistory: upsertDayHistory(current.dayHistory, summary),
          logs: [{ date: todayKey(), text: `Day finished: ${completed}/${total} quests. Daily missions reset${bonus ? ' + Perfect Day Bonus' : ''}${alreadyFinishedToday ? ' · streak already counted today' : ''}` }, ...current.logs].slice(0, 25),
        };
      });
    },
    hardReset: () => {
      localStorage.removeItem('shadowquest-state');
      setState(createInitialState(dailyTemplates));
    },
    signOut: async () => {
      if (supabase) await supabase.auth.signOut();
    },
  }), []);

  if (authLoading) {
    return <main className="auth-page"><section className="auth-card"><h1>Loading System...</h1><p className="muted">Checking your hunter session.</p></section></main>;
  }

  if (isSupabaseConfigured && !session) {
    return <Auth />;
  }

  if (!isAdmin && state?.player && state.player.customized !== true) {
    return <CharacterSetup state={state} actions={actions} userEmail={session?.user?.email} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={<App state={state} actions={actions} syncStatus={syncStatus} userEmail={session?.user?.email} isAdmin={isAdmin} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<Root />);
