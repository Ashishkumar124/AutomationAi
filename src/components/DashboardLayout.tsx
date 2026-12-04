import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  Briefcase,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  GitBranch,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  Plug,
  Repeat,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getTrialDaysRemaining } from '../lib/plans';
import { BrandMark } from './BrandMark';

interface NavGroup {
  label: string;
  items: { label: string; to: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', to: '/app', icon: LayoutDashboard }],
  },
  {
    label: 'Customer Management',
    items: [
      { label: 'Leads', to: '/app/leads', icon: Users },
      { label: 'Contacts', to: '/app/contacts', icon: UserCheck },
      { label: 'Conversations', to: '/app/conversations', icon: Inbox },
      { label: 'CRM Pipeline', to: '/app/crm', icon: Briefcase },
    ],
  },
  {
    label: 'AI Automation',
    items: [
      { label: 'AI Assistants', to: '/app/assistants', icon: Bot },
      { label: 'WhatsApp Automation', to: '/app/whatsapp', icon: MessageSquare },
      { label: 'Email Assistant', to: '/app/email', icon: Mail },
      { label: 'Automation Workflows', to: '/app/workflows', icon: GitBranch },
      { label: 'Follow-up Campaigns', to: '/app/campaigns', icon: Repeat },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Appointments', to: '/app/appointments', icon: Calendar },
      { label: 'Tasks', to: '/app/tasks', icon: CheckSquare },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { label: 'Reports', to: '/app/reports', icon: BarChart3 },
      { label: 'AI Insights', to: '/app/insights', icon: Lightbulb },
    ],
  },
  {
    label: 'Settings',
    items: [
      { label: 'Integrations', to: '/app/integrations', icon: Plug },
      { label: 'Team Members', to: '/app/team', icon: Users },
      { label: 'Subscription', to: '/app/billing', icon: CreditCard },
      { label: 'Business Settings', to: '/app/settings', icon: Settings },
      { label: 'Help & Support', to: '/app/support', icon: HelpCircle },
    ],
  },
];

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    organization,
    isSuperAdmin,
    darkMode,
    toggleDarkMode,
    logout,
    user,
  } = useApp();

  const trialDays = organization?.trialEndsAt ? getTrialDaysRemaining(organization.trialEndsAt) : 5;

  const currentTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.to === pathname)?.label ||
    (pathname === '/admin' ? 'Super Admin' : 'Dashboard');

  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#070C1B] transition-all duration-150 shrink-0 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-200/85 dark:border-slate-800 flex items-center justify-between">
          {!collapsed && (
            <Link to="/" className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-slate-950 dark:text-white truncate">
              <BrandMark className="w-6 h-6 shrink-0" />
              <span className="truncate">AutomateAI</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav aria-label="Workspace sidebar" className="flex-1 overflow-y-auto p-3 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      title={item.label}
                      className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'sidebar-active-gradient text-blue-700 dark:text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/90 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600 dark:text-sky-300' : 'text-slate-400'}`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {isSuperAdmin && (
            <div>
              {!collapsed && (
                <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  Platform Control
                </p>
              )}
              <Link
                to="/admin"
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  pathname === '/admin'
                    ? 'sidebar-active-gradient text-blue-700 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/90 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white border border-transparent'
                }`}
              >
                <ShieldCheck className={`w-4 h-4 shrink-0 ${pathname === '/admin' ? 'text-blue-600 dark:text-sky-300' : 'text-slate-400'}`} />
                {!collapsed && <span>Super Admin</span>}
              </Link>
            </div>
          )}
        </nav>

        <div className="p-3 border-t border-slate-200/85 dark:border-slate-800">
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-68 bg-white dark:bg-[#070C1B] border-r border-slate-200 dark:border-slate-800 h-full flex flex-col">
            <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-950 dark:text-white">
                <BrandMark className="w-6 h-6" />
                <span>AutomateAI</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-5">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="px-2.5 mb-1.5 text-xs font-semibold text-slate-400">{group.label}</p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium ${
                            active
                              ? 'sidebar-active-gradient text-blue-700 dark:text-white'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
              {isSuperAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Super Admin</span>
                </Link>
              )}
            </nav>
          </div>
          <div className="flex-1 bg-slate-900/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#FAF9F6]/90 dark:bg-[#080E1F]/90 backdrop-blur-md border-b border-slate-200/85 dark:border-slate-800 px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline truncate">
                {organization?.name || 'Workspace'}
              </span>
              <span className="text-slate-400 dark:text-slate-600 hidden sm:inline">/</span>
              <h1 className="font-display font-semibold text-slate-950 dark:text-white truncate">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {organization?.subscriptionStatus === 'trialing' && (
              <span className="text-xs font-medium text-blue-700 dark:text-sky-300 hidden sm:inline whitespace-nowrap">
                5-Day Free Trial · {trialDays}d left
              </span>
            )}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {!user && (
              <Link
                to="/auth?mode=signup"
                className="px-3.5 py-2 text-xs font-semibold btn-gradient-primary rounded-lg whitespace-nowrap"
              >
                Create Account
              </Link>
            )}
          </div>
        </header>

        <main id="main-content" className="flex-1 p-6 overflow-y-auto">
          {organization?.suspended && pathname !== '/admin' ? (
            <div className="max-w-lg mx-auto mt-12 surface-luxury border-rose-500/40 rounded-2xl p-6 text-center">
              <h2 className="text-lg font-semibold text-rose-600 dark:text-rose-400">
                Organization Suspended
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                This organization is currently suspended. Contact platform support to reactivate access.
              </p>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
