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
          <h2 className="font-display text-xl font-bold">Business Analytics & AI Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Grounded strictly in verified database records
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Report date filter"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900"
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
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg"
          >
            <Printer className="w-3.5 h-3.5" /> Export PDF
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateAiReport}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
          >
            {loading ? 'Analyzing...' : 'Generate AI Report'}
          </button>
        </div>
      </div>

      {aiReport && (
        <div className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            AI Executive Summary ({dateRange})
          </h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{aiReport.summary}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            {aiReport.recommendations.map((rec, i) => (
              <div key={i} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-semibold">Action 0{i + 1}:</span> {rec}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Lead Conversion Rate</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">{metrics.conversionRate}%</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pipeline Value</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">₹{metrics.estimatedRevenue.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">Appointments Booked</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">{metrics.appointmentsBooked}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500">AI Tasks Completed</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums">{metrics.aiTasksCompleted}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">Leads by Acquisition Channel</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={channelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="channel" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Leads" />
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
      <h2 className="font-display text-xl font-bold">AI Operational Insights</h2>
      <p className="text-xs text-slate-500">Real-time observations derived directly from your CRM, tasks, and calendar.</p>
      <div className="space-y-3">
        {insights.map((ins, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-sm">
            {ins}
          </div>
        ))}
      </div>
    </div>
  );
}
