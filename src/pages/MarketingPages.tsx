import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Search } from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '../components/MarketingLayout';
import { PLAN_LIST } from '../lib/plans';
import { useApp } from '../contexts/AppContext';

export function PricingPage() {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');

  const faqs = [
    {
      q: 'How does the 5-day free trial work?',
      a: 'Every newly created organization receives full access to test AI chat, CRM leads, appointments, and workflows for 5 days before choosing a paid subscription.',
    },
    {
      q: 'What payment methods are supported in India and internationally?',
      a: 'Indian businesses can pay in INR via Razorpay (UPI, cards, netbanking) with 18% GST tax invoices. International organizations can subscribe via Stripe.',
    },
    {
      q: 'Are there usage limits on AI tasks and WhatsApp messages?',
      a: 'Yes. Each plan has explicit monthly limits enforced on our backend (for example, 500 AI tasks on Starter and 3,000 on Professional). You receive alerts at 80% usage.',
    },
    {
      q: 'Can I upgrade or downgrade at any time?',
      a: 'Yes. Plan upgrades take effect immediately in your Subscription settings, and downgrades apply from your next billing cycle.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-4xl font-bold tracking-tight">Plans built for measurable ROI</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Start with a 5-day free trial. Transparent quotas, GST-ready invoices, and zero hidden setup fees.
          </p>
          <div className="mt-6 inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setCycle('monthly')}
              className={`px-4 py-2 text-xs font-semibold rounded-md ${
                cycle === 'monthly' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setCycle('annual')}
              className={`px-4 py-2 text-xs font-semibold rounded-md ${
                cycle === 'annual' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Annual Billing (20% Off)
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLAN_LIST.map((plan) => {
            const price = cycle === 'annual' ? plan.annualMonthlyPriceInr : plan.monthlyPriceInr;
            return (
              <div
                key={plan.id}
                className={`rounded-xl p-6 flex flex-col justify-between border bg-white dark:bg-slate-900 ${
                  plan.highlighted ? 'border-indigo-600 shadow-sm' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <h2 className="font-display text-lg font-bold">{plan.name}</h2>
                  <p className="text-xs text-slate-500 mt-1">{plan.audience}</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-bold tabular-nums">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-slate-500">/mo {plan.id === 'enterprise' ? '+' : ''}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {cycle === 'annual' ? 'Billed annually' : 'Billed monthly'} · +18% GST in India
                  </p>
                  <ul className="mt-5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={`/auth?mode=signup&plan=${plan.id}`}
                  className="mt-6 w-full py-2.5 text-center text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Start 5-Day Free Trial
                </Link>
              </div>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div className="mt-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <tr>
                <th className="py-3.5 px-5 font-semibold">Monthly Quota / Capability</th>
                {PLAN_LIST.map((p) => (
                  <th key={p.id} className="py-3.5 px-5 font-semibold">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              <tr>
                <td className="py-3 px-5 font-medium">AI Tasks / Month</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.aiRequests.toLocaleString()}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium">Messages Sent / Month</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.messagesSent.toLocaleString()}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium">CRM Lead Capacity</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.leadsCount.toLocaleString()}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium">AI Assistants</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.assistantsCount}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium">Team Seats</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.teamSeats}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium">Workflow Executions / Month</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.workflowRuns.toLocaleString()}</td>)}
              </tr>
            </tbody>
          </table>
        </div>

        {/* FAQs */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-center">Billing & Trial FAQs</h2>
          <div className="mt-6 space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                <h3 className="text-sm font-semibold">{faq.q}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function FeaturesPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight">Platform Capabilities</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400 max-w-2xl">
          Every module in AutomateAI shares a single multi-tenant database so leads, conversations, appointments, and workflows stay synchronized automatically.
        </p>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            ['AI Customer Support Chatbot', 'Train custom assistants with FAQs, business descriptions, fallback responses, and one-click human handoff.'],
            ['Official WhatsApp Business Cloud API', 'Connect your verified phone number ID, manage webhook verification, send approved templates, and trigger AI replies.'],
            ['Lead Management & Kanban CRM', 'Search, filter, import/export CSV, assign team members, and drag leads across 7 customizable sales stages.'],
            ['Visual Automation Workflow Builder', 'Combine triggers, conditions, and actions into real executable workflows with step-by-step execution logs.'],
            ['AI Email Assistant', 'Generate consultative proposals, follow-ups, and booking confirmations and send via Resend or SMTP.'],
            ['Appointment Booking & Calendar', 'Prevent double booking with working-hour guards, timezone awareness, and shareable booking forms.'],
          ].map(([title, desc]) => (
            <div key={title} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function SolutionsPage() {
  return <FeaturesPage />;
}

export function PublicIntegrationsPage() {
  const list = [
    ['WhatsApp Business Cloud API', 'Official Meta Cloud API messaging, templates, and inbound webhooks.'],
    ['Google Gemini & OpenAI', 'Server-side AI intelligence for support chat, email drafting, and business reports.'],
    ['Google Calendar', 'Two-way appointment scheduling synced to organization timezone.'],
    ['Resend & SMTP', 'Verified transactional and follow-up email delivery.'],
    ['Razorpay & Stripe', 'Indian INR (UPI/cards + GST) and international card subscriptions.'],
    ['Facebook Lead Ads & Webhooks', 'Instant lead ingestion from Meta campaigns and custom REST endpoints.'],
  ];
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight">Connected Ecosystem</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400 max-w-2xl">
          Integrate your messaging, calendar, email, and payment stack using verified credentials.
        </p>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {list.map(([name, desc]) => (
            <div key={name} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <h2 className="text-base font-semibold">{name}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function HelpCenterPage() {
  const [queryText, setQueryText] = useState('');
  const articles = [
    { title: 'Connecting WhatsApp Business Cloud API', cat: 'Messaging', summary: 'How to set your WHATSAPP_ACCESS_TOKEN, PHONE_NUMBER_ID, and verify webhook callback URLs.' },
    { title: 'Setting up your 5-Day Free Trial & GST Billing', cat: 'Billing', summary: 'Understanding monthly vs annual billing, INR GST invoicing, and Razorpay/Stripe verification.' },
    { title: 'Building Your First Lead Follow-up Workflow', cat: 'Automation', summary: 'Combining New Lead triggers with Lead Source conditions and automated WhatsApp/Email actions.' },
    { title: 'Importing & Exporting Leads via CSV', cat: 'CRM', summary: 'Column mapping for bulk lead CSV uploads and exporting filtered pipeline views.' },
  ].filter((a) => !queryText || a.title.toLowerCase().includes(queryText.toLowerCase()) || a.summary.toLowerCase().includes(queryText.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight">Help Center</h1>
        <div className="mt-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search documentation guides..."
            aria-label="Search documentation guides"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
          />
        </div>
        <div className="mt-8 space-y-4">
          {articles.map((a) => (
            <div key={a.title} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{a.cat}</p>
              <h2 className="mt-1 text-base font-semibold">{a.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{a.summary}</p>
            </div>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function ContactPage() {
  const { notify } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) {
      notify('Please complete all required fields', 'error');
      return;
    }
    setSubmitted(true);
    notify('Message received by AutomateAI team', 'success');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-2xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight">Contact Us</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Questions about Enterprise onboarding, custom API workflows, or INR/international billing? Reach out directly.
        </p>

        {submitted ? (
          <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <h2 className="text-lg font-semibold">Thank you, {name}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Our onboarding specialist will reply to {email} within 1 business day.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium mb-1.5">Full Name</label>
              <input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium mb-1.5">Work Email</label>
              <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
            </div>
            <div>
              <label htmlFor="contact-msg" className="block text-xs font-medium mb-1.5">How can we help?</label>
              <textarea id="contact-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
            </div>
            <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">
              Send Message
            </button>
          </form>
        )}
      </main>
      <MarketingFooter />
    </div>
  );
}

export function StaticEditorialPage({ title, subtitle, paragraphs }: { title: string; subtitle: string; paragraphs: string[] }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{subtitle}</p>
        <div className="mt-8 space-y-5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
