import { useState } from 'react';
import { Shield } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js';

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setMessage('');

    if (!isSupabaseConfigured) {
      setMessage('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage('Account created. If email confirmation is enabled, verify your email, then login.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-icon"><Shield size={26} /></div>
          <div>
            <p className="eyebrow">ShadowQuest Cloud</p>
            <h1>{mode === 'login' ? 'Enter the System' : 'Create Hunter Account'}</h1>
            <p className="muted">Sync your XP, quests, level, stats, and streak across laptop and phone.</p>
          </div>
        </div>

        <form className="settings-form" onSubmit={submit}>
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimum 6 characters" minLength="6" required />
          </label>
          <button className="primary-btn" disabled={loading}>{loading ? 'Loading...' : mode === 'login' ? 'Login' : 'Sign Up'}</button>
        </form>

        {message && <p className="auth-message">{message}</p>}

        <button className="ghost-btn" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'New hunter? Create account' : 'Already have account? Login'}
        </button>
      </section>
    </main>
  );
}
