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
    { label: 'Total Leads', value: metrics.totalLeads.toLocaleString() },
    { label: 'New Leads', value: metrics.newLeads.toLocaleString() },
    { label: 'Converted Customers', value: metrics.convertedCustomers.toLocaleString() },
    { label: 'Total Conversations', value: metrics.totalConversations.toLocaleString() },
    { label: 'Appointments Booked', value: metrics.appointmentsBooked.toLocaleString() },
    { label: 'Follow-ups Pending', value: metrics.followUpsPending.toLocaleString() },
    { label: 'Estimated Revenue', value: `₹${metrics.estimatedRevenue.toLocaleString('en-IN')}` },
    { label: 'AI Tasks Completed', value: metrics.aiTasksCompleted.toLocaleString() },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">{organization?.name || 'Business'} Overview</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live workspace metrics computed from database records · Conversion rate {metrics.conversionRate}%
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/app/leads"
            className="px-3.5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
          >
            Add Lead
          </Link>
          <Link
            to="/app/workflows"
            className="px-3.5 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Build Workflow
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{card.label}</p>
            <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* AI Insights Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">AI Workspace Insights</h3>
          <Link to="/app/insights" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
            View details <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {insights.map((text, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
            >
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">1. Lead Generation Over Time</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={leadTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="leads" stroke="#4f46e5" fill="#e0e7ff" name="Total Leads" />
                <Area type="monotone" dataKey="converted" stroke="#059669" fill="#d1fae5" name="Converted" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">2. Sales Conversion Funnel</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageCounts} margin={{ bottom: 16, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="stage"
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={42}
                  tick={{ fontSize: 10 }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Interactive Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">3. Conversation Volume</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversationChannels} margin={{ bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="channel" interval={0} tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0284c7" radius={[4, 4, 0, 0]} name="Threads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">4. Channel Performance</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channels} margin={{ bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="channel" interval={0} angle={-12} textAnchor="end" height={36} tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">5. Appointment Statistics</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointmentStats} margin={{ bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" interval={0} tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#059669" radius={[4, 4, 0, 0]} name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity & Upcoming Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-3">Recent Automation & Team Activity</h3>
          {activityLogs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No activity logged yet. Add a lead or run a workflow to begin.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {activityLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-2.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">{log.action}</p>
                    <p className="text-xs text-slate-500">{log.detail}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 font-mono">
                    {log.createdAt.slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">Upcoming Appointments</h3>
            <Link to="/app/appointments" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Manage schedule
            </Link>
          </div>
          {appointments.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No appointments booked yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {appointments.slice(0, 5).map((appt) => (
                <div key={appt.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">{appt.customerName}</p>
                    <p className="text-xs text-slate-500">{appt.serviceName}</p>
                  </div>
                  <div className="text-right text-xs font-mono shrink-0">
                    <p>{appt.date} · {appt.timeSlot}</p>
                    <p className="text-slate-500">{appt.status}</p>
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
