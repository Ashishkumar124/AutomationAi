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
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">Contact Profiles</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Unified directory synchronized with Leads and Conversations</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts..."
            aria-label="Search contacts"
            className="w-full pl-9 pr-3 py-2 text-xs surface-luxury text-slate-900 dark:text-white placeholder:text-slate-400 rounded-xl"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-luxury rounded-2xl p-10 text-center text-xs text-slate-500 dark:text-slate-400">
          {leads.length === 0
            ? 'No contacts yet. Leads captured via forms, WhatsApp, or manual entry will appear here automatically.'
            : 'No contacts match your search query.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div key={c.id} className="surface-luxury rounded-2xl p-5">
              <h3 className="font-semibold text-base text-slate-950 dark:text-white">{c.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{c.company || 'Independent Business'}</p>
              <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <p>Email: {c.email}</p>
                <p>Phone: <span className="font-mono">{c.phone || 'Not provided'}</span></p>
                <p>Source: {c.source} · Stage: {c.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CrmPipelinePage() {
  const { deals, addDeal, updateDealStage, members, notify } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [value, setValue] = useState('50000');
  const [closeDate, setCloseDate] = useState(() => new Date().toISOString().slice(0, 10));

  const totalPipeline = deals
    .filter((d) => d.stage !== 'Closed Lost')
    .reduce((sum, d) => sum + d.value, 0);

  const inputClass =
    'w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white';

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
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">CRM Deals & Sales Pipeline</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Active Pipeline Value: ₹{totalPipeline.toLocaleString('en-IN')} · {deals.length} deals
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl self-start"
        >
          <Plus className="w-3.5 h-3.5" /> New Deal
        </button>
      </div>

      <div className="surface-luxury rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300">
            <tr>
              <th className="py-3 px-4 font-semibold">Deal Name</th>
              <th className="py-3 px-4 font-semibold">Contact</th>
              <th className="py-3 px-4 font-semibold">Stage</th>
              <th className="py-3 px-4 font-semibold">Expected Close</th>
              <th className="py-3 px-4 font-semibold">Owner</th>
              <th className="py-3 px-4 font-semibold text-right">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
            {deals.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No deals in your pipeline yet. Create a new deal to track revenue stages and closing dates.
                </td>
              </tr>
            ) : (
              deals.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-950 dark:text-white">{d.name}</td>
                  <td className="py-3 px-4">{d.contactName}</td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Stage for ${d.name}`}
                      value={d.stage}
                      onChange={(e) => updateDealStage(d.id, e.target.value as DealStage)}
                      className="px-2 py-1 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {DEAL_STAGES.map((st) => <option key={st}>{st}</option>)}
                    </select>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums">{d.expectedCloseDate}</td>
                  <td className="py-3 px-4">{d.assignedTo}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-950 dark:text-white">
                    ₹{d.value.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="border-gradient-frame rounded-2xl max-w-md w-full">
            <div className="surface-luxury rounded-[15px] p-6">
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">Create Sales Deal</h3>
              <form onSubmit={handleCreateDeal} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="deal-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Deal Name</label>
                  <input id="deal-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required />
                </div>
                <div>
                  <label htmlFor="deal-contact" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Contact Name</label>
                  <input id="deal-contact" value={contactName} onChange={(e) => setContactName(e.target.value)} className={inputClass} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="deal-val" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Deal Value (INR)</label>
                    <input id="deal-val" type="number" value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="deal-date" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Closing Date</label>
                    <input id="deal-date" type="date" value={closeDate} onChange={(e) => setCloseDate(e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                  <button type="submit" className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl">Create Deal</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TasksPage() {
  const { tasks, addTask, toggleTaskCompleted, members, notify } = useApp();
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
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
      <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">Follow-up Tasks & Reminders</h2>
      <form onSubmit={handleAdd} className="surface-luxury rounded-2xl p-4 flex flex-wrap gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add follow-up task..."
          aria-label="New task title"
          className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
        />
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Due date" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
        <select value={priority} onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')} aria-label="Priority" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <button type="submit" className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl">Add Task</button>
      </form>

      <div className="surface-luxury rounded-2xl divide-y divide-slate-200/80 dark:divide-slate-800">
        {tasks.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No follow-up tasks created yet. Add a task above to schedule reminders for your team.
          </div>
        ) : (
          tasks.map((t) => (
            <label key={t.id} className="p-4 flex items-center justify-between gap-4 cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={(e) => toggleTaskCompleted(t.id, e.target.checked)}
                />
                <div>
                  <p className={`text-sm font-medium ${t.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-950 dark:text-white'}`}>
                    {t.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.relatedLeadName} · Assigned to {t.assignedTo} · {t.priority} Priority
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">{t.dueDate}</span>
            </label>
          ))
        )}
      </div>
    </div>
  );
}
