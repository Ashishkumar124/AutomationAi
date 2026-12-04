import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatFirebaseAuthError } from '../lib/authErrors';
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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    user,
    authReady,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    reloadUser,
    notify,
  } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (authReady && user && user.emailVerified) {
      navigate('/app', { replace: true });
    }
  }, [authReady, user, navigate]);

  const switchView = (next: AuthView) => {
    setErrorMsg('');
    setView(next);
  };

  const getHostName = () => (typeof window !== 'undefined' ? window.location.hostname : undefined);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/app');
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, getHostName()).message);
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
        switchView('login');
      } catch (err) {
        setErrorMsg(formatFirebaseAuthError(err, getHostName()).message);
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
        switchView('verify');
      } catch (err) {
        setErrorMsg(formatFirebaseAuthError(err, getHostName()).message);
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
        switchView('verify');
        return;
      }
      navigate('/app');
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err, getHostName()).message);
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-slate-950 focus:text-white focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>
      {/* Architectural Left Visual Column */}
      <aside className="hidden lg:block lg:col-span-5 p-6 lg:h-screen lg:sticky lg:top-0">
        <div className="border-gradient-frame rounded-2xl h-full">
          <div className="relative rounded-[15px] overflow-hidden bg-obsidian-gradient h-full">
            <ResilientImage
              src={AUTH_GALLERY_IMAGE}
              alt="AutomateAI bright stone and navy architectural gallery atrium"
              fallbackTitle="AutomateAI Cloud Workspace"
              loading="eager"
              fetchPriority="high"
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
      <main id="main-content" className="lg:col-span-7 flex flex-col justify-center py-12 px-6">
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
                    className="w-full py-2.5 px-4 min-h-[44px] border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2.5 shadow-sm transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z" />
                      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                  <p className="mt-1.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
                    Recommended · Instant verified sign-in
                  </p>

                  <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
                    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                    <span>or with work email</span>
                    <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                  </div>
                </>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 text-xs text-rose-700 dark:text-rose-200"
                >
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
                        <div className="relative">
                          <input
                            id="auth-password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            className={`${inputClass} pr-10`}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {view === 'signup' && (
                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            Minimum 8 characters for strong workspace security.
                          </p>
                        )}
                      </div>
                      {view === 'signup' && (
                        <div>
                          <label htmlFor="auth-confirm" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                            Confirm Password
                          </label>
                          <div className="relative">
                            <input
                              id="auth-confirm"
                              type={showConfirmPassword ? 'text' : 'password'}
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Re-enter password"
                              className={`${inputClass} pr-10`}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword((prev) => !prev)}
                              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                            >
                              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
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
                    <button type="button" onClick={() => switchView('forgot')} className="hover:text-slate-950 dark:hover:text-white hover:underline">
                      Forgot password?
                    </button>
                    <button type="button" onClick={() => switchView('signup')} className="font-semibold text-blue-700 dark:text-sky-300 hover:underline">
                      Start 5-day free trial
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => switchView('login')} className="font-semibold text-blue-700 dark:text-sky-300 hover:underline">
                    Already have an account? Sign in
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
