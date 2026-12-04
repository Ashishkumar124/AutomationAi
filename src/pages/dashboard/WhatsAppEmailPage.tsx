import { useEffect, useState } from 'react';
import { Copy, Mail, MessageSquare, Plus, Send } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export function WhatsAppPage() {
  const {
    whatsappTemplates,
    addWhatsAppTemplate,
    integrations,
    testIntegrationConnection,
    getAuthHeaders,
    notify,
  } = useApp();

  const waIntegration = integrations.find((i) => i.provider === 'whatsapp');
  const webhookUrl = `${window.location.origin}/api/webhooks/whatsapp`;

  const [tplName, setTplName] = useState('');
  const [tplCat, setTplCat] = useState<'UTILITY' | 'MARKETING'>('UTILITY');
  const [tplBody, setTplBody] = useState('');

  const [testPhone, setTestPhone] = useState('');
  const [testMessage, setTestMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [dispatchError, setDispatchError] = useState('');

  useEffect(() => {
    void testIntegrationConnection('whatsapp', { silent: true });
  }, [testIntegrationConnection]);

  const inputClass =
    'w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400';

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplBody.trim()) {
      notify('Template name and body are required', 'error');
      return;
    }
    await addWhatsAppTemplate({
      name: tplName.trim().toLowerCase().replace(/\s+/g, '_'),
      category: tplCat,
      language: 'en',
      body: tplBody.trim(),
      approvalStatus: 'pending',
    });
    setTplName('');
    setTplBody('');
  };

  const handleVerifyCredentials = async () => {
    setVerifying(true);
    try {
      await testIntegrationConnection('whatsapp');
    } finally {
      setVerifying(false);
    }
  };

  const handleSendWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setDispatchError('');
    const digits = testPhone.replace(/[^0-9]/g, '');
    if (digits.length < 11) {
      const msg = 'Include country code (e.g. 919000000000 or +91 90000 00000 for India).';
      setDispatchError(msg);
      notify('Invalid phone format', 'error', msg);
      return;
    }
    setSending(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers,
        body: JSON.stringify({ to: testPhone, message: testMessage }),
      });
      const data = await res.json();
      if (!res.ok) {
        const errMsg = data.error || 'WhatsApp dispatch failed.';
        setDispatchError(errMsg);
        notify('WhatsApp dispatch blocked', 'error', errMsg);
        if (/WHATSAPP_ACCESS_TOKEN|WHATSAPP_PHONE_NUMBER_ID|190|100/i.test(errMsg)) {
          void testIntegrationConnection('whatsapp', { silent: true });
        }
        return;
      }
      notify('WhatsApp message dispatched via Cloud API', 'success', `ID: ${data.providerMessageId}`);
      setTestMessage('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send WhatsApp message.';
      setDispatchError(msg);
      notify('WhatsApp dispatch failed', 'error', msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">WhatsApp Business Cloud API</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Official Meta Cloud API messaging, webhook verification, and approved templates
          </p>
        </div>
        <button
          type="button"
          disabled={verifying}
          onClick={handleVerifyCredentials}
          className="px-4 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl hover:border-blue-500/40 self-start"
        >
          {verifying ? 'Verifying with Meta...' : 'Verify Server Credentials'}
        </button>
      </div>

      {/* Connection & Webhook Status */}
      <div className="surface-luxury rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Cloud API Connection Status</p>
          <p className={`mt-1 text-sm font-semibold ${waIntegration?.connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
            {waIntegration?.connected ? 'Connected via Server Secrets' : 'Not Connected — Credentials Required'}
          </p>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
            {waIntegration?.configSummary}
          </p>
          {!waIntegration?.connected && (
            <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              <li>Use a Permanent System User token (starts with <code className="font-mono">EAA...</code>) from Meta Business Settings → System Users — 24-hour API Setup test tokens expire.</li>
              <li>Grant the System User access to your WhatsApp Business Account with <code className="font-mono">whatsapp_business_messaging</code> permission.</li>
              <li>Ensure <code className="font-mono">WHATSAPP_PHONE_NUMBER_ID</code> is the numeric Phone Number ID (not your phone number).</li>
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Only official Meta WhatsApp Business Cloud API templates and 24-hour customer service windows are supported.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Meta Webhook Callback URL</p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 px-3 py-2 text-xs font-mono bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-blue-800 dark:text-sky-200 rounded-xl truncate">
              {webhookUrl}
            </code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(webhookUrl);
                notify('Webhook URL copied', 'success');
              }}
              aria-label="Copy WhatsApp webhook URL"
              className="p-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Set <code className="font-mono text-blue-700 dark:text-sky-300">WHATSAPP_VERIFY_TOKEN</code> in server environment variables to verify Meta webhook challenges.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Outbound Cloud API Dispatch */}
        <form onSubmit={handleSendWhatsApp} className="surface-luxury rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-700 dark:text-sky-300" />
            <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Send Outbound Cloud API Message</h3>
          </div>
          {dispatchError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 text-xs text-rose-700 dark:text-rose-200 leading-relaxed"
            >
              {dispatchError}
            </div>
          )}
          <div>
            <label htmlFor="wa-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Recipient WhatsApp Number</label>
            <input id="wa-phone" value={testPhone} onChange={(e) => setTestPhone(e.target.value)} placeholder="919000000000" className={inputClass} required />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Include country code (e.g. 919000000000 or +91 90000 00000 for India).
            </p>
          </div>
          <div>
            <label htmlFor="wa-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Message Text</label>
            <textarea id="wa-msg" rows={3} value={testMessage} onChange={(e) => setTestMessage(e.target.value)} placeholder="Hello! Confirming your scheduled consultation..." className={inputClass} required />
          </div>
          <button type="submit" disabled={sending} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl">
            <Send className="w-3.5 h-3.5" /> {sending ? 'Dispatching...' : 'Send via Cloud API'}
          </button>
        </form>

        {/* Approved Templates */}
        <div className="surface-luxury rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Message Templates</h3>
          {whatsappTemplates.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-3">No WhatsApp templates created yet.</p>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 max-h-48 overflow-y-auto">
              {whatsappTemplates.map((t) => (
                <div key={t.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-950 dark:text-white">
                    <span className="font-mono">{t.name}</span>
                    <span className={t.approvalStatus === 'approved' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}>
                      {t.approvalStatus.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">{t.body}</p>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleCreateTemplate} className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-semibold text-slate-950 dark:text-white">Submit New Template</p>
            <div className="grid grid-cols-2 gap-2">
              <input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="template_name" aria-label="Template name" className="px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400" />
              <select value={tplCat} onChange={(e) => setTplCat(e.target.value as 'UTILITY' | 'MARKETING')} aria-label="Template category" className="px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                <option value="UTILITY">UTILITY</option>
                <option value="MARKETING">MARKETING</option>
              </select>
            </div>
            <input value={tplBody} onChange={(e) => setTplBody(e.target.value)} placeholder="Template body with {{1}} variables..." aria-label="Template body" className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400" />
            <button type="submit" className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold btn-gradient-primary rounded-xl">
              <Plus className="w-3.5 h-3.5" /> Add Template
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function EmailAssistantPage() {
  const { emailLogs, addEmailLog, organization, usage, incrementAiUsage, getAuthHeaders, notify } = useApp();

  const [purpose, setPurpose] = useState('Sales Follow-up');
  const [recipient, setRecipient] = useState('');
  const [tone, setTone] = useState('Consultative');
  const [language, setLanguage] = useState('English');
  const [details, setDetails] = useState('');

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);

  const smallInput =
    'w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400';

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/ai/email', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: organization?.planId || 'professional',
          currentAiUsage: usage.aiRequests,
          purpose,
          recipient,
          tone,
          language,
          details,
          businessName: organization?.name || 'AutomateAI Workspace',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('AI Email error', 'error', data.error);
        return;
      }
      incrementAiUsage();
      setSubject(data.subject);
      setBody(data.body);
      notify('AI email draft generated', 'success');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!subject.trim() || !body.trim()) {
      notify('Generate or write a subject and body first', 'error');
      return;
    }
    await addEmailLog({
      recipient,
      subject,
      body,
      purpose,
      tone,
      status: 'draft',
      provider: 'Draft',
    });
    notify('Email draft saved', 'success');
  };

  const handleSendEmail = async () => {
    if (!recipient.includes('@') || !subject.trim() || !body.trim()) {
      notify('Recipient email, subject, and body are required', 'error');
      return;
    }
    setSending(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers,
        body: JSON.stringify({ to: recipient, subject, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('Email delivery blocked', 'error', data.error);
        return;
      }
      await addEmailLog({
        recipient,
        subject,
        body,
        purpose,
        tone,
        status: 'sent',
        provider: 'Resend',
      });
      notify('Email sent via Resend', 'success');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">AI Email Assistant</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Generate tailored emails with Gemini, edit drafts, and send through verified Resend / SMTP providers
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleGenerate} className="surface-luxury rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white">1. Email Brief</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="em-purp" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Purpose</label>
              <select id="em-purp" value={purpose} onChange={(e) => setPurpose(e.target.value)} className={smallInput}>
                <option>Sales Follow-up</option>
                <option>Customer Support Reply</option>
                <option>Appointment Confirmation</option>
                <option>Welcome Email</option>
                <option>Marketing Announcement</option>
              </select>
            </div>
            <div>
              <label htmlFor="em-tone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Tone</label>
              <select id="em-tone" value={tone} onChange={(e) => setTone(e.target.value)} className={smallInput}>
                <option>Consultative</option>
                <option>Professional</option>
                <option>Warm & Friendly</option>
                <option>Concise</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="em-rec" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Recipient</label>
              <input id="em-rec" type="email" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="recipient@company.com" className={smallInput} required />
            </div>
            <div>
              <label htmlFor="em-lang" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Language</label>
              <input id="em-lang" value={language} onChange={(e) => setLanguage(e.target.value)} className={smallInput} />
            </div>
          </div>
          <div>
            <label htmlFor="em-det" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Key Details</label>
            <textarea id="em-det" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Describe context, offer details, and call to action..." className={smallInput} required />
          </div>
          <button type="submit" disabled={generating} className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl">
            {generating ? 'Drafting with AI...' : 'Generate Email Draft'}
          </button>
        </form>

        <div className="surface-luxury rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-950 dark:text-white">2. Draft Editor & Delivery</h3>
          <div>
            <label htmlFor="em-sub" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Subject</label>
            <input id="em-sub" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Generated subject will appear here..." className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400" />
          </div>
          <div>
            <label htmlFor="em-body" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Email Body</label>
            <textarea id="em-body" rows={7} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Generated draft body will appear here..." className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`Subject: ${subject}\n\n${body}`);
                notify('Copied email content', 'success');
              }}
              className="px-3 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
            <button type="button" onClick={handleSaveDraft} className="px-3 py-2 text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              Save Draft
            </button>
            <button type="button" disabled={sending} onClick={handleSendEmail} className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send via Resend'}
            </button>
          </div>
        </div>
      </div>

      {/* Email History */}
      <div className="surface-luxury rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-3">Drafts & Sent History</h3>
        {emailLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-3">No saved email drafts or sent logs yet.</p>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800 text-xs">
            {emailLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-4 text-slate-700 dark:text-slate-200">
                <div>
                  <p className="font-semibold text-slate-950 dark:text-white">{log.subject}</p>
                  <p className="text-slate-500 dark:text-slate-400">To: {log.recipient} · {log.purpose} · {log.provider}</p>
                </div>
                <span className="font-mono uppercase text-slate-600 dark:text-slate-300">{log.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
