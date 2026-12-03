import { useState } from 'react';
import { Download, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { exportLeadsToCsv, parseLeadsCsv } from '../../lib/analytics';
import type { Lead, LeadStatus } from '../../types/saas';

const LEAD_STAGES: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
];

const LEAD_SOURCES = [
  'Website',
  'WhatsApp',
  'Facebook',
  'Instagram',
  'Google Ads',
  'Manual entry',
  'Chatbot',
  'Landing pages',
];

export function LeadsPage() {
  const { leads, addLead, updateLeadStatus, deleteLead, importLeadsBulk, members, notify } = useApp();

  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'value'>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formSource, setFormSource] = useState('Website');
  const [formService, setFormService] = useState('');
  const [formValue, setFormValue] = useState('25000');
  const [formNotes, setFormNotes] = useState('');

  const inputClass =
    'w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400';

  const filtered = leads
    .filter((l) => {
      const q = search.toLowerCase();
      const matchText =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q);
      const matchSource = sourceFilter === 'All' || l.source === sourceFilter;
      const matchStatus = statusFilter === 'All' || l.status === statusFilter;
      return matchText && matchSource && matchStatus;
    })
    .sort((a, b) =>
      sortBy === 'value'
        ? (b.estimatedValue || 0) - (a.estimatedValue || 0)
        : b.createdAt.localeCompare(a.createdAt)
    );

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.includes('@')) {
      notify('Name and valid email are required', 'error');
      return;
    }
    await addLead({
      name: formName.trim(),
      email: formEmail.trim(),
      phone: formPhone.trim(),
      company: formCompany.trim(),
      source: formSource,
      interestedService: formService.trim() || 'AI Automation Suite',
      status: 'New',
      assignedTo: members[0]?.name || 'Unassigned',
      notes: formNotes.trim(),
      estimatedValue: Number(formValue) || 15000,
      lastContactAt: new Date().toISOString().slice(0, 10),
    });
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormCompany('');
    setFormService('');
    setFormNotes('');
    setShowAddModal(false);
  };

  const handleExportCsv = () => {
    const csv = exportLeadsToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `automateai-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filtered.length} leads to CSV`, 'success');
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseLeadsCsv(text);
    if (parsed.length === 0) {
      notify('No valid leads found in CSV', 'error', 'Ensure columns: Name, Email, Phone, Company, Source, Service, Status.');
      return;
    }
    const count = await importLeadsBulk(
      parsed.map((r) => ({
        ...r,
        assignedTo: members[0]?.name || 'Unassigned',
        notes: 'Imported via CSV',
        lastContactAt: new Date().toISOString().slice(0, 10),
      }))
    );
    notify(`Imported ${count} leads`, 'success');
    e.target.value = '';
  };

  const handleBulkStatus = async (status: LeadStatus) => {
    for (const id of selectedIds) {
      await updateLeadStatus(id, status);
    }
    setSelectedIds([]);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">Lead Management & Pipeline</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {filtered.length} matching leads across {LEAD_STAGES.length} stages
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap ${
                viewMode === 'table' ? 'btn-gradient-primary shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap ${
                viewMode === 'kanban' ? 'btn-gradient-primary shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Kanban Board
            </button>
          </div>

          <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl cursor-pointer hover:border-blue-500/40">
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
            <input type="file" accept=".csv" onChange={handleImportCsv} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl hover:border-blue-500/40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="surface-luxury rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by name, email, or company..."
            aria-label="Search leads"
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400"
          />
        </div>
        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
        >
          <option value="All">All Sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
        >
          <option value="All">All Stages</option>
          {LEAD_STAGES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Sort leads"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'value')}
          className="px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
        >
          <option value="newest">Newest First</option>
          <option value="value">Highest Value</option>
        </select>
      </div>

      {selectedIds.length > 0 && (
        <div className="sidebar-active-gradient rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-blue-800 dark:text-white">{selectedIds.length} leads selected</span>
          <div className="flex items-center gap-2">
            <span className="text-slate-600 dark:text-slate-300">Move to:</span>
            {(['Contacted', 'Qualified', 'Won'] as LeadStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleBulkStatus(st)}
                className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg font-medium hover:border-blue-500/50"
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'table' ? (
        <div className="surface-luxury rounded-2xl overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-950 dark:text-white">No leads match your current filter</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Add a new lead or adjust search criteria.</p>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="mt-4 px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl"
              >
                Add First Lead
              </button>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300">
                <tr>
                  <th className="py-3 px-4 w-8">
                    <span className="sr-only">Select</span>
                  </th>
                  <th className="py-3 px-4 font-semibold">Lead & Company</th>
                  <th className="py-3 px-4 font-semibold">Contact</th>
                  <th className="py-3 px-4 font-semibold">Source</th>
                  <th className="py-3 px-4 font-semibold">Stage</th>
                  <th className="py-3 px-4 font-semibold">Assigned To</th>
                  <th className="py-3 px-4 font-semibold text-right">Est. Value</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filtered.map((lead: Lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleSelect(lead.id)}
                        aria-label={`Select ${lead.name}`}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-950 dark:text-white">{lead.name}</p>
                      <p className="text-slate-500 dark:text-slate-400">{lead.company || lead.interestedService}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p>{lead.email}</p>
                      <p className="text-slate-500 dark:text-slate-400 font-mono">{lead.phone}</p>
                    </td>
                    <td className="py-3 px-4">{lead.source}</td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Stage for ${lead.name}`}
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                        className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
                      >
                        {LEAD_STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">{lead.assignedTo}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-950 dark:text-white">
                      ₹{(lead.estimatedValue || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteLead(lead.id)}
                        aria-label={`Delete ${lead.name}`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        /* Kanban Pipeline Board */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {LEAD_STAGES.map((stage) => {
            const stageLeads = filtered.filter((l) => l.status === stage);
            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedLeadId) {
                    void updateLeadStatus(draggedLeadId, stage);
                    setDraggedLeadId(null);
                  }
                }}
                className="w-72 shrink-0 bg-slate-100/80 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 rounded-2xl p-3"
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">{stage}</h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">{stageLeads.length}</span>
                </div>
                <div className="space-y-2.5 min-h-[160px]">
                  {stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={() => setDraggedLeadId(lead.id)}
                      className="surface-luxury rounded-xl p-3 cursor-grab active:cursor-grabbing"
                    >
                      <p className="text-sm font-semibold text-slate-950 dark:text-white">{lead.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{lead.company || lead.source}</p>
                      <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums text-blue-700 dark:text-sky-300 font-semibold">
                          ₹{(lead.estimatedValue || 0).toLocaleString('en-IN')}
                        </span>
                        <span>{lead.source}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="border-gradient-frame rounded-2xl max-w-lg w-full">
            <div className="surface-luxury rounded-[15px] p-6">
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">Add New Lead</h3>
              <form onSubmit={handleAddSubmit} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="lead-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Full Name</label>
                    <input id="lead-name" value={formName} onChange={(e) => setFormName(e.target.value)} className={inputClass} required />
                  </div>
                  <div>
                    <label htmlFor="lead-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Email</label>
                    <input id="lead-email" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} className={inputClass} required />
                  </div>
                  <div>
                    <label htmlFor="lead-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Phone</label>
                    <input id="lead-phone" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="lead-company" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Company</label>
                    <input id="lead-company" value={formCompany} onChange={(e) => setFormCompany(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="lead-source" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Source</label>
                    <select id="lead-source" value={formSource} onChange={(e) => setFormSource(e.target.value)} className={inputClass}>
                      {LEAD_SOURCES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="lead-val" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Est. Value (INR)</label>
                    <input id="lead-val" type="number" value={formValue} onChange={(e) => setFormValue(e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label htmlFor="lead-svc" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Interested Service</label>
                  <input id="lead-svc" value={formService} onChange={(e) => setFormService(e.target.value)} placeholder="e.g., WhatsApp Support Bot" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="lead-notes" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Notes</label>
                  <textarea id="lead-notes" rows={2} value={formNotes} onChange={(e) => setFormNotes(e.target.value)} className={inputClass} />
                </div>
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl">
                    Save Lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
