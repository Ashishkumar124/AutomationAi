import { useState } from 'react';
import { Check, Plug, ShieldAlert } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { calculateBillingTotals, checkPlanLimit, getTrialDaysRemaining, PLAN_LIST, PLANS } from '../../lib/plans';
import type { IntegrationProvider, OrgRole, PlanId } from '../../types/saas';

const INTEGRATION_LABELS: Record<IntegrationProvider, { name: string; desc: string }> = {
  whatsapp: { name: 'WhatsApp Business Cloud API', desc: 'Official Meta Cloud API messaging & template automation.' },
  openai: { name: 'OpenAI', desc: 'Optional secondary LLM provider alongside server-side Gemini.' },
  google_calendar: { name: 'Google Calendar', desc: 'Sync booked consultations and prevent double bookings.' },
  smtp: { name: 'Gmail / SMTP', desc: 'Custom domain SMTP email dispatch.' },
  resend: { name: 'Resend', desc: 'High-deliverability transactional email API.' },
  razorpay: { name: 'Razorpay', desc: 'Indian INR billing (UPI, Cards, Netbanking) with GST support.' },
  stripe: { name: 'Stripe', desc: 'International USD / EUR card subscriptions and webhooks.' },
  facebook_leads: { name: 'Facebook Lead Ads', desc: 'Instant webhook capture from Meta Lead Forms.' },
  google_sheets: { name: 'Google Sheets', desc: 'Structured lead export & spreadsheet sync.' },
  webhooks: { name: 'Custom Webhooks', desc: 'Signed JSON webhooks for external ERP/CRM events.' },
};

export function IntegrationsPage() {
  const { integrations, testIntegrationConnection } = useApp();

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold">Integrations Center</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Connection statuses reflect real server-side credential checks. Integrations remain disconnected until verified.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrations.map((item) => {
          const meta = INTEGRATION_LABELS[item.provider];
          return (
            <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Plug className="w-4 h-4" />
                  </div>
                  <span className={`text-xs font-semibold ${item.connected ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {item.connected ? 'Connected' : 'Credentials Required'}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold">{meta.name}</h3>
                <p className="mt-1 text-xs text-slate-500">{meta.desc}</p>
                <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5">
                  {item.configSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => testIntegrationConnection(item.provider)}
                className="mt-4 w-full py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Test Connection
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TeamPage() {
  const { members, inviteMember, updateMemberRole } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<OrgRole>('agent');

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@')) return;
    await inviteMember({ name: name.trim(), email: email.trim(), role });
    setName('');
    setEmail('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h2 className="font-display text-xl font-bold">Team Members & Role Permissions</h2>
      <form onSubmit={handleInvite} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap gap-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Member name" aria-label="Member name" className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="member@company.com" aria-label="Member email" className="flex-1 min-w-[180px] px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
        <select value={role} onChange={(e) => setRole(e.target.value as OrgRole)} aria-label="Member role" className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="agent">Agent</option>
          <option value="viewer">Viewer</option>
        </select>
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg">
          Invite Member
        </button>
      </form>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">Name</th>
              <th className="py-3 px-4 font-semibold">Email</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {members.map((m) => (
              <tr key={m.id}>
                <td className="py-3 px-4 font-semibold">{m.name}</td>
                <td className="py-3 px-4">{m.email}</td>
                <td className="py-3 px-4 uppercase font-mono text-slate-500">{m.status}</td>
                <td className="py-3 px-4">
                  <select
                    aria-label={`Role for ${m.name}`}
                    value={m.role}
                    disabled={m.role === 'owner'}
                    onChange={(e) => updateMemberRole(m.id, e.target.value as OrgRole)}
                    className="px-2 py-1 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="owner">Owner</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="agent">Agent</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function BillingPage() {
  const { organization, changePlan, usage, invoices, getAuthHeaders, notify } = useApp();
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');

  const currentPlanId: PlanId = organization?.planId || 'professional';
  const currentPlan = PLANS[currentPlanId];
  const trialDays = organization?.trialEndsAt ? getTrialDaysRemaining(organization.trialEndsAt) : 5;
  const billingTotals = calculateBillingTotals(currentPlanId, cycle, organization?.country || 'India');

  const usageRows: { key: keyof typeof usage; label: string; value: number }[] = [
    { key: 'aiRequests', label: 'AI Tasks', value: usage.aiRequests },
    { key: 'messagesSent', label: 'Messages Sent', value: usage.messagesSent },
    { key: 'leadsCount', label: 'CRM Leads', value: usage.leadsCount },
    { key: 'workflowRuns', label: 'Workflow Runs', value: usage.workflowRuns },
    { key: 'teamSeats', label: 'Team Seats', value: usage.teamSeats },
  ];

  const handleCheckout = async (planId: PlanId, provider: 'razorpay' | 'stripe') => {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/billing/create-order', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        planId,
        cycle,
        country: organization?.country || 'India',
        provider,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(`${provider} gateway notice`, 'info', data.error);
      return;
    }
    await changePlan(planId);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Current Subscription</p>
          <h2 className="font-display text-xl font-bold mt-0.5">
            {currentPlan.name} Plan · {organization?.subscriptionStatus === 'trialing' ? `5-Day Free Trial (${trialDays}d left)` : 'Active'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Total with {billingTotals.taxRateLabel}: ₹{billingTotals.totalInr.toLocaleString('en-IN')} / {cycle === 'annual' ? 'year' : 'month'}
          </p>
        </div>
        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
          <button type="button" onClick={() => setCycle('monthly')} className={`px-3 py-1.5 text-xs font-semibold rounded ${cycle === 'monthly' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'}`}>Monthly</button>
          <button type="button" onClick={() => setCycle('annual')} className={`px-3 py-1.5 text-xs font-semibold rounded ${cycle === 'annual' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'}`}>Annual</button>
        </div>
      </div>

      {/* Usage Meters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold">Plan Quota & Usage Monitoring</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {usageRows.map((row) => {
            const check = checkPlanLimit(currentPlanId, row.key, row.value);
            return (
              <div key={row.key} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-xs font-medium">
                  <span>{row.label}</span>
                  <span className="font-mono tabular-nums">{row.value} / {check.limit.toLocaleString()}</span>
                </div>
                <div className="mt-2 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${check.nearLimit ? 'bg-amber-500' : 'bg-indigo-600'}`}
                    style={{ width: `${check.percentUsed}%` }}
                  />
                </div>
                {check.nearLimit && (
                  <p className="mt-1.5 text-xs text-amber-600 font-medium">Approaching plan limit ({check.percentUsed}%)</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Plan Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PLAN_LIST.map((p) => {
          const isCurrent = p.id === currentPlanId;
          const price = cycle === 'annual' ? p.annualMonthlyPriceInr : p.monthlyPriceInr;
          return (
            <div key={p.id} className={`bg-white dark:bg-slate-900 border rounded-xl p-5 flex flex-col justify-between ${isCurrent ? 'border-indigo-600' : 'border-slate-200 dark:border-slate-800'}`}>
              <div>
                <h3 className="font-display text-base font-bold">{p.name}</h3>
                <p className="mt-2 font-display text-2xl font-bold tabular-nums">₹{price.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span></p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => changePlan(p.id)}
                  className="w-full py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800"
                >
                  {isCurrent ? 'Current Plan' : 'Switch Plan'}
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={() => handleCheckout(p.id, 'razorpay')} className="py-1.5 text-xs border border-slate-200 dark:border-slate-800 rounded">
                    Razorpay
                  </button>
                  <button type="button" onClick={() => handleCheckout(p.id, 'stripe')} className="py-1.5 text-xs border border-slate-200 dark:border-slate-800 rounded">
                    Stripe
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Invoices */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-3">Billing History & Invoices</h3>
        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          {invoices.map((inv) => (
            <div key={inv.id} className="py-2.5 flex items-center justify-between">
              <div>
                <p className="font-semibold">{inv.periodLabel}</p>
                <p className="text-slate-500">{inv.provider} · {inv.planId.toUpperCase()}</p>
              </div>
              <span className="font-mono tabular-nums font-semibold">₹{inv.totalInr.toLocaleString('en-IN')} · {inv.status.toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BusinessSettingsPage() {
  const { organization, updateOrganization } = useApp();
  const [name, setName] = useState(organization?.name || '');
  const [timezone, setTimezone] = useState(organization?.timezone || 'Asia/Kolkata');
  const [workingHours, setWorkingHours] = useState(organization?.workingHours || 'Mon–Sat, 09:30 – 18:30 IST');
  const [website, setWebsite] = useState(organization?.website || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateOrganization({ name, timezone, workingHours, website });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <h2 className="font-display text-xl font-bold">Business Settings</h2>
      <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div>
          <label htmlFor="bs-name" className="block text-xs font-medium mb-1">Organization Name</label>
          <input id="bs-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
        </div>
        <div>
          <label htmlFor="bs-web" className="block text-xs font-medium mb-1">Website</label>
          <input id="bs-web" value={website} onChange={(e) => setWebsite(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
        </div>
        <div>
          <label htmlFor="bs-tz" className="block text-xs font-medium mb-1">Time Zone</label>
          <select id="bs-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
            <option>Asia/Kolkata</option>
            <option>America/New_York</option>
            <option>Europe/London</option>
            <option>Asia/Dubai</option>
          </select>
        </div>
        <div>
          <label htmlFor="bs-hours" className="block text-xs font-medium mb-1">Working Hours</label>
          <input id="bs-hours" value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
        </div>
        <button type="submit" className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg">
          Save Business Settings
        </button>
      </form>
    </div>
  );
}

export function SupportPage() {
  const { supportTickets, createSupportTicket } = useApp();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    await createSupportTicket({ subject, message, priority });
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="font-display text-xl font-bold">Help & Support Tickets</h2>
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ticket subject" aria-label="Ticket subject" className="sm:col-span-2 px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
          <select value={priority} onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')} aria-label="Priority" className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>
        <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your technical question or billing request..." aria-label="Ticket description" className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg">Submit Support Ticket</button>
      </form>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {supportTickets.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between gap-4 text-xs">
            <div>
              <p className="font-semibold text-sm">{t.subject}</p>
              <p className="text-slate-500 mt-0.5">{t.message}</p>
            </div>
            <span className="font-mono uppercase text-slate-600 dark:text-slate-300 shrink-0">{t.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SuperAdminPage() {
  const {
    isSuperAdmin,
    allOrganizations,
    toggleOrgSuspension,
    supportTickets,
    updateTicketStatus,
    announcements,
    addAnnouncement,
    usage,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'organizations' | 'tickets' | 'announcements'>('overview');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  if (!isSuperAdmin) {
    return (
      <div className="max-w-lg mx-auto mt-12 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 rounded-xl p-6 text-center">
        <ShieldAlert className="w-8 h-8 text-rose-600 mx-auto" />
        <h2 className="mt-3 text-lg font-bold">Super Admin Access Restricted</h2>
        <p className="mt-1 text-xs text-slate-500">
          Authorized platform administrator verification is required to view this console.
        </p>
      </div>
    );
  }

  const activeSubs = allOrganizations.filter((o) => o.subscriptionStatus === 'active').length;
  const trialAccounts = allOrganizations.filter((o) => o.subscriptionStatus === 'trialing').length;
  const mrr = allOrganizations
    .filter((o) => o.subscriptionStatus === 'active' && !o.suspended)
    .reduce((sum, o) => sum + PLANS[o.planId].monthlyPriceInr, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Super Admin Control Plane</h2>
          <p className="text-xs text-slate-500 mt-0.5">Platform-wide multi-tenant oversight, subscriptions, and support</p>
        </div>
        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          {(['overview', 'organizations', 'tickets', 'announcements'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 text-xs font-semibold rounded capitalize ${
                tab === t ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">Active Organizations</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{allOrganizations.length}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">Paid Subscriptions</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{activeSubs}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">Trial Accounts</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{trialAccounts}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">Monthly Recurring Revenue</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">₹{mrr.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">Platform AI Requests</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{usage.aiRequests}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">Automation Executions</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">{usage.workflowRuns}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500">Open Support Tickets</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums">
              {supportTickets.filter((t) => t.status !== 'resolved').length}
            </p>
          </div>
        </div>
      )}

      {tab === 'organizations' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Organization</th>
                <th className="py-3 px-4 font-semibold">Industry & Region</th>
                <th className="py-3 px-4 font-semibold">Plan</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {allOrganizations.map((org) => (
                <tr key={org.id}>
                  <td className="py-3 px-4">
                    <p className="font-semibold">{org.name}</p>
                    <p className="text-slate-500">{org.email}</p>
                  </td>
                  <td className="py-3 px-4">{org.industry} · {org.country}</td>
                  <td className="py-3 px-4 uppercase font-mono">{org.planId}</td>
                  <td className="py-3 px-4">
                    <span className={org.suspended ? 'text-rose-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                      {org.suspended ? 'SUSPENDED' : org.subscriptionStatus.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleOrgSuspension(org.id, !org.suspended)}
                      className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg font-semibold"
                    >
                      {org.suspended ? 'Activate' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'tickets' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
          {supportTickets.map((t) => (
            <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-semibold text-sm">{t.subject}</p>
                <p className="text-slate-500">{t.orgName} ({t.userEmail}) · Priority: {t.priority}</p>
              </div>
              <select
                aria-label={`Ticket status for ${t.subject}`}
                value={t.status}
                onChange={(e) => updateTicketStatus(t.id, e.target.value as 'open' | 'in_progress' | 'resolved')}
                className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!annTitle.trim() || !annBody.trim()) return;
              await addAnnouncement({ title: annTitle, body: annBody });
              setAnnTitle('');
              setAnnBody('');
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold">Publish Platform Announcement</h3>
            <input value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement title" aria-label="Announcement title" className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
            <textarea rows={3} value={annBody} onChange={(e) => setAnnBody(e.target.value)} placeholder="Announcement details..." aria-label="Announcement body" className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg">Publish</button>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold">Active Announcements</h3>
            {announcements.map((a) => (
              <div key={a.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <p className="font-semibold">{a.title}</p>
                <p className="mt-1 text-slate-600 dark:text-slate-400">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
