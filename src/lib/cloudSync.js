import { supabase } from './supabaseClient.js';
import { resetDailyIfNeeded } from './gameSystem.js';

export async function loadCloudState(userId) {
  if (!supabase || !userId) return null;

  const { data, error } = await supabase
    .from('user_states')
    .select('state')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data?.state ? resetDailyIfNeeded(data.state) : null;
}

export async function saveCloudState(userId, state) {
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
