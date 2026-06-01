import { supabase } from './supabaseClient.js';
import { resetDailyIfNeeded } from './gameSystem.js';

export async function ensureUserProfile(session) {
  if (!supabase || !session?.user) return null;

  const { error } = await supabase
    .from('profiles')
    .upsert({
      user_id: session.user.id,
      email: session.user.email,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });

  if (error) throw error;
}

export async function checkIsAdmin(userId) {
  if (!supabase || !userId) return false;

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return false;
  return Boolean(data?.user_id);
}

export async function loadAllUsersForAdmin() {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('user_id, email, updated_at')
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function loadUserStateForAdmin(userId) {
  if (!supabase || !userId) return null;

  const { data, error } = await supabase
    .from('user_states')
    .select('state, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data?.state ? { state: resetDailyIfNeeded(data.state), updatedAt: data.updated_at } : null;
}

export async function saveUserStateForAdmin(userId, state) {
  if (!supabase || !userId || !state) return;

  const { error } = await supabase
    .from('user_states')
    .upsert({
      user_id: userId,
      state,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });

  if (error) throw error;
}

export async function deleteUserForAdmin(userId) {
  if (!supabase || !userId) return;

  const { error } = await supabase.rpc('admin_delete_user', {
    target_user_id: userId,
  });

  if (error) throw error;
}

export async function sendPasswordResetForAdmin(email) {
  if (!supabase || !email) return;
  const redirectTo = `${window.location.origin}/settings`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw error;
}

// Kept as no-op compatibility helpers so older imports do not break.
export async function loadDailyQuestTemplates() { return []; }
export async function saveDailyQuestTemplates() { return; }
