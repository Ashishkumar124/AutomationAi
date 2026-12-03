import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../../contexts/AppContext';
import {
  computeChannelBreakdown,
  computeDashboardMetrics,
  exportLeadsToCsv,
  generateAiInsightsFromRecords,
} from '../../lib/analytics';

export function ReportsPage() {
  const { leads, deals, conversations, appointments, tasks, usage, organization, incrementAiUsage, getAuthHeaders, notify } = useApp();
  const [dateRange, setDateRange] = useState('Last 30 days');
  const [aiReport, setAiReport] = useState<{ summary: string; recommendations: string[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const metrics = computeDashboardMetrics({
    leads,
    deals,
    conversations,
    appointments,
    tasks,
    aiTasksCompleted: usage.aiRequests,
  });

  const channelData = computeChannelBreakdown(leads);

  const handleGenerateAiReport = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/ai/report', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: organization?.planId || 'professional',
          currentAiUsage: usage.aiRequests,
          businessName: organization?.name || 'AutomateAI Workspace',
          dateRangeLabel: dateRange,
          metricsSummary: {
            totalLeads: metrics.totalLeads,
            newLeads: metrics.newLeads,
            convertedCustomers: metrics.convertedCustomers,
            conversionRatePercent: metrics.conversionRate,
            totalConversations: metrics.totalConversations,
            appointmentsBooked: metrics.appointmentsBooked,
            followUpsPending: metrics.followUpsPending,
            estimatedPipelineRevenueInr: metrics.estimatedRevenue,
            topChannel: channelData[0]?.channel || 'None',
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('AI Report error', 'error', data.error);
        return;
      }
      incrementAiUsage();
      setAiReport(data);
      notify('Executive AI report generated from live database records', 'success');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCsv = () => {
    const csv = exportLeadsToCsv(leads);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automateai-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">Business Analytics & AI Reports</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Grounded strictly in verified database records
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Report date filter"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 text-xs surface-luxury text-slate-900 dark:text-white rounded-xl"
          >
            <option>Today</option>
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>This month</option>
            <option>Last month</option>
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl hover:border-blue-500/40"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl hover:border-blue-500/40"
          >
            <Printer className="w-3.5 h-3.5" /> Export PDF
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateAiReport}
            className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl"
          >
            {loading ? 'Analyzing...' : 'Generate AI Report'}
          </button>
        </div>
      </div>

      {aiReport && (
        <div className="border-gradient-frame rounded-2xl">
          <div className="surface-luxury rounded-[15px] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-blue-700 dark:text-sky-300">
              AI Executive Summary ({dateRange})
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{aiReport.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 pt-2">
              {aiReport.recommendations.map((rec, i) => (
                <div key={i} className="py-2.5 md:py-0 md:px-4 first:pl-0 last:pr-0 text-xs text-slate-600 dark:text-slate-200">
                  <span className="font-semibold text-slate-950 dark:text-white">Action 0{i + 1}:</span> {rec}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="surface-luxury rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Lead Conversion Rate</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">{metrics.conversionRate}%</p>
        </div>
        <div className="bg-obsidian-gradient text-white rounded-2xl p-4">
          <p className="text-xs text-sky-200/85">Pipeline Value</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">₹{metrics.estimatedRevenue.toLocaleString('en-IN')}</p>
        </div>
        <div className="surface-luxury rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Appointments Booked</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">{metrics.appointmentsBooked}</p>
        </div>
        <div className="surface-luxury rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">AI Tasks Completed</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">{metrics.aiTasksCompleted}</p>
        </div>
      </div>

      <div className="surface-luxury rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-4">Leads by Acquisition Channel</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={channelData}>
              <defs>
                <linearGradient id="gradReportChannel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1d4ed8" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
              <XAxis dataKey="channel" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(59,130,246,0.28)', borderRadius: 12, color: '#f8fafc', fontSize: 12 }} />
              <Bar isAnimationActive={false} dataKey="count" fill="url(#gradReportChannel)" radius={[6, 6, 0, 0]} name="Leads" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function InsightsPage() {
  const { leads, tasks, appointments } = useApp();
  const insights = generateAiInsightsFromRecords({ leads, tasks, appointments });

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">AI Operational Insights</h2>
      <p className="text-xs text-slate-500 dark:text-slate-400">Real-time observations derived directly from your CRM, tasks, and calendar.</p>
      <div className="space-y-3">
        {insights.map((ins, i) => (
          <div key={i} className="surface-luxury rounded-2xl p-5 text-sm text-slate-700 dark:text-slate-200">
            {ins}
          </div>
        ))}
      </div>
    </div>
  );
}
