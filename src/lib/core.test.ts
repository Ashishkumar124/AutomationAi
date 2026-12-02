import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBillingTotals, checkPlanLimit, getTrialDaysRemaining } from './plans';
import {
  computeChannelBreakdown,
  computeDashboardMetrics,
  exportLeadsToCsv,
  hasAppointmentConflict,
  parseLeadsCsv,
} from './analytics';
import { executeWorkflowNodes } from './workflowEngine';
import type { Appointment, Conversation, Deal, Lead, TaskItem, Workflow } from '../types/saas';

test('billing calculates 18% GST for India and 0% for international', () => {
  const indiaMonthly = calculateBillingTotals('professional', 'monthly', 'India');
  assert.equal(indiaMonthly.subtotalInr, 2999);
  assert.equal(indiaMonthly.taxInr, 540);
  assert.equal(indiaMonthly.totalInr, 3539);

  const intlAnnual = calculateBillingTotals('starter', 'annual', 'United States');
  assert.equal(intlAnnual.subtotalInr, 799 * 12);
  assert.equal(intlAnnual.taxInr, 0);
  assert.equal(intlAnnual.totalInr, 799 * 12);
});

test('plan limits enforce backend caps accurately', () => {
  const ok = checkPlanLimit('starter', 'leadsCount', 120);
  assert.equal(ok.allowed, true);
  assert.equal(ok.remaining, 380);
  assert.equal(ok.nearLimit, false);

  const near = checkPlanLimit('starter', 'leadsCount', 420);
  assert.equal(near.allowed, true);
  assert.equal(near.nearLimit, true);

  const blocked = checkPlanLimit('starter', 'leadsCount', 500);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
});

test('trial days remaining calculates accurately', () => {
  const now = new Date('2026-12-01T00:00:00.000Z');
  assert.equal(getTrialDaysRemaining('2026-12-06T00:00:00.000Z', now), 5);
  assert.equal(getTrialDaysRemaining('2026-11-30T00:00:00.000Z', now), 0);
});

test('dashboard metrics and appointment conflicts compute from real records', () => {
  const leads: Lead[] = [
    {
      id: 'l1',
      orgId: 'org-1',
      orgOwnerId: 'u1',
      memberUids: ['u1'],
      name: 'Riya Kapoor',
      email: 'riya@example.com',
      phone: '+919800000001',
      company: 'Kiran Dental',
      source: 'WhatsApp',
      interestedService: 'Appointment Booking',
      status: 'Won',
      assignedTo: 'Aarav',
      notes: '',
      estimatedValue: 35000,
      lastContactAt: '2026-12-01',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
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

  const metrics = computeDashboardMetrics({
    leads,
    deals,
    conversations,
    appointments,
    tasks,
    aiTasksCompleted: 14,
  });

  assert.equal(metrics.totalLeads, 2);
  assert.equal(metrics.newLeads, 1);
  assert.equal(metrics.convertedCustomers, 1);
  assert.equal(metrics.conversionRate, 50);
  assert.equal(metrics.estimatedRevenue, 60000);
  assert.equal(metrics.followUpsPending, 1);

  assert.equal(hasAppointmentConflict(appointments, '2026-12-05', '11:00'), true);
  assert.equal(hasAppointmentConflict(appointments, '2026-12-05', '12:00'), false);

  const channels = computeChannelBreakdown(leads);
  assert.equal(channels[0].count, 1);

  const csv = exportLeadsToCsv(leads);
  const parsed = parseLeadsCsv(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].name, 'Riya Kapoor');
});

test('workflow engine evaluates conditions and executes actions', () => {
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
        config: { message: 'Hello {{name}}, welcome to AutomateAI!' },
      },
      {
        id: 'n4',
        kind: 'action',
        type: 'create_task',
        label: 'Create Follow-up Task',
        config: { title: 'Call lead within 2 hours' },
      },
    ],
  };

  const matchResult = executeWorkflowNodes(wf, {
    leadName: 'Neha',
    leadPhone: '+919999999999',
    leadSource: 'WhatsApp',
  });
  assert.equal(matchResult.status, 'completed');
  assert.equal(matchResult.stepsLog.length, 4);
  assert.equal(matchResult.mutations.outboundWhatsApp?.message, 'Hello Neha, welcome to AutomateAI!');
  assert.equal(matchResult.mutations.createdTaskTitle, 'Call lead within 2 hours');

  const missResult = executeWorkflowNodes(wf, {
    leadName: 'Rohan',
    leadSource: 'Website',
  });
  assert.equal(missResult.stepsLog.length, 2);
  assert.equal(missResult.stepsLog[1].ok, false);
  assert.equal(missResult.mutations.outboundWhatsApp, undefined);
});
