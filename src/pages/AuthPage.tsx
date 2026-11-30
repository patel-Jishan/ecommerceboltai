import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LoaderCircle, LockKeyhole } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { accountApi } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) navigate(from, { replace: true });
  }, [session, navigate, from]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        if (data.session) {
          await accountApi.saveProfile({ full_name: name });
          navigate(from, { replace: true });
        } else {
          setMessage('Your account was created. Check your email to finish signing in.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate(from, { replace: true });
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to complete sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container-x grid min-h-[calc(100vh-9rem)] items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
      <div className="hidden overflow-hidden rounded-[2rem] bg-ink p-10 text-paper lg:block lg:min-h-[570px]">
        <p className="eyebrow text-accent">Welcome to NEXORA</p>
        <h1 className="mt-6 max-w-md font-display text-6xl font-bold leading-[0.95]">Good things, saved for you.</h1>
        <p className="mt-7 max-w-sm leading-relaxed text-paper/60">Save your favourites, track orders and check out faster with your NEXORA account.</p>
        <div className="mt-20 grid grid-cols-2 gap-3">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5"><Check size={18} className="text-accent" /><p className="mt-8 text-sm font-bold">Personalised picks</p></div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5"><LockKeyhole size={18} className="text-accent" /><p className="mt-8 text-sm font-bold">Secure checkout</p></div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <p className="eyebrow text-accent">{mode === 'login' ? 'Welcome back' : 'Join the edit'}</p>
        <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">{mode === 'login' ? 'Sign in to NEXORA.' : 'Create your account.'}</h1>
        <p className="mt-4 text-sm leading-relaxed text-smoke">{mode === 'login' ? 'Your saved pieces and orders are waiting.' : 'A better way to keep the things you love close.'}</p>
        <form onSubmit={submit} className="mt-8 space-y-4">
          {mode === 'register' && <label className="block text-sm font-semibold">Full name<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-sm outline-none focus:border-ink" placeholder="Aarav Sharma" /></label>}
          <label className="block text-sm font-semibold">Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-sm outline-none focus:border-ink" placeholder="you@example.com" /></label>
          <label className="block text-sm font-semibold">Password<input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-sm outline-none focus:border-ink" placeholder="At least 6 characters" /></label>
          {message && <p className="rounded-2xl bg-accent/10 px-4 py-3 text-sm text-accent">{message}</p>}
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-bold text-white transition hover:bg-accent disabled:opacity-60">{loading ? <LoaderCircle size={17} className="animate-spin" /> : <>{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16} /></>}</button>
        </form>
        <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMessage(''); }} className="mt-6 w-full text-center text-sm font-semibold text-smoke hover:text-accent">{mode === 'login' ? 'New to NEXORA? Create an account' : 'Already have an account? Sign in'}</button>
        <Link to="/" className="mt-6 block text-center text-sm font-bold text-accent">Continue shopping</Link>
      </div>
    </main>
  );
}
