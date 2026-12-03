import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBillingTotals, checkPlanLimit, getTrialDaysRemaining, PLANS } from './plans.ts';
import {
  computeChannelBreakdown,
  computeDashboardMetrics,
  computeLeadTrendSeries,
  exportLeadsToCsv,
  generateAiInsightsFromRecords,
  hasAppointmentConflict,
  parseLeadsCsv,
} from './analytics.ts';
import { evaluateConditionNode, executeWorkflowNodes } from './workflowEngine.ts';
import type { Appointment, Conversation, Deal, Lead, PlanId, TaskItem, Workflow } from '../types/saas.ts';

test('billing calculates 18% GST for India variants and 0% for international across all plans', () => {
  const indiaMonthly = calculateBillingTotals('professional', 'monthly', 'India');
  assert.equal(indiaMonthly.subtotalInr, 2999);
  assert.equal(indiaMonthly.taxInr, 540);
  assert.equal(indiaMonthly.totalInr, 3539);
  assert.equal(indiaMonthly.taxRateLabel, '18% GST (India)');

  const indiaCode = calculateBillingTotals('business', 'monthly', ' in ');
  assert.equal(indiaCode.subtotalInr, 5999);
  assert.equal(indiaCode.taxInr, Math.round(5999 * 0.18));

  const intlAnnual = calculateBillingTotals('starter', 'annual', 'United States');
  assert.equal(intlAnnual.subtotalInr, 799 * 12);
  assert.equal(intlAnnual.taxInr, 0);
  assert.equal(intlAnnual.totalInr, 799 * 12);
  assert.equal(intlAnnual.taxRateLabel, '0% Export / Reverse Charge');

  const planIds: PlanId[] = ['starter', 'professional', 'business', 'enterprise'];
  for (const pid of planIds) {
    const res = calculateBillingTotals(pid, 'annual', 'India');
    assert.equal(res.subtotalInr, PLANS[pid].annualMonthlyPriceInr * 12);
    assert.ok(res.totalInr > res.subtotalInr);
  }
});

test('plan limits enforce backend caps accurately including exact 80% and 100% boundaries', () => {
  const ok = checkPlanLimit('starter', 'leadsCount', 120);
  assert.equal(ok.allowed, true);
  assert.equal(ok.remaining, 380);
  assert.equal(ok.nearLimit, false);

  const exact80 = checkPlanLimit('starter', 'leadsCount', 400);
  assert.equal(exact80.allowed, true);
  assert.equal(exact80.percentUsed, 80);
  assert.equal(exact80.nearLimit, true);

  const blocked = checkPlanLimit('starter', 'leadsCount', 500);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.percentUsed, 100);

  const overCap = checkPlanLimit('starter', 'aiRequests', 750);
  assert.equal(overCap.allowed, false);
  assert.equal(overCap.remaining, 0);
  assert.equal(overCap.percentUsed, 100);
});

test('trial days remaining handles future, past, and malformed dates safely', () => {
  const now = new Date('2026-12-01T00:00:00.000Z');
  assert.equal(getTrialDaysRemaining('2026-12-06T00:00:00.000Z', now), 5);
  assert.equal(getTrialDaysRemaining('2026-11-30T00:00:00.000Z', now), 0);
  assert.equal(getTrialDaysRemaining('not-a-valid-date', now), 0);
});

test('dashboard metrics, channels, trends, insights, and appointment conflicts compute accurately', () => {
  const leads: Lead[] = [
    {
      id: 'l1',
      orgId: 'org-1',
      orgOwnerId: 'u1',
      memberUids: ['u1'],
      name: 'Riya Kapoor',
      email: 'riya@example.com',
      phone: '+919800000001',
      company: 'Kiran, Dental Clinic',
      source: 'WhatsApp',
      interestedService: 'Appointment "AI" Booking',
      status: 'Won',
      assignedTo: 'Aarav',
      notes: '',
      estimatedValue: 35000,
      lastContactAt: '2026-12-01',
      createdAt: '2026-12-02T10:00:00Z',
      updatedAt: '2026-12-02T10:00:00Z',
    },
    {
      id: 'l2',
      orgId: 'org-1',
      orgOwnerId: 'u1',
      memberUids: ['u1'],
      name: 'Vikram Desai',
      email: 'vikram@example.com',
      phone: '+919800000002',
      company: 'Desai Realty',
      source: 'Website',
      interestedService: 'CRM Automation',
      status: 'New',
      assignedTo: 'Aarav',
      notes: '',
      estimatedValue: 25000,
      lastContactAt: '2026-12-01',
      createdAt: '2026-12-01T11:00:00Z',
      updatedAt: '2026-12-01T11:00:00Z',
    },
    {
      id: 'l3',
      orgId: 'org-1',
      orgOwnerId: 'u1',
      memberUids: ['u1'],
      name: 'Meera Shah',
      email: 'meera@example.com',
      phone: '+919800000003',
      company: 'Shah Clinic',
      source: 'WhatsApp',
      interestedService: 'Reminders',
      status: 'Lost',
      assignedTo: 'Aarav',
      notes: '',
      estimatedValue: 90000,
      lastContactAt: '2026-12-01',
      createdAt: '2026-12-01T15:00:00Z',
      updatedAt: '2026-12-01T15:00:00Z',
    },
  ];
  const deals: Deal[] = [];
  const conversations: Conversation[] = [];
  const appointments: Appointment[] = [
    {
      id: 'a1',
      orgId: 'org-1',
      orgOwnerId: 'u1',
      memberUids: ['u1'],
      customerName: 'Riya Kapoor',
      customerEmail: 'riya@example.com',
      customerPhone: '+919800000001',
      serviceName: 'Onboarding',
      date: '2026-12-05',
      timeSlot: '11:00',
      durationMinutes: 30,
      timezone: 'Asia/Kolkata',
      status: 'Confirmed',
      notes: '',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
    {
      id: 'a2',
      orgId: 'org-1',
      orgOwnerId: 'u1',
      memberUids: ['u1'],
      customerName: 'Cancelled User',
      customerEmail: 'cancel@example.com',
      customerPhone: '+919800000009',
      serviceName: 'Audit',
      date: '2026-12-05',
      timeSlot: '14:00',
      durationMinutes: 30,
      timezone: 'Asia/Kolkata',
      status: 'Cancelled',
      notes: '',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
  ];
  const tasks: TaskItem[] = [
    {
      id: 't1',
      orgId: 'org-1',
      orgOwnerId: 'u1',
      memberUids: ['u1'],
      title: 'Send proposal',
      dueDate: '2026-12-03',
      priority: 'High',
      assignedTo: 'Aarav',
      completed: false,
      relatedLeadName: 'Vikram Desai',
      createdAt: '2026-12-01T10:00:00Z',
    },
  ];

  // Fallback revenue ignores Lost leads (35000 + 25000 = 60000)
  const metrics = computeDashboardMetrics({
    leads,
    deals,
    conversations,
    appointments,
    tasks,
    aiTasksCompleted: 14,
  });
  assert.equal(metrics.totalLeads, 3);
  assert.equal(metrics.newLeads, 1);
  assert.equal(metrics.convertedCustomers, 1);
  assert.equal(metrics.conversionRate, 33.3);
  assert.equal(metrics.estimatedRevenue, 60000);
  assert.equal(metrics.appointmentsBooked, 1);
  assert.equal(metrics.followUpsPending, 1);

  // Active deals override lead fallback revenue and ignore Closed Lost deals
  const withDeals = computeDashboardMetrics({
    leads,
    deals: [
      {
        id: 'd1',
        orgId: 'org-1',
        orgOwnerId: 'u1',
        memberUids: ['u1'],
        name: 'Annual Retainer',
        contactName: 'Riya Kapoor',
        value: 120000,
        stage: 'Negotiation',
        assignedTo: 'Aarav',
        expectedCloseDate: '2026-12-20',
        createdAt: '2026-12-01',
        updatedAt: '2026-12-01',
      },
      {
        id: 'd2',
        orgId: 'org-1',
        orgOwnerId: 'u1',
        memberUids: ['u1'],
        name: 'Lost Deal',
        contactName: 'Old Contact',
        value: 500000,
        stage: 'Closed Lost',
        assignedTo: 'Aarav',
        expectedCloseDate: '2026-12-20',
        createdAt: '2026-12-01',
        updatedAt: '2026-12-01',
      },
    ],
    conversations,
    appointments,
    tasks,
    aiTasksCompleted: 14,
  });
  assert.equal(withDeals.estimatedRevenue, 120000);

  // Conflict detection ignores cancelled appointments and excludeId
  assert.equal(hasAppointmentConflict(appointments, '2026-12-05', '11:00'), true);
  assert.equal(hasAppointmentConflict(appointments, '2026-12-05', '11:00', 'a1'), false);
  assert.equal(hasAppointmentConflict(appointments, '2026-12-05', '14:00'), false);

  const channels = computeChannelBreakdown(leads);
  assert.equal(channels[0].channel, 'WhatsApp');
  assert.equal(channels[0].count, 2);

  const trend = computeLeadTrendSeries(leads);
  assert.deepEqual(trend, [
    { date: '12-01', leads: 2, converted: 0 },
    { date: '12-02', leads: 1, converted: 1 },
  ]);

  const insights = generateAiInsightsFromRecords({ leads, tasks, appointments });
  assert.equal(insights.length, 3);
  assert.match(insights[0], /WhatsApp generated the highest enquiry share/);

  const emptyInsights = generateAiInsightsFromRecords({ leads: [], tasks: [], appointments: [] });
  assert.equal(emptyInsights.length, 1);

  // CSV round-trip preserves commas and escaped double quotes inside fields
  const csv = exportLeadsToCsv(leads);
  const parsed = parseLeadsCsv(csv);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].company, 'Kiran, Dental Clinic');
  assert.equal(parsed[0].interestedService, 'Appointment "AI" Booking');
  assert.equal(parsed[0].status, 'Won');
  assert.equal(parsed[0].estimatedValue, 35000);
});

test('parseLeadsCsv rejects incomplete rows and normalizes invalid statuses/amounts', () => {
  const raw = [
    'Name,Email,Phone,Company,Source,Interested Service,Status,Assigned To,Estimated Value',
    'Missing Email,,+91123,Acme,Web,Chat,New,Bob,1000',
    '"Patel, Ananya",ananya@clinic.in,+919876543210,"Care, Hub",Referral,Booking,InvalidStage,Bob,-500',
  ].join('\n');

  const parsed = parseLeadsCsv(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, 'Patel, Ananya');
  assert.equal(parsed[0].company, 'Care, Hub');
  assert.equal(parsed[0].status, 'New');
  assert.equal(parsed[0].estimatedValue, 15000);
  assert.deepEqual(parseLeadsCsv('Name,Email'), []);
});

test('workflow engine evaluates all conditions, short-circuits misses, and substitutes all template tokens', () => {
  const emptyOutcome = executeWorkflowNodes(
    { id: 'wf-empty', name: 'Empty', triggerType: 'new_lead_created', nodes: [] },
    {}
  );
  assert.equal(emptyOutcome.status, 'failed');

  assert.equal(
    evaluateConditionNode(
      {
        id: 'c1',
        kind: 'condition',
        type: 'time_since_last_contact',
        label: 'Stale Lead',
        config: { field: 'time_since_last_contact', value: '24' },
      },
      { hoursSinceLastContact: 30 }
    ).passed,
    true
  );

  assert.equal(
    evaluateConditionNode(
      {
        id: 'c2',
        kind: 'condition',
        type: 'customer_status',
        label: 'Status Qualified',
        config: { field: 'customer_status', value: 'qualified' },
      },
      { customerStatus: 'Qualified' }
    ).passed,
    true
  );

  const wf: Pick<Workflow, 'id' | 'name' | 'triggerType' | 'nodes'> = {
    id: 'wf-1',
    name: 'WhatsApp Lead Follow-up',
    triggerType: 'new_lead_created',
    nodes: [
      { id: 'n1', kind: 'trigger', type: 'new_lead_created', label: 'New Lead Created', config: {} },
      {
        id: 'n2',
        kind: 'condition',
        type: 'lead_source',
        label: 'Source is WhatsApp',
        config: { field: 'lead_source', value: 'whatsapp' },
      },
      {
        id: 'n3',
        kind: 'action',
        type: 'send_whatsapp',
        label: 'Send Welcome Message',
        config: { message: 'Hello {{name}}, {{name}} confirmed for {{phone}}!' },
      },
      {
        id: 'n4',
        kind: 'action',
        type: 'send_email',
        label: 'Send Intro Email',
        config: { subject: 'Welcome {{name}}', message: 'Hi {{name}}, reaching you at {{email}}.' },
      },
      {
        id: 'n5',
        kind: 'action',
        type: 'update_lead_status',
        label: 'Mark Contacted',
        config: { status: 'Contacted' },
      },
      {
        id: 'n6',
        kind: 'action',
        type: 'assign_lead',
        label: 'Assign Rep',
        config: { assignee: 'Priya Nair' },
      },
      {
        id: 'n7',
        kind: 'action',
        type: 'create_task',
        label: 'Create Follow-up Task',
        config: { title: 'Call {{name}} within 2 hours' },
      },
      {
        id: 'n8',
        kind: 'action',
        type: 'notify_team',
        label: 'Notify Team',
        config: { message: 'New lead {{name}} ({{email}}) routed.' },
      },
    ],
  };

  const matchResult = executeWorkflowNodes(wf, {
    leadName: 'Neha',
    leadEmail: 'neha@clinic.in',
    leadPhone: '+919999999999',
    leadSource: 'WhatsApp',
  });
  assert.equal(matchResult.status, 'completed');
  assert.equal(matchResult.stepsLog.length, 8);
  assert.equal(matchResult.mutations.outboundWhatsApp?.message, 'Hello Neha, Neha confirmed for +919999999999!');
  assert.equal(matchResult.mutations.outboundEmail?.subject, 'Welcome Neha');
  assert.equal(matchResult.mutations.outboundEmail?.body, 'Hi Neha, reaching you at neha@clinic.in.');
  assert.equal(matchResult.mutations.newLeadStatus, 'Contacted');
  assert.equal(matchResult.mutations.assignedTo, 'Priya Nair');
  assert.equal(matchResult.mutations.createdTaskTitle, 'Call Neha within 2 hours');
  assert.equal(matchResult.mutations.notificationMessage, 'New lead Neha (neha@clinic.in) routed.');

  const missResult = executeWorkflowNodes(wf, {
    leadName: 'Rohan',
    leadSource: 'Website',
  });
  assert.equal(missResult.stepsLog.length, 2);
  assert.equal(missResult.stepsLog[1].ok, false);
  assert.equal(missResult.mutations.outboundWhatsApp, undefined);
});
