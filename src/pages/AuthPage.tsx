import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

type AuthView = 'login' | 'signup' | 'forgot' | 'verify';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [view, setView] = useState<AuthView>(initialMode);

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { signInWithGoogle, enterDemoMode, notify } = useApp();
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/onboarding');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (view === 'forgot') {
      if (!resetEmail.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
      notify('Password reset instructions prepared', 'success', `Check ${resetEmail} or continue with Google Sign-In.`);
      setView('login');
      return;
    }

    if (view === 'signup') {
      if (!fullName.trim() || !businessName.trim() || !email.includes('@') || phone.trim().length < 7) {
        setErrorMsg('Please enter your full name, business name, valid email, and phone number.');
        return;
      }
      if (password.length < 8) {
        setErrorMsg('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      enterDemoMode();
      navigate(
        `/onboarding?business=${encodeURIComponent(businessName)}&email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}`
      );
      return;
    }

    if (!email.includes('@') || password.length < 6) {
      setErrorMsg('Enter a valid email and password (minimum 6 characters).');
      return;
    }
    enterDemoMode();
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            AutomateAI
          </Link>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {view === 'signup'
              ? 'Create your organization and start your 5-day free trial'
              : view === 'forgot'
              ? 'Reset your workspace password'
              : 'Sign in to your AutomateAI workspace'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          {view !== 'forgot' && view !== 'verify' && (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors"
              >
                <span>Continue with Google (Cloud Sync)</span>
              </button>

              <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                <span>or with work email</span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              </div>
            </>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {view === 'verify' ? (
            <div className="text-center py-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h2 className="mt-3 text-base font-semibold">Email Verification Sent</h2>
              <p className="mt-1 text-xs text-slate-500">Verify your email to unlock full workspace access.</p>
              <button
                type="button"
                onClick={() => navigate('/onboarding')}
                className="mt-5 w-full py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg"
              >
                Continue to Onboarding
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {view === 'forgot' ? (
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-medium mb-1.5">
                    Account Email
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="founder@company.com"
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                    required
                  />
                </div>
              ) : (
                <>
                  {view === 'signup' && (
                    <>
                      <div>
                        <label htmlFor="auth-fullname" className="block text-xs font-medium mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="auth-fullname"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Priya Sharma"
                          className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="auth-business" className="block text-xs font-medium mb-1.5">
                          Business Name
                        </label>
                        <input
                          id="auth-business"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder="Kiran Growth Studio"
                          className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="auth-phone" className="block text-xs font-medium mb-1.5">
                          Phone Number
                        </label>
                        <input
                          id="auth-phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98201 44510"
                          className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                          required
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label htmlFor="auth-email" className="block text-xs font-medium mb-1.5">
                      Work Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-password" className="block text-xs font-medium mb-1.5">
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                      required
                    />
                  </div>
                  {view === 'signup' && (
                    <div>
                      <label htmlFor="auth-confirm" className="block text-xs font-medium mb-1.5">
                        Confirm Password
                      </label>
                      <input
                        id="auth-confirm"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                        required
                      />
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {view === 'signup'
                    ? 'Create Organization & Start Trial'
                    : view === 'forgot'
                    ? 'Send Reset Link'
                    : 'Sign In'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            {view === 'login' ? (
              <>
                <button type="button" onClick={() => setView('forgot')} className="hover:underline">
                  Forgot password?
                </button>
                <button type="button" onClick={() => setView('signup')} className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                  Start 5-day free trial
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setView('login')} className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Already have an account? Sign in
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              enterDemoMode();
              navigate('/app');
            }}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline"
          >
            Or explore the interactive demo workspace immediately
          </button>
        </div>
      </div>
    </div>
  );
}
