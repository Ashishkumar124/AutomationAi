import type { LeadStatus, Workflow, WorkflowNode } from '../types/saas';

export interface WorkflowContextPayload {
  leadName?: string;
  leadEmail?: string;
  leadPhone?: string;
  leadSource?: string;
  customerStatus?: string;
  interestedService?: string;
  hoursSinceLastContact?: number;
}

export interface WorkflowExecutionResult {
  status: 'completed' | 'failed';
  stepsLog: { nodeId: string; label: string; result: string; ok: boolean }[];
  mutations: {
    newLeadStatus?: LeadStatus;
    assignedTo?: string;
    createdTaskTitle?: string;
    outboundEmail?: { to: string; subject: string; body: string };
    outboundWhatsApp?: { to: string; message: string };
    notificationMessage?: string;
  };
}

export function evaluateConditionNode(
  node: WorkflowNode,
  payload: WorkflowContextPayload
): { passed: boolean; reason: string } {
  const field = node.config.field || 'lead_source';
  const expected = (node.config.value || '').trim().toLowerCase();
  let actual = '';

  if (field === 'lead_source') actual = (payload.leadSource || '').toLowerCase();
  else if (field === 'customer_status') actual = (payload.customerStatus || '').toLowerCase();
  else if (field === 'interested_service') actual = (payload.interestedService || '').toLowerCase();
  else if (field === 'time_since_last_contact') {
    const minHours = Number(expected) || 24;
    const hrs = payload.hoursSinceLastContact ?? 0;
    const ok = hrs >= minHours;
    return {
      passed: ok,
      reason: ok
        ? `Elapsed ${hrs}h meets threshold >= ${minHours}h`
        : `Elapsed ${hrs}h below threshold ${minHours}h`,
    };
  }

  if (!expected) {
    return { passed: true, reason: `Condition ${field} checked (any value)` };
  }

  const passed = actual.includes(expected);
  return {
    passed,
    reason: passed
      ? `Matched ${field} = "${actual}"`
      : `Condition missed: expected "${expected}", got "${actual || 'empty'}"`,
  };
}

function interpolateTemplate(template: string, payload: WorkflowContextPayload): string {
  return template
    .replaceAll('{{name}}', payload.leadName || 'there')
    .replaceAll('{{email}}', payload.leadEmail || 'lead@example.com')
    .replaceAll('{{phone}}', payload.leadPhone || '+91-0000000000');
}

export function executeWorkflowNodes(
  workflow: Pick<Workflow, 'id' | 'name' | 'triggerType' | 'nodes'>,
  payload: WorkflowContextPayload
): WorkflowExecutionResult {
  const stepsLog: { nodeId: string; label: string; result: string; ok: boolean }[] = [];
  const mutations: WorkflowExecutionResult['mutations'] = {};

  if (!workflow.nodes || workflow.nodes.length === 0) {
    return {
      status: 'failed',
      stepsLog: [{ nodeId: 'root', label: 'Validation', result: 'Workflow has no configured nodes', ok: false }],
      mutations,
    };
  }

  for (const node of workflow.nodes) {
    if (node.kind === 'trigger') {
      stepsLog.push({
        nodeId: node.id,
        label: node.label,
        result: `Triggered on ${node.type} for ${payload.leadName || 'workspace event'}`,
        ok: true,
      });
    } else if (node.kind === 'condition') {
      const check = evaluateConditionNode(node, payload);
      stepsLog.push({
        nodeId: node.id,
        label: node.label,
        result: check.reason,
        ok: check.passed,
      });
      if (!check.passed) {
        return { status: 'completed', stepsLog, mutations };
      }
    } else if (node.kind === 'action') {
      if (node.type === 'send_whatsapp') {
        const msg = interpolateTemplate(
          node.config.message || 'Hi {{name}}, thanks for reaching out!',
          payload
        );
        mutations.outboundWhatsApp = {
          to: payload.leadPhone || '+91-0000000000',
          message: msg,
        };
        stepsLog.push({
          nodeId: node.id,
          label: node.label,
          result: `Prepared WhatsApp message to ${mutations.outboundWhatsApp.to}`,
          ok: true,
        });
      } else if (node.type === 'send_email') {
        const subject = interpolateTemplate(
          node.config.subject || `Following up from AutomateAI`,
          payload
        );
        const body = interpolateTemplate(
          node.config.message || `Hi {{name}}, thank you for your enquiry.`,
          payload
        );
        mutations.outboundEmail = {
          to: payload.leadEmail || 'lead@example.com',
          subject,
          body,
        };
        stepsLog.push({
          nodeId: node.id,
          label: node.label,
          result: `Prepared email "${subject}" for ${mutations.outboundEmail.to}`,
          ok: true,
        });
      } else if (node.type === 'update_lead_status') {
        const nextStatus = (node.config.status as LeadStatus) || 'Contacted';
        mutations.newLeadStatus = nextStatus;
        stepsLog.push({
          nodeId: node.id,
          label: node.label,
          result: `Updated lead status to ${nextStatus}`,
          ok: true,
        });
      } else if (node.type === 'assign_lead') {
        const assignee = node.config.assignee || 'Aarav Patel';
        mutations.assignedTo = assignee;
        stepsLog.push({
          nodeId: node.id,
          label: node.label,
          result: `Assigned lead to ${assignee}`,
          ok: true,
        });
      } else if (node.type === 'create_task' || node.type === 'schedule_follow_up') {
        const title = interpolateTemplate(
          node.config.title || `Follow up with ${payload.leadName || 'new lead'}`,
          payload
        );
        mutations.createdTaskTitle = title;
        stepsLog.push({
          nodeId: node.id,
          label: node.label,
          result: `Scheduled task: ${title}`,
          ok: true,
        });
      } else if (node.type === 'notify_team') {
        const note = interpolateTemplate(
          node.config.message || `New activity for ${payload.leadName || 'prospect'}`,
          payload
        );
        mutations.notificationMessage = note;
        stepsLog.push({
          nodeId: node.id,
          label: node.label,
          result: `Team notification queued: ${note}`,
          ok: true,
        });
      } else {
        stepsLog.push({
          nodeId: node.id,
          label: node.label,
          result: `Executed action ${node.type}`,
          ok: true,
        });
      }
    }
  }

  return { status: 'completed', stepsLog, mutations };
}
