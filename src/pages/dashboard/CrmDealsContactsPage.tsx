import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { DealStage } from '../../types/saas';

const DEAL_STAGES: DealStage[] = ['Discovery', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

export function ContactsPage() {
  const { leads } = useApp();
  const [search, setSearch] = useState('');

  const filtered = leads.filter(
    (l) =>
      !search ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      l.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">Contact Profiles</h2>
          <p className="text-xs text-slate-500 mt-0.5">Unified directory synchronized with Leads and Conversations</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            aria-label="Search contacts"
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="font-semibold text-base">{c.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{c.company || 'Independent Business'}</p>
            <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <p>Email: {c.email}</p>
              <p>Phone: <span className="font-mono">{c.phone || 'Not provided'}</span></p>
              <p>Source: {c.source} · Stage: {c.status}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CrmPipelinePage() {
  const { deals, addDeal, updateDealStage, members, notify } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [value, setValue] = useState('50000');
  const [closeDate, setCloseDate] = useState('2026-12-20');

  const totalPipeline = deals
    .filter((d) => d.stage !== 'Closed Lost')
    .reduce((sum, d) => sum + d.value, 0);

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactName.trim()) {
      notify('Deal name and contact are required', 'error');
      return;
    }
    await addDeal({
      name: name.trim(),
      contactName: contactName.trim(),
      value: Number(value) || 0,
      expectedCloseDate: closeDate,
      stage: 'Discovery',
      assignedTo: members[0]?.name || 'Founder',
    });
    setName('');
    setContactName('');
    setShowModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold">CRM Deals & Sales Pipeline</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Active Pipeline Value: ₹{totalPipeline.toLocaleString('en-IN')} · {deals.length} deals
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg self-start"
        >
          <Plus className="w-3.5 h-3.5" /> New Deal
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500">
            <tr>
              <th className="py-3 px-4 font-semibold">Deal Name</th>
              <th className="py-3 px-4 font-semibold">Contact</th>
              <th className="py-3 px-4 font-semibold">Stage</th>
              <th className="py-3 px-4 font-semibold">Expected Close</th>
              <th className="py-3 px-4 font-semibold">Owner</th>
              <th className="py-3 px-4 font-semibold text-right">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {deals.map((d) => (
              <tr key={d.id}>
                <td className="py-3 px-4 font-semibold">{d.name}</td>
                <td className="py-3 px-4">{d.contactName}</td>
                <td className="py-3 px-4">
                  <select
                    aria-label={`Stage for ${d.name}`}
                    value={d.stage}
                    onChange={(e) => updateDealStage(d.id, e.target.value as DealStage)}
                    className="px-2 py-1 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                  >
                    {DEAL_STAGES.map((st) => <option key={st}>{st}</option>)}
                  </select>
                </td>
                <td className="py-3 px-4 font-mono">{d.expectedCloseDate}</td>
                <td className="py-3 px-4">{d.assignedTo}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                  ₹{d.value.toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6">
            <h3 className="font-display text-lg font-bold">Create Sales Deal</h3>
            <form onSubmit={handleCreateDeal} className="mt-4 space-y-3">
              <div>
                <label htmlFor="deal-name" className="block text-xs font-medium mb-1">Deal Name</label>
                <input id="deal-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
              </div>
              <div>
                <label htmlFor="deal-contact" className="block text-xs font-medium mb-1">Contact Name</label>
                <input id="deal-contact" value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="deal-val" className="block text-xs font-medium mb-1">Deal Value (INR)</label>
                  <input id="deal-val" type="number" value={value} onChange={(e) => setValue(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="deal-date" className="block text-xs font-medium mb-1">Closing Date</label>
                  <input id="deal-date" type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800">Cancel</button>
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg">Create Deal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function TasksPage() {
  const { tasks, addTask, toggleTaskCompleted, members, notify } = useApp();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-05');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notify('Enter a task title', 'error');
      return;
    }
    await addTask({
      title: title.trim(),
      dueDate,
      priority,
      assignedTo: members[0]?.name || 'Founder',
      completed: false,
      relatedLeadName: 'General',
    });
    setTitle('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <h2 className="font-display text-xl font-bold">Follow-up Tasks & Reminders</h2>
      <form onSubmit={handleAdd} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add follow-up task..."
          aria-label="New task title"
          className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
        />
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Due date" className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
        <select value={priority} onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')} aria-label="Priority" className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg">Add Task</button>
      </form>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {tasks.map((t) => (
          <label key={t.id} className="p-4 flex items-center justify-between gap-4 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={t.completed}
                onChange={(e) => toggleTaskCompleted(t.id, e.target.checked)}
              />
              <div>
                <p className={`text-sm font-medium ${t.completed ? 'line-through text-slate-400' : ''}`}>
                  {t.title}
                </p>
                <p className="text-xs text-slate-500">
                  {t.relatedLeadName} · Assigned to {t.assignedTo} · {t.priority} Priority
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500">{t.dueDate}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
