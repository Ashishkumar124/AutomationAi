import { useState } from 'react';
import { Bot, Copy, Plus, Send, User } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { AIAssistant, ConversationStatus } from '../../types/saas';

export function ConversationsPage() {
  const {
    conversations,
    assistants,
    appendConversationMessage,
    updateConversationStatus,
    organization,
    usage,
    incrementAiUsage,
    getAuthHeaders,
    notify,
  } = useApp();

  const [selectedId, setSelectedId] = useState(conversations[0]?.id || '');
  const [search, setSearch] = useState('');
  const [replyText, setReplyText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const filtered = conversations.filter(
    (c) =>
      !search ||
      c.customerName.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(search.toLowerCase())
  );

  const activeConv = conversations.find((c) => c.id === selectedId) || filtered[0];

  const handleSendAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !replyText.trim()) return;
    await appendConversationMessage(activeConv.id, 'agent', replyText.trim());
    setReplyText('');
  };

  const handleGenerateAiReply = async () => {
    if (!activeConv) return;
    const ast = assistants[0];
    setAiLoading(true);
    try {
      const headers = await getAuthHeaders();
      const lastCustomer =
        [...activeConv.messages].reverse().find((m) => m.sender === 'customer')?.text ||
        activeConv.lastMessage;
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: organization?.planId || 'professional',
          currentAiUsage: usage.aiRequests,
          assistantName: ast?.name || 'Aria',
          personality: ast?.personality || 'Helpful',
          tone: ast?.tone || 'Professional',
          language: ast?.language || 'English',
          businessDescription: ast?.businessDescription || organization?.name || 'Business workspace',
          knowledgeText: ast?.knowledgeText || '',
          fallbackMessage: ast?.fallbackMessage || 'Let me connect you with a specialist.',
          history: activeConv.messages.map((m) => ({ sender: m.sender, text: m.text })),
          userMessage: lastCustomer,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('AI reply error', 'error', data.error);
        return;
      }
      incrementAiUsage();
      await appendConversationMessage(activeConv.id, 'ai', data.reply);
      notify('AI response sent to thread', 'success');
    } catch {
      notify('Could not reach AI backend', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-5 h-[calc(100vh-10rem)] min-h-[540px]">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden">
        <div className="p-3.5 border-b border-slate-200 dark:border-slate-800">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
          />
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => setSelectedId(conv.id)}
              className={`w-full text-left p-4 transition-colors ${
                activeConv?.id === conv.id
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/30'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{conv.customerName}</span>
                <span className="text-xs text-slate-500">{conv.channel}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500 truncate">{conv.lastMessage}</p>
              <p className="mt-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Status: {conv.status.toUpperCase()} · {conv.assignedTo}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden">
        {!activeConv ? (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
            Select a conversation to view history.
          </div>
        ) : (
          <>
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">{activeConv.customerName}</h3>
                <p className="text-xs text-slate-500">
                  {activeConv.customerEmail} · {activeConv.customerPhone} · {activeConv.channel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Conversation status"
                  value={activeConv.status}
                  onChange={(e) => updateConversationStatus(activeConv.id, e.target.value as ConversationStatus)}
                  className="px-2.5 py-1.5 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                >
                  <option value="ai">AI Handled</option>
                  <option value="human">Human Agent</option>
                  <option value="resolved">Resolved</option>
                </select>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleGenerateAiReply}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-60"
                >
                  {aiLoading ? 'Generating...' : 'AI Draft & Send'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/50">
              {activeConv.messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[80%] rounded-xl p-3 text-sm ${
                    m.sender === 'customer'
                      ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mr-auto'
                      : 'bg-indigo-600 text-white ml-auto'
                  }`}
                >
                  <p className="text-xs opacity-75 mb-1">
                    {m.sender === 'customer' ? activeConv.customerName : m.sender === 'ai' ? 'AI Assistant' : 'Team Agent'}
                  </p>
                  <p className="leading-relaxed">{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendAgent} className="p-3.5 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply as human agent..."
                aria-label="Reply message"
                className="flex-1 px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="submit"
                aria-label="Send agent reply"
                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function AssistantsPage() {
  const { assistants, saveAssistant, organization, usage, incrementAiUsage, getAuthHeaders, notify } = useApp();
  const initial = assistants[0];

  const [id, setId] = useState(initial?.id || `ast-${Date.now()}`);
  const [name, setName] = useState(initial?.name || 'Aria — Sales & Support');
  const [personality, setPersonality] = useState(initial?.personality || 'Warm, concise, accurate');
  const [tone, setTone] = useState(initial?.tone || 'Professional');
  const [language, setLanguage] = useState(initial?.language || 'English & Hindi');
  const [businessDescription, setBusinessDescription] = useState(initial?.businessDescription || '');
  const [knowledgeText, setKnowledgeText] = useState(initial?.knowledgeText || '');
  const [welcomeMessage, setWelcomeMessage] = useState(initial?.welcomeMessage || 'Hello! How can I help you today?');
  const [fallbackMessage, setFallbackMessage] = useState(initial?.fallbackMessage || 'Let me connect you with a human team member.');
  const [handoffEnabled, setHandoffEnabled] = useState(initial?.handoffEnabled ?? true);
  const [websiteUrl, setWebsiteUrl] = useState(organization?.website || '');

  const [previewMessages, setPreviewMessages] = useState<{ sender: 'customer' | 'ai'; text: string }[]>([
    { sender: 'ai', text: initial?.welcomeMessage || 'Hello! Ask me anything about our services or pricing.' },
  ]);
  const [previewInput, setPreviewInput] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  const embedCode = `<script src="${window.location.origin}/widget.js" data-org="${organization?.id || 'demo'}" data-assistant="${id}" async></script>`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAssistant({
      id,
      name,
      personality,
      tone,
      language,
      businessDescription,
      knowledgeText,
      faqs: initial?.faqs || [],
      welcomeMessage,
      fallbackMessage,
      handoffEnabled,
      active: true,
    });
  };

  const handleKnowledgeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setKnowledgeText((prev) => `${prev}\n\n[Source: ${file.name}]\n${text.slice(0, 4000)}`.trim());
    notify(`Ingested ${file.name} into knowledge base`, 'success');
  };

  const handlePreviewSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewInput.trim()) return;
    const userMsg = previewInput.trim();
    setPreviewInput('');
    const nextHistory = [...previewMessages, { sender: 'customer' as const, text: userMsg }];
    setPreviewMessages(nextHistory);
    setPreviewLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: organization?.planId || 'professional',
          currentAiUsage: usage.aiRequests,
          assistantName: name,
          personality,
          tone,
          language,
          businessDescription: businessDescription || organization?.name || 'Business workspace',
          knowledgeText,
          fallbackMessage,
          history: nextHistory,
          userMessage: userMsg,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPreviewMessages((prev) => [
          ...prev,
          { sender: 'ai', text: `Error: ${data.error || 'Unable to generate AI response.'}` },
        ]);
        return;
      }
      incrementAiUsage();
      setPreviewMessages((prev) => [...prev, { sender: 'ai', text: data.reply }]);
    } catch {
      setPreviewMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'Network error reaching the AI backend endpoint.' },
      ]);
    } finally {
      setPreviewLoading(false);
    }
  };

  const selectAssistant = (ast: AIAssistant) => {
    setId(ast.id);
    setName(ast.name);
    setPersonality(ast.personality);
    setTone(ast.tone);
    setLanguage(ast.language);
    setBusinessDescription(ast.businessDescription);
    setKnowledgeText(ast.knowledgeText);
    setWelcomeMessage(ast.welcomeMessage);
    setFallbackMessage(ast.fallbackMessage);
    setHandoffEnabled(ast.handoffEnabled);
    setPreviewMessages([{ sender: 'ai', text: ast.welcomeMessage }]);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">AI Customer Support Assistants</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure multi-language assistants, upload knowledge sources, and preview live responses
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const newId = `ast-${Date.now()}`;
            setId(newId);
            setName('New Support Assistant');
            setKnowledgeText('');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5" /> New Assistant
        </button>
      </div>

      {assistants.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {assistants.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => selectAssistant(a)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                id === a.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              {a.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ast-name" className="block text-xs font-medium mb-1">Assistant Name</label>
              <input id="ast-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
            </div>
            <div>
              <label htmlFor="ast-lang" className="block text-xs font-medium mb-1">Supported Language</label>
              <input id="ast-lang" value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
            </div>
            <div>
              <label htmlFor="ast-pers" className="block text-xs font-medium mb-1">Personality</label>
              <input id="ast-pers" value={personality} onChange={(e) => setPersonality(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
            </div>
            <div>
              <label htmlFor="ast-tone" className="block text-xs font-medium mb-1">Response Tone</label>
              <select id="ast-tone" value={tone} onChange={(e) => setTone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                <option>Professional</option>
                <option>Friendly</option>
                <option>Consultative</option>
                <option>Direct</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ast-desc" className="block text-xs font-medium mb-1">Business Information</label>
            <textarea id="ast-desc" rows={2} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="ast-kb" className="text-xs font-medium">Knowledge Base & FAQs</label>
              <label className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline">
                Upload .txt / .md / .csv
                <input type="file" accept=".txt,.md,.csv" onChange={handleKnowledgeUpload} className="sr-only" />
              </label>
            </div>
            <textarea id="ast-kb" rows={4} value={knowledgeText} onChange={(e) => setKnowledgeText(e.target.value)} placeholder="Paste product pricing, FAQs, policies, or upload text documents..." className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ast-url" className="block text-xs font-medium mb-1">Website Knowledge URL</label>
              <input id="ast-url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://yourcompany.com/faq" className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
            </div>
            <div>
              <label htmlFor="ast-fb" className="block text-xs font-medium mb-1">Fallback Message</label>
              <input id="ast-fb" value={fallbackMessage} onChange={(e) => setFallbackMessage(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={handoffEnabled} onChange={(e) => setHandoffEnabled(e.target.checked)} />
            <span>Enable automatic human agent handoff when requested</span>
          </label>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button type="submit" className="px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">
              Save Assistant Configuration
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(embedCode);
                notify('Website embed script copied', 'success');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-800 rounded-lg"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Website Embed Code
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs overflow-x-auto text-slate-600 dark:text-slate-400">
            {embedCode}
          </pre>
        </form>

        {/* Live Chatbot Preview */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden h-[560px]">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
            <Bot className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-sm font-semibold">Live Chatbot Preview</h3>
              <p className="text-xs text-slate-500">Powered by server-side Gemini AI</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/50">
            {previewMessages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                  m.sender === 'ai'
                    ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mr-auto'
                    : 'bg-indigo-600 text-white ml-auto'
                }`}
              >
                <div className="flex items-center gap-1 opacity-70 mb-1">
                  {m.sender === 'ai' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                  <span>{m.sender === 'ai' ? name : 'Visitor'}</span>
                </div>
                <p>{m.text}</p>
              </div>
            ))}
            {previewLoading && <p className="text-xs text-slate-400">Thinking...</p>}
          </div>

          <form onSubmit={handlePreviewSend} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              value={previewInput}
              onChange={(e) => setPreviewInput(e.target.value)}
              placeholder="Ask about pricing or booking..."
              aria-label="Test chatbot message"
              className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={previewLoading}
              aria-label="Send test message"
              className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
