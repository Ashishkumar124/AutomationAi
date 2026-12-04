import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { BrandMark } from './BrandMark';
import { useApp } from '../contexts/AppContext';

export function MarketingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const navItems = [
    { label: 'Features', to: '/features' },
    { label: 'Solutions', to: '/solutions' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'Integrations', to: '/integrations' },
    { label: 'Login', to: '/auth' },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-blue-700 focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 pt-3 px-4 sm:px-6 pointer-events-none">
        <div className="max-w-7xl mx-auto pointer-events-auto">
          <div className="h-14 px-4 sm:px-5 rounded-2xl bg-white/92 dark:bg-slate-900/90 backdrop-blur-md border border-slate-900/10 dark:border-slate-700/60 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.14)] flex items-center justify-between gap-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg"
            >
              <BrandMark className="w-7 h-7 shrink-0" />
              <span>AutomateAI</span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1.5 border-x border-slate-200/80 dark:border-slate-800 px-5 h-8"
            >
              {navItems.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                      active
                        ? 'text-blue-700 dark:text-sky-300 bg-blue-50/90 dark:bg-blue-950/60 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full bg-blue-600 dark:bg-sky-400"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/auth?mode=signup"
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl whitespace-nowrap shrink-0"
              >
                Start Free Trial
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <nav
              aria-label="Mobile navigation"
              className="md:hidden mt-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 shadow-xl space-y-1.5"
            >
              {navItems.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium ${
                      active
                        ? 'text-blue-700 bg-blue-50 dark:text-sky-300 dark:bg-blue-950/60 font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                to="/auth?mode=signup"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold btn-gradient-primary rounded-xl mt-2"
              >
                Start Free Trial
              </Link>
            </nav>
          )}
        </div>
      </header>
    </>
  );
}

export function MarketingFooter() {
  const { darkMode, toggleDarkMode } = useApp();

  return (
    <footer className="border-t border-slate-200/90 dark:border-slate-800 bg-[#F3F2EE] dark:bg-[#050914]">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-slate-950 dark:text-white">
            <BrandMark className="w-6 h-6" />
            <span>AutomateAI</span>
          </Link>
          <p className="mt-3.5 text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-relaxed">
            Your Business. Smarter. Faster. Automated. Built for growing service teams in India and worldwide.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">Platform</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/features" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Features</Link></li>
            <li><Link to="/solutions" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Industry Solutions</Link></li>
            <li><Link to="/pricing" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Pricing</Link></li>
            <li><Link to="/integrations" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Integrations</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">Company</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/about" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Contact Us</Link></li>
            <li><Link to="/help" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Help Center</Link></li>
            <li><Link to="/blog" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Blog</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">Legal</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/privacy" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Terms & Conditions</Link></li>
            <li><Link to="/refund" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Refund Policy</Link></li>
            <li><Link to="/cookies" className="hover:text-blue-700 dark:hover:text-sky-300 transition-colors">Cookie Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200/90 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>© 2026 AutomateAI Technologies. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <span>INR & Global Billing · GST Compliant Invoicing</span>
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
