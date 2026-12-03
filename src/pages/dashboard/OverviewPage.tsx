import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import {
  computeChannelBreakdown,
  computeDashboardMetrics,
  computeLeadTrendSeries,
  generateAiInsightsFromRecords,
} from '../../lib/analytics';

export function OverviewPage() {
  const {
    leads,
    deals,
    conversations,
    appointments,
    tasks,
    usage,
    activityLogs,
    organization,
  } = useApp();

  const metrics = computeDashboardMetrics({
    leads,
    deals,
    conversations,
    appointments,
    tasks,
    aiTasksCompleted: usage.aiRequests,
  });

  const leadTrend = computeLeadTrendSeries(leads);
  const channels = computeChannelBreakdown(leads);
  const insights = generateAiInsightsFromRecords({ leads, tasks, appointments });

  const appointmentStats = ['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((status) => ({
    status,
    count: appointments.filter((a) => a.status === status).length,
  }));

  const stageCounts = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won'].map((stage) => ({
    stage,
    count: leads.filter((l) => l.status === stage).length,
  }));

  const conversationChannels = ['WhatsApp', 'Website', 'Email', 'Instagram'].map((ch) => ({
    channel: ch,
    count: conversations.filter((c) => c.channel === ch).length,
  }));

  const cards = [
    { label: 'Total Leads', value: metrics.totalLeads.toLocaleString(), featured: false },
    { label: 'New Leads', value: metrics.newLeads.toLocaleString(), featured: false },
    { label: 'Converted Customers', value: metrics.convertedCustomers.toLocaleString(), featured: false },
    { label: 'Total Conversations', value: metrics.totalConversations.toLocaleString(), featured: false },
    { label: 'Appointments Booked', value: metrics.appointmentsBooked.toLocaleString(), featured: false },
    { label: 'Follow-ups Pending', value: metrics.followUpsPending.toLocaleString(), featured: false },
    { label: 'Estimated Revenue', value: `₹${metrics.estimatedRevenue.toLocaleString('en-IN')}`, featured: true },
    { label: 'AI Tasks Completed', value: metrics.aiTasksCompleted.toLocaleString(), featured: false },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            {organization?.name || 'Business'} Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Live workspace metrics computed from database records · Conversion rate{' '}
            <span className="font-semibold text-blue-700 dark:text-sky-300 tabular-nums">
              {metrics.conversionRate}%
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/app/leads"
            className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl whitespace-nowrap"
          >
            Add Lead
          </Link>
          <Link
            to="/app/workflows"
            className="px-4 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl hover:border-blue-500/40 transition-colors whitespace-nowrap"
          >
            Build Workflow
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards with Revenue Anchor Gradient */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card) =>
          card.featured ? (
            <div key={card.label} className="border-gradient-frame rounded-2xl">
              <div className="bg-obsidian-gradient text-white rounded-[15px] p-4 h-full flex flex-col justify-between">
                <p className="text-xs text-sky-200/85">{card.label}</p>
                <p className="mt-2 font-display text-2xl font-bold tabular-nums tracking-tight">
                  {card.value}
                </p>
              </div>
            </div>
          ) : (
            <div key={card.label} className="surface-luxury rounded-2xl p-4 flex flex-col justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">{card.label}</p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
                {card.value}
              </p>
            </div>
          )
        )}
      </div>

      {/* AI Insights Strip */}
      <div className="border-gradient-frame rounded-2xl">
        <div className="surface-luxury rounded-[15px] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">AI Workspace Insights</h3>
            <Link
              to="/app/insights"
              className="text-xs font-semibold text-blue-700 dark:text-sky-300 inline-flex items-center gap-1 hover:underline"
            >
              View details <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
            {insights.map((text, idx) => (
              <div
                key={idx}
                className="py-3 md:py-0 md:px-4 first:pt-0 md:first:pl-0 last:pb-0 md:last:pr-0 text-xs text-slate-600 dark:text-slate-200 leading-relaxed"
              >
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-luxury rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-4">1. Lead Generation Over Time</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={leadTrend}>
                <defs>
                  <linearGradient id="gradIndigoArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gradEmeraldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(59,130,246,0.28)', borderRadius: 12, color: '#f8fafc', fontSize: 12 }} />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="leads"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#gradIndigoArea)"
                  name="Total Leads"
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="converted"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#gradEmeraldArea)"
                  name="Converted"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-luxury rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-4">2. Sales Conversion Funnel</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageCounts} margin={{ bottom: 16, right: 8 }}>
                <defs>
                  <linearGradient id="gradIndigoBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1d4ed8" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis
                  dataKey="stage"
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={42}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(59,130,246,0.28)', borderRadius: 12, color: '#f8fafc', fontSize: 12 }} />
                <Bar isAnimationActive={false} dataKey="count" fill="url(#gradIndigoBar)" radius={[6, 6, 0, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Interactive Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="surface-luxury rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-4">3. Conversation Volume</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversationChannels} margin={{ bottom: 8 }}>
                <defs>
                  <linearGradient id="gradSkyBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0284c7" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="channel" interval={0} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(59,130,246,0.28)', borderRadius: 12, color: '#f8fafc', fontSize: 12 }} />
                <Bar isAnimationActive={false} dataKey="count" fill="url(#gradSkyBar)" radius={[6, 6, 0, 0]} name="Threads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-luxury rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-4">4. Channel Performance</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channels} margin={{ bottom: 12 }}>
                <defs>
                  <linearGradient id="gradVioletBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4338ca" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis
                  dataKey="channel"
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={36}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(59,130,246,0.28)', borderRadius: 12, color: '#f8fafc', fontSize: 12 }} />
                <Bar isAnimationActive={false} dataKey="count" fill="url(#gradVioletBar)" radius={[6, 6, 0, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-luxury rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-4">5. Appointment Statistics</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointmentStats} margin={{ bottom: 8 }}>
                <defs>
                  <linearGradient id="gradEmeraldBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="status" interval={0} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(59,130,246,0.28)', borderRadius: 12, color: '#f8fafc', fontSize: 12 }} />
                <Bar isAnimationActive={false} dataKey="count" fill="url(#gradEmeraldBar)" radius={[6, 6, 0, 0]} name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity & Upcoming Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-luxury rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-3">Recent Automation & Team Activity</h3>
          {activityLogs.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">No activity logged yet. Add a lead or run a workflow to begin.</p>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 text-sm">
              {activityLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">{log.action}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{log.detail}</p>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0 font-mono tabular-nums">
                    {log.createdAt.slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-luxury rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Upcoming Appointments</h3>
            <Link to="/app/appointments" className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline">
              Manage schedule
            </Link>
          </div>
          {appointments.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">No appointments booked yet.</p>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 text-sm">
              {appointments.slice(0, 5).map((appt) => (
                <div key={appt.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">{appt.customerName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{appt.serviceName}</p>
                  </div>
                  <div className="text-right text-xs font-mono shrink-0 tabular-nums text-slate-700 dark:text-slate-200">
                    <p>{appt.date} · {appt.timeSlot}</p>
                    <p className="text-slate-500 dark:text-slate-400">{appt.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
