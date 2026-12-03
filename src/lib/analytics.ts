import type { Appointment, Conversation, Deal, Lead, LeadStatus, TaskItem } from '../types/saas';

export interface DashboardMetrics {
  totalLeads: number;
  newLeads: number;
  convertedCustomers: number;
  totalConversations: number;
  appointmentsBooked: number;
  followUpsPending: number;
  estimatedRevenue: number;
  aiTasksCompleted: number;
  conversionRate: number;
}

export function computeDashboardMetrics(params: {
  leads: Lead[];
  deals: Deal[];
  conversations: Conversation[];
  appointments: Appointment[];
  tasks: TaskItem[];
  aiTasksCompleted: number;
}): DashboardMetrics {
  const { leads, deals, conversations, appointments, tasks, aiTasksCompleted } = params;
  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === 'New').length;
  const convertedCustomers = leads.filter((l) => l.status === 'Won').length;
  const totalConversations = conversations.length;
  const appointmentsBooked = appointments.filter((a) => a.status !== 'Cancelled').length;
  const followUpsPending = tasks.filter((t) => !t.completed).length;

  const dealRevenue = deals
    .filter((d) => d.stage !== 'Closed Lost')
    .reduce((sum, d) => sum + (Number(d.value) || 0), 0);
  const leadRevenue = leads
    .filter((l) => l.status !== 'Lost')
    .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);

  const estimatedRevenue = dealRevenue > 0 ? dealRevenue : leadRevenue;
  const conversionRate = totalLeads > 0 ? Math.round((convertedCustomers / totalLeads) * 1000) / 10 : 0;

  return {
    totalLeads,
    newLeads,
    convertedCustomers,
    totalConversations,
    appointmentsBooked,
    followUpsPending,
    estimatedRevenue,
    aiTasksCompleted,
    conversionRate,
  };
}

export function computeChannelBreakdown(leads: Lead[]): { channel: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const lead of leads) {
    const key = lead.source || 'Other';
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([channel, count]) => ({ channel, count }))
    .sort((a, b) => b.count - a.count);
}

export function computeLeadTrendSeries(leads: Lead[]): { date: string; leads: number; converted: number }[] {
  const byDay = new Map<string, { leads: number; converted: number }>();
  for (const lead of leads) {
    const day = (lead.createdAt || '').slice(0, 10) || '2026-12-01';
    const current = byDay.get(day) || { leads: 0, converted: 0 };
    current.leads += 1;
    if (lead.status === 'Won') current.converted += 1;
    byDay.set(day, current);
  }
  return Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, stats]) => ({ date: date.slice(5), ...stats }));
}

export function hasAppointmentConflict(
  existing: Appointment[],
  date: string,
  timeSlot: string,
  excludeId?: string
): boolean {
  return existing.some(
    (appt) =>
      appt.id !== excludeId &&
      appt.status !== 'Cancelled' &&
      appt.date === date &&
      appt.timeSlot === timeSlot
  );
}

export function generateAiInsightsFromRecords(params: {
  leads: Lead[];
  tasks: TaskItem[];
  appointments: Appointment[];
}): string[] {
  const { leads, tasks, appointments } = params;
  const insights: string[] = [];

  const total = leads.length;
  const won = leads.filter((l) => l.status === 'Won').length;
  const pendingFollowUps = tasks.filter((t) => !t.completed).length;

  const channels = computeChannelBreakdown(leads);
  if (channels.length > 0) {
    const top = channels[0];
    const share = total > 0 ? Math.round((top.count / total) * 100) : 0;
    insights.push(
      `${top.channel} generated the highest enquiry share (${share}% of ${total} total leads).`
    );
  } else {
    insights.push('Add or capture your first leads to see real-time channel attribution.');
  }

  if (pendingFollowUps > 0) {
    insights.push(`${pendingFollowUps} follow-up task${pendingFollowUps === 1 ? ' needs' : 's need'} attention today.`);
  }

  const confirmedAppts = appointments.filter((a) => a.status === 'Confirmed').length;
  if (confirmedAppts > 0 || won > 0) {
    insights.push(
      `${won} lead${won === 1 ? '' : 's'} converted to Won and ${confirmedAppts} confirmed appointment${confirmedAppts === 1 ? '' : 's'} upcoming.`
    );
  }

  return insights;
}

const VALID_LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
];

export function exportLeadsToCsv(leads: Lead[]): string {
  const headers = ['Name', 'Email', 'Phone', 'Company', 'Source', 'Interested Service', 'Status', 'Assigned To', 'Estimated Value'];
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = leads.map((l) =>
    [
      l.name,
      l.email,
      l.phone,
      l.company,
      l.source,
      l.interestedService,
      l.status,
      l.assignedTo,
      l.estimatedValue,
    ]
      .map(escape)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

function parseCsvLine(line: string): string[] {
  const cols: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      cols.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cols.push(current.trim());
  return cols;
}

export function parseLeadsCsv(csvText: string): {
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  interestedService: string;
  status: LeadStatus;
  estimatedValue: number;
}[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const rows: {
    name: string;
    email: string;
    phone: string;
    company: string;
    source: string;
    interestedService: string;
    status: LeadStatus;
    estimatedValue: number;
  }[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const name = cols[0] || '';
    const email = cols[1] || '';
    if (!name || !email) continue;
    const rawStatus = cols[6] as LeadStatus;
    const status = VALID_LEAD_STATUSES.includes(rawStatus) ? rawStatus : 'New';
    const parsedVal = Number(cols[8]);
    rows.push({
      name,
      email,
      phone: cols[2] || '',
      company: cols[3] || '',
      source: cols[4] || 'CSV Import',
      interestedService: cols[5] || 'General Automation',
      status,
      estimatedValue: Number.isFinite(parsedVal) && parsedVal >= 0 ? parsedVal : 15000,
    });
  }
  return rows;
}
