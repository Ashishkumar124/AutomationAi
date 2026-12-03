import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { BrandMark } from '../components/BrandMark';
import { ResilientImage } from '../components/ResilientImage';

type AuthView = 'login' | 'signup' | 'forgot' | 'verify';

const AUTH_GALLERY_IMAGE = '/src/assets/images/auth_cream_gallery_1796278533520.jpg';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialView: AuthView =
    searchParams.get('verify') === '1'
      ? 'verify'
      : searchParams.get('mode') === 'signup'
      ? 'signup'
      : 'login';
  const [view, setView] = useState<AuthView>(initialView);

  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    user,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    reloadUser,
    notify,
  } = useApp();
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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (view === 'forgot') {
      if (!resetEmail.includes('@')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
      setLoading(true);
      try {
        await sendPasswordReset(resetEmail);
        setView('login');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to send password reset email.');
      } finally {
        setLoading(false);
      }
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
      setLoading(true);
      try {
        await signUpWithEmail(fullName, email, password);
        setView('verify');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to create account.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.includes('@') || password.length < 6) {
      setErrorMsg('Enter a valid email and password (minimum 6 characters).');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmail(email, password);
      const verified = await reloadUser();
      if (!verified) {
        setView('verify');
        return;
      }
      navigate('/app');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckVerified = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const verified = await reloadUser();
      if (verified) {
        const params = new URLSearchParams();
        if (businessName.trim()) params.set('business', businessName.trim());
        if (email.trim() || user?.email) params.set('email', email.trim() || user?.email || '');
        if (phone.trim()) params.set('phone', phone.trim());
        const suffix = params.toString() ? `?${params.toString()}` : '';
        navigate(`/onboarding${suffix}`);
      } else {
        setErrorMsg('Your email is not verified yet. Please click the verification link in your inbox, then check again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400';

  return (
    <div className="min-h-screen bg-luxury-hero-wash grid grid-cols-1 lg:grid-cols-12 text-slate-900 dark:text-slate-100">
      {/* Architectural Left Visual Column */}
      <aside className="hidden lg:block lg:col-span-5 p-6 lg:h-screen lg:sticky lg:top-0">
        <div className="border-gradient-frame rounded-2xl h-full">
          <div className="relative rounded-[15px] overflow-hidden bg-obsidian-gradient h-full">
            <ResilientImage
              src={AUTH_GALLERY_IMAGE}
              alt="AutomateAI bright stone and navy architectural gallery atrium"
              fallbackTitle="AutomateAI Cloud Workspace"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-900/35 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 text-white space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verified Multi-Tenant Workspace Isolation</span>
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-balance leading-tight">
                Your Business. Smarter. Faster. Automated.
              </h2>
              <p className="text-sm text-slate-200/90 max-w-md leading-relaxed">
                Unify WhatsApp Cloud conversations, AI support assistants, CRM deal pipelines, and conflict-free scheduling under one roof.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Authentication Column */}
      <div className="lg:col-span-7 flex flex-col justify-center py-12 px-6">
        <div className="max-w-md w-full mx-auto">
          <div className="mb-7">
            <Link to="/" className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-slate-950 dark:text-white mb-6">
              <BrandMark className="w-7 h-7" />
              <span>AutomateAI</span>
            </Link>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
              {view === 'signup'
                ? 'Start your 5-day free trial'
                : view === 'forgot'
                ? 'Reset workspace password'
                : view === 'verify'
                ? 'Verify your email address'
                : 'Sign in to AutomateAI'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {view === 'signup'
                ? 'Create your verified account to launch your isolated business workspace.'
                : view === 'forgot'
                ? 'We will send a password reset link to your registered email.'
                : view === 'verify'
                ? 'Complete email verification before accessing your database workspace.'
                : 'Access your CRM leads, AI assistants, and automation workflows.'}
            </p>
          </div>

          <div className="border-gradient-frame rounded-2xl">
            <div className="surface-luxury rounded-[15px] p-6 sm:p-7">
              {view !== 'forgot' && view !== 'verify' && (
                <>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 px-4 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-800 dark:text-white bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors"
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
                <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
                  {errorMsg}
                </div>
              )}

              {view === 'verify' ? (
                <div className="text-center py-4 space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h2 className="text-base font-semibold text-slate-950 dark:text-white">Email Verification Required</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    We sent a verification link to <span className="font-semibold text-slate-950 dark:text-white">{email || user?.email || 'your email'}</span>. Verify your email to unlock workspace access.
                  </p>
                  <div className="pt-2 space-y-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleCheckVerified}
                      className="w-full py-2.5 btn-gradient-primary text-sm font-semibold rounded-xl"
                    >
                      {loading ? 'Checking...' : 'I Have Verified — Continue'}
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={async () => {
                        try {
                          await resendVerificationEmail();
                        } catch (err) {
                          notify('Could not resend email', 'error', err instanceof Error ? err.message : undefined);
                        }
                      }}
                      className="w-full py-2 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Resend Verification Email
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  {view === 'forgot' ? (
                    <div>
                      <label htmlFor="reset-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                        Account Email
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@company.com"
                        className={inputClass}
                        required
                      />
                    </div>
                  ) : (
                    <>
                      {view === 'signup' && (
                        <>
                          <div>
                            <label htmlFor="auth-fullname" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                              Full Name
                            </label>
                            <input
                              id="auth-fullname"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              placeholder="Your full name"
                              className={inputClass}
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor="auth-business" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                              Business Name
                            </label>
                            <input
                              id="auth-business"
                              value={businessName}
                              onChange={(e) => setBusinessName(e.target.value)}
                              placeholder="Your company name"
                              className={inputClass}
                              required
                            />
                          </div>
                          <div>
                            <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                              Phone Number
                            </label>
                            <input
                              id="auth-phone"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+91 90000 00000"
                              className={inputClass}
                              required
                            />
                          </div>
                        </>
                      )}
                      <div>
                        <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          Work Email
                        </label>
                        <input
                          id="auth-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          className={inputClass}
                          required
                        />
                      </div>
                      <div>
                        <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                          Password
                        </label>
                        <input
                          id="auth-password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className={inputClass}
                          required
                        />
                      </div>
                      {view === 'signup' && (
                        <div>
                          <label htmlFor="auth-confirm" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                            Confirm Password
                          </label>
                          <input
                            id="auth-confirm"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            className={inputClass}
                            required
                          />
                        </div>
                      )}
                    </>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 btn-gradient-primary text-sm font-semibold rounded-xl flex items-center justify-center gap-2"
                  >
                    <span>
                      {loading
                        ? 'Please wait...'
                        : view === 'signup'
                        ? 'Create Organization & Start Trial'
                        : view === 'forgot'
                        ? 'Send Reset Link'
                        : 'Sign In'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                {view === 'login' ? (
                  <>
                    <button type="button" onClick={() => setView('forgot')} className="hover:text-slate-950 dark:hover:text-white hover:underline">
                      Forgot password?
                    </button>
                    <button type="button" onClick={() => setView('signup')} className="font-semibold text-blue-700 dark:text-sky-300 hover:underline">
                      Start 5-day free trial
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setView('login')} className="font-semibold text-blue-700 dark:text-sky-300 hover:underline">
                    Already have an account? Sign in
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
