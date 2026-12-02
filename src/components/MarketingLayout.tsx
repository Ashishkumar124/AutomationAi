import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export function MarketingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const navItems = [
    { label: 'Features', to: '/features' },
    { label: 'Solutions', to: '/solutions' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'Integrations', to: '/integrations' },
    { label: 'Resources', to: '/help' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          AutomateAI
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                pathname === item.to
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/auth"
            className="text-sm font-medium whitespace-nowrap shrink-0 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            Login
          </Link>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/auth?mode=signup"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Start Free Trial
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-6 py-4 space-y-3">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/auth"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Login
          </Link>
          <Link
            to="/auth?mode=signup"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg"
          >
            Start Free Trial
          </Link>
        </div>
      )}
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 md:col-span-2">
          <Link to="/" className="font-display text-lg font-bold text-slate-900 dark:text-white">
            AutomateAI
          </Link>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-relaxed">
            Your Business. Smarter. Faster. Automated. Built for Indian and international service teams.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">Platform</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/features" className="hover:text-slate-900 dark:hover:text-white">Features</Link></li>
            <li><Link to="/solutions" className="hover:text-slate-900 dark:hover:text-white">Industry Solutions</Link></li>
            <li><Link to="/pricing" className="hover:text-slate-900 dark:hover:text-white">Pricing</Link></li>
            <li><Link to="/integrations" className="hover:text-slate-900 dark:hover:text-white">Integrations</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">Company</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/about" className="hover:text-slate-900 dark:hover:text-white">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">Contact Us</Link></li>
            <li><Link to="/help" className="hover:text-slate-900 dark:hover:text-white">Help Center</Link></li>
            <li><Link to="/blog" className="hover:text-slate-900 dark:hover:text-white">Blog</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">Legal</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-slate-900 dark:hover:text-white">Terms & Conditions</Link></li>
            <li><Link to="/refund" className="hover:text-slate-900 dark:hover:text-white">Refund Policy</Link></li>
            <li><Link to="/cookies" className="hover:text-slate-900 dark:hover:text-white">Cookie Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>© 2026 AutomateAI Technologies. All rights reserved.</span>
          <span>INR & Global Billing · GST Compliant Invoicing</span>
        </div>
      </div>
    </footer>
  );
}
