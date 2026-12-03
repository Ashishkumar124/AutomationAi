import { useEffect, useState } from 'react';
import { ArrowDown, Play, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Workflow, WorkflowNode } from '../../types/saas';

const TRIGGER_OPTIONS = [
  { type: 'new_lead_created', label: 'New Lead Created' },
  { type: 'new_whatsapp_message', label: 'New WhatsApp Message' },
  { type: 'new_website_enquiry', label: 'New Website Enquiry' },
  { type: 'appointment_booked', label: 'Appointment Booked' },
  { type: 'appointment_cancelled', label: 'Appointment Cancelled' },
  { type: 'lead_status_changed', label: 'Lead Status Changed' },
  { type: 'no_customer_response', label: 'No Customer Response' },
  { type: 'scheduled_time', label: 'Scheduled Time' },
];

const ACTION_OPTIONS = [
  { type: 'send_whatsapp', label: 'Send WhatsApp Message' },
  { type: 'send_email', label: 'Send Email' },
  { type: 'generate_ai_response', label: 'Generate AI Response' },
  { type: 'assign_lead', label: 'Assign Lead' },
  { type: 'update_lead_status', label: 'Update Lead Status' },
  { type: 'create_task', label: 'Create Task' },
  { type: 'schedule_follow_up', label: 'Schedule Follow-up' },
  { type: 'notify_team', label: 'Notify Team Member' },
];

export function WorkflowsPage() {
  const {
    organization,
    workflows,
    workflowExecutions,
    saveWorkflow,
    toggleWorkflowActive,
    deleteWorkflow,
    runWorkflowTest,
    leads,
  } = useApp();

  const [selectedId, setSelectedId] = useState(workflows[0]?.id || '');
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const activeWf = isCreatingNew ? undefined : workflows.find((w) => w.id === selectedId) || workflows[0];

  const [editingName, setEditingName] = useState(activeWf?.name || 'New Automation Workflow');
  const [editingNodes, setEditingNodes] = useState<WorkflowNode[]>(activeWf?.nodes || []);

  useEffect(() => {
    if (isCreatingNew) return;
    if (!selectedId && workflows[0]) {
      setSelectedId(workflows[0].id);
      setEditingName(workflows[0].name);
      setEditingNodes(workflows[0].nodes);
    } else if (selectedId && workflows.length > 0 && !workflows.some((w) => w.id === selectedId)) {
      setSelectedId(workflows[0].id);
      setEditingName(workflows[0].name);
      setEditingNodes(workflows[0].nodes);
    }
  }, [workflows, selectedId, isCreatingNew]);

  const selectWorkflow = (wf: Workflow) => {
    setIsCreatingNew(false);
    setSelectedId(wf.id);
    setEditingName(wf.name);
    setEditingNodes(wf.nodes);
  };

  const handleCreateNew = () => {
    const newId = `wf-${Date.now()}`;
    const newNodes: WorkflowNode[] = [
      { id: 'n1', kind: 'trigger', type: 'new_lead_created', label: 'New Lead Created', config: {} },
      { id: 'n2', kind: 'action', type: 'create_task', label: 'Create Follow-up Task', config: { title: 'Follow up with {{name}}' } },
    ];
    setIsCreatingNew(true);
    setSelectedId(newId);
    setEditingName('New Lead Follow-up Flow');
    setEditingNodes(newNodes);
  };

  const addNode = (kind: 'condition' | 'action') => {
    const nid = `n-${Date.now()}`;
    if (kind === 'condition') {
      setEditingNodes((prev) => [
        ...prev,
        {
          id: nid,
          kind: 'condition',
          type: 'lead_source',
          label: 'Filter by Lead Source',
          config: { field: 'lead_source', value: 'whatsapp' },
        },
      ]);
    } else {
      setEditingNodes((prev) => [
        ...prev,
        {
          id: nid,
          kind: 'action',
          type: 'send_email',
          label: 'Send Follow-up Email',
          config: { subject: 'Following up on your enquiry', message: 'Hi {{name}}, thanks for connecting!' },
        },
      ]);
    }
  };

  const updateNodeConfig = (nodeId: string, patch: Partial<WorkflowNode> & { configPatch?: Record<string, string> }) => {
    setEditingNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              ...patch,
              config: patch.configPatch ? { ...n.config, ...patch.configPatch } : n.config,
            }
          : n
      )
    );
  };

  const removeNode = (nodeId: string) => {
    setEditingNodes((prev) => prev.filter((n) => n.id !== nodeId));
  };

  const handleSave = async () => {
    const idToSave = activeWf?.id === selectedId ? activeWf.id : selectedId || `wf-${Date.now()}`;
    const triggerType = editingNodes.find((n) => n.kind === 'trigger')?.type || 'new_lead_created';
    setIsCreatingNew(false);
    setSelectedId(idToSave);
    await saveWorkflow({
      id: idToSave,
      name: editingName,
      triggerType,
      active: activeWf?.active ?? true,
      nodes: editingNodes,
      executionCount: activeWf?.executionCount ?? 0,
      lastExecutedAt: activeWf?.lastExecutedAt,
    });
  };

  const handleRunTest = async () => {
    const wfToRun: Workflow = {
      id: activeWf?.id || selectedId || `wf-${Date.now()}`,
      orgId: activeWf?.orgId || organization?.id || '',
      orgOwnerId: activeWf?.orgOwnerId || organization?.ownerId || '',
      memberUids: activeWf?.memberUids || organization?.memberUids || [],
      name: editingName,
      triggerType: editingNodes.find((n) => n.kind === 'trigger')?.type || 'new_lead_created',
      active: true,
      nodes: editingNodes,
      executionCount: activeWf?.executionCount ?? 0,
      createdAt: activeWf?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const firstLead = leads[0];
    await runWorkflowTest(wfToRun, {
      leadName: firstLead?.name || '',
      leadEmail: firstLead?.email || '',
      leadPhone: firstLead?.phone || '',
      leadSource: firstLead?.source || '',
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">Visual Automation Workflow Builder</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Design trigger → condition → action workflows and execute them on the backend engine
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl hover:border-blue-500/40"
          >
            <Plus className="w-3.5 h-3.5" /> New Workflow
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl"
          >
            Save Workflow
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Saved Workflows List */}
        <div className="surface-luxury rounded-2xl p-4 space-y-3">
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Saved Workflows</h3>
          {workflows.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No saved workflows yet. Configure nodes and click Save Workflow to create your first automation.
            </p>
          ) : (
            <div className="space-y-2">
              {workflows.map((wf) => (
                <div
                  key={wf.id}
                  className={`p-3 rounded-xl border transition-colors ${
                    selectedId === wf.id
                      ? 'sidebar-active-gradient'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectWorkflow(wf)}
                    className="w-full text-left text-xs font-semibold text-slate-950 dark:text-white"
                  >
                    {wf.name}
                  </button>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">{wf.executionCount} runs</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleWorkflowActive(wf.id, !wf.active)}
                        className={`font-semibold ${wf.active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}
                      >
                        {wf.active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteWorkflow(wf.id)}
                        aria-label={`Delete ${wf.name}`}
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Visual Node Canvas */}
        <div className="lg:col-span-3 surface-luxury rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <input
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              aria-label="Workflow name"
              className="font-display text-base font-bold text-slate-950 dark:text-white bg-transparent border-b border-transparent focus:border-blue-600 focus:outline-none px-1 py-0.5"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => addNode('condition')}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                + Add Condition
              </button>
              <button
                type="button"
                onClick={() => addNode('action')}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                + Add Action
              </button>
              <button
                type="button"
                onClick={handleRunTest}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold btn-gradient-emerald rounded-xl"
              >
                <Play className="w-3.5 h-3.5" /> Run Test Execution
              </button>
            </div>
          </div>

          <div className="max-w-xl mx-auto space-y-2 py-2">
            {editingNodes.map((node, index) => (
              <div key={node.id}>
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#F8F7F4] dark:bg-slate-900/85">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono uppercase font-semibold text-blue-700 dark:text-sky-300">
                      {node.kind}
                    </span>
                    {node.kind !== 'trigger' && (
                      <button
                        type="button"
                        onClick={() => removeNode(node.id)}
                        aria-label={`Remove ${node.label}`}
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {node.kind === 'trigger' && (
                    <select
                      aria-label="Trigger event"
                      value={node.type}
                      onChange={(e) => {
                        const opt = TRIGGER_OPTIONS.find((o) => o.type === e.target.value);
                        updateNodeConfig(node.id, { type: e.target.value, label: opt?.label || e.target.value });
                      }}
                      className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
                    >
                      {TRIGGER_OPTIONS.map((o) => (
                        <option key={o.type} value={o.type}>{o.label}</option>
                      ))}
                    </select>
                  )}

                  {node.kind === 'condition' && (
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        aria-label="Condition field"
                        value={node.config.field || 'lead_source'}
                        onChange={(e) => updateNodeConfig(node.id, { configPatch: { field: e.target.value } })}
                        className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        <option value="lead_source">Lead Source</option>
                        <option value="customer_status">Customer Status</option>
                        <option value="interested_service">Interested Service</option>
                        <option value="time_since_last_contact">Hours Since Contact</option>
                      </select>
                      <input
                        value={node.config.value || ''}
                        onChange={(e) => updateNodeConfig(node.id, { configPatch: { value: e.target.value } })}
                        placeholder="Match value (e.g. whatsapp)"
                        aria-label="Condition match value"
                        className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
                      />
                    </div>
                  )}

                  {node.kind === 'action' && (
                    <div className="space-y-2">
                      <select
                        aria-label="Action type"
                        value={node.type}
                        onChange={(e) => {
                          const opt = ACTION_OPTIONS.find((o) => o.type === e.target.value);
                          updateNodeConfig(node.id, { type: e.target.value, label: opt?.label || e.target.value });
                        }}
                        className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
                      >
                        {ACTION_OPTIONS.map((o) => (
                          <option key={o.type} value={o.type}>{o.label}</option>
                        ))}
                      </select>
                      <input
                        value={node.config.message || node.config.title || node.config.status || ''}
                        onChange={(e) => {
                          const key = node.type === 'create_task' ? 'title' : node.type === 'update_lead_status' ? 'status' : 'message';
                          updateNodeConfig(node.id, { configPatch: { [key]: e.target.value } });
                        }}
                        placeholder="Action payload or template message..."
                        aria-label="Action configuration"
                        className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
                      />
                    </div>
                  )}
                </div>

                {index < editingNodes.length - 1 && (
                  <div className="flex justify-center py-1 text-blue-600/70 dark:text-sky-400/70">
                    <ArrowDown className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Execution History */}
      <div className="surface-luxury rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-3">Execution History</h3>
        {workflowExecutions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">No workflow executions recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {workflowExecutions.map((exec) => (
              <div key={exec.id} className="py-3.5 first:pt-0 last:pb-0 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-950 dark:text-white">
                  <span>{exec.workflowName} · {exec.triggerEvent}</span>
                  <span className={exec.status === 'completed' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                    {exec.status.toUpperCase()}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-slate-600 dark:text-slate-300 font-mono">
                  {exec.stepsLog.map((s, i) => (
                    <p key={i}>
                      [{s.ok ? 'PASS' : 'SKIP'}] {s.label}: {s.result}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function CampaignsPage() {
  const { workflows, toggleWorkflowActive } = useApp();
  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">Follow-up Campaigns</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Automated WhatsApp and email follow-up sequences triggered when customers do not reply
        </p>
      </div>
      {workflows.length === 0 ? (
        <div className="surface-luxury rounded-2xl p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No follow-up campaigns created yet. Create a workflow in Automation Workflows to manage sequences here.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workflows.map((wf) => (
            <div key={wf.id} className="surface-luxury rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-950 dark:text-white">{wf.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Trigger: {wf.triggerType} · {wf.executionCount} executions
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleWorkflowActive(wf.id, !wf.active)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl ${
                  wf.active
                    ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {wf.active ? 'Active' : 'Paused'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
