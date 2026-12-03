import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Search } from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '../components/MarketingLayout';
import { ResilientImage } from '../components/ResilientImage';
import { PLAN_LIST } from '../lib/plans';
import { useApp } from '../contexts/AppContext';

const WORKFLOW_STUDIO_IMAGE = '/src/assets/images/workflow_indigo_glass_1796278533198.jpg';
const OMNICHANNEL_DESK_IMAGE = '/src/assets/images/feature_calm_desk_1796277790167.jpg';
const INDUSTRY_TEAM_IMAGE = '/src/assets/images/industry_calm_team_1796277790264.jpg';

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
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
            Plans built for <span className="text-gradient-brand">measurable ROI</span>
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Start with a 5-day free trial. Transparent quotas, GST-ready invoices, and zero hidden setup fees.
          </p>
          <div className="mt-6 inline-flex items-center p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
            <button
              type="button"
              onClick={() => setCycle('monthly')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap ${
                cycle === 'monthly' ? 'btn-gradient-primary text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setCycle('annual')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap ${
                cycle === 'annual' ? 'btn-gradient-primary text-white' : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Annual Billing (20% Off)
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {PLAN_LIST.map((plan) => {
            const price = cycle === 'annual' ? plan.annualMonthlyPriceInr : plan.monthlyPriceInr;
            const inner = (
              <div
                className={`rounded-[15px] p-6 flex flex-col justify-between h-full ${
                  plan.highlighted ? 'bg-obsidian-gradient text-white' : 'surface-luxury text-slate-900 dark:text-slate-100'
                }`}
              >
                <div>
                  <h2 className={`font-display text-lg font-bold ${plan.highlighted ? 'text-white' : 'text-slate-950 dark:text-white'}`}>
                    {plan.name}
                  </h2>
                  <p className={`text-xs mt-1 ${plan.highlighted ? 'text-sky-200/90' : 'text-slate-500 dark:text-slate-400'}`}>
                    {plan.audience}
                  </p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className={`font-display text-3xl font-bold tabular-nums ${plan.highlighted ? 'text-white' : 'text-slate-950 dark:text-white'}`}>
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    <span className={`text-xs ${plan.highlighted ? 'text-sky-200/85' : 'text-slate-500 dark:text-slate-400'}`}>
                      /mo {plan.id === 'enterprise' ? '+' : ''}
                    </span>
                  </div>
                  <p className={`text-xs mt-1 ${plan.highlighted ? 'text-sky-200/75' : 'text-slate-500 dark:text-slate-400'}`}>
                    {cycle === 'annual' ? 'Billed annually' : 'Billed monthly'} · +18% GST in India
                  </p>
                  <ul className={`mt-5 space-y-2.5 text-xs ${plan.highlighted ? 'text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}>
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${plan.highlighted ? 'text-emerald-300' : 'text-emerald-600 dark:text-emerald-400'}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={`/auth?mode=signup&plan=${plan.id}`}
                  className={`mt-6 w-full py-2.5 text-center text-xs font-semibold rounded-xl ${
                    plan.highlighted ? 'bg-white text-slate-950 hover:bg-slate-100' : 'btn-gradient-primary'
                  }`}
                >
                  Start 5-Day Free Trial
                </Link>
              </div>
            );
            return plan.highlighted ? (
              <div key={plan.id} className="border-gradient-frame rounded-2xl">{inner}</div>
            ) : (
              <div key={plan.id} className="rounded-2xl">{inner}</div>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div className="mt-16 surface-luxury rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200">
              <tr>
                <th className="py-3.5 px-5 font-semibold">Monthly Quota / Capability</th>
                {PLAN_LIST.map((p) => (
                  <th key={p.id} className="py-3.5 px-5 font-semibold">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 tabular-nums text-slate-600 dark:text-slate-300">
              <tr>
                <td className="py-3 px-5 font-medium text-slate-950 dark:text-white">AI Tasks / Month</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.aiRequests.toLocaleString()}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-950 dark:text-white">Messages Sent / Month</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.messagesSent.toLocaleString()}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-950 dark:text-white">CRM Lead Capacity</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.leadsCount.toLocaleString()}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-950 dark:text-white">AI Assistants</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.assistantsCount}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-950 dark:text-white">Team Seats</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.teamSeats}</td>)}
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-950 dark:text-white">Workflow Executions / Month</td>
                {PLAN_LIST.map((p) => <td key={p.id} className="py-3 px-5">{p.limits.workflowRuns.toLocaleString()}</td>)}
              </tr>
            </tbody>
          </table>
        </div>

        {/* FAQs */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-center text-slate-950 dark:text-white">Billing & Trial FAQs</h2>
          <div className="mt-6 space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="surface-luxury rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-slate-950 dark:text-white">{faq.q}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{faq.a}</p>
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
  const items = [
    ['01. AI Customer Support Chatbot', 'Train custom assistants with FAQs, business descriptions, fallback responses, and one-click human handoff.'],
    ['02. Official WhatsApp Business Cloud API', 'Connect your verified phone number ID, manage webhook verification, send approved templates, and trigger AI replies.'],
    ['03. Lead Management & Kanban CRM', 'Search, filter, import/export CSV, assign team members, and move leads across 7 customizable sales stages.'],
    ['04. Visual Automation Workflow Builder', 'Combine triggers, conditions, and actions into real executable workflows with step-by-step execution logs.'],
    ['05. AI Email Assistant', 'Generate consultative proposals, follow-ups, and booking confirmations and send via Resend or SMTP.'],
    ['06. Appointment Booking & Calendar', 'Prevent double booking with working-hour guards, timezone awareness, and shareable booking forms.'],
  ];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Platform Capabilities</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Engineered <span className="text-gradient-brand">Automation Modules</span>
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Every module in AutomateAI shares a single multi-tenant database so leads, conversations, appointments, and workflows stay synchronized automatically.
            </p>
            <div className="mt-6">
              <Link to="/auth?mode=signup" className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold btn-gradient-primary rounded-xl">
                Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="border-gradient-frame rounded-2xl">
              <div className="relative aspect-[4/3] rounded-[15px] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ResilientImage
                  src={WORKFLOW_STUDIO_IMAGE}
                  alt="Modular cobalt optical glass prisms resting on sunlit off-white stone"
                  fallbackTitle="Platform Capabilities"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map(([title, desc]) => (
            <div key={title} className="surface-luxury rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">{title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function SolutionsPage() {
  const sectors = [
    {
      name: 'Digital Marketing Agencies',
      summary: 'Capture paid ad enquiries via Meta Lead Ads & webhooks, reply instantaneously over WhatsApp, and schedule strategy calls.',
      points: ['Meta Lead Ads instant webhook capture', 'AI proposal draft generation', 'Client ROI reports exported to PDF/CSV'],
    },
    {
      name: 'Real Estate Teams',
      summary: 'Qualify buyer budgets and site preferences 24/7 while keeping advisor calendars protected against double bookings.',
      points: ['24/7 floor-plan & pricing AI concierge', 'Timezone-aware site visit booking links', 'Deal value pipeline tracking in INR / USD'],
    },
    {
      name: 'Clinics & Healthcare',
      summary: 'Coordinate patient enquiries, approved appointment reminders, and consultation scheduling without front-desk bottlenecks.',
      points: ['Verified WhatsApp appointment templates', 'Working-hour conflict guard', 'Automated post-visit check-in tasks'],
    },
    {
      name: 'Coaching Institutes & SMBs',
      summary: 'Guide students and clients from initial question to enrollment or invoice in one unified role-based workspace.',
      points: ['Knowledge-base trained AI chat assistants', 'Visual trigger-condition-action follow-ups', 'Role-based founder, manager & agent seats'],
    },
  ];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Industry Solutions</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Built for <span className="text-gradient-brand">service-driven organizations</span>
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              From high-velocity marketing agencies and real estate brokerages to healthcare clinics and coaching centers, AutomateAI adapts to your exact operational cadence.
            </p>
            <div className="mt-6">
              <Link to="/auth?mode=signup" className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold btn-gradient-primary rounded-xl">
                Configure Your Industry Workspace <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="border-gradient-frame rounded-2xl">
              <div className="relative aspect-[16/9] rounded-[15px] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ResilientImage
                  src={INDUSTRY_TEAM_IMAGE}
                  alt="Industry specialists reviewing customer conversion metrics inside sunlit studio"
                  fallbackTitle="Industry Operations Teams"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sectors.map((sec) => (
            <div key={sec.name} className="surface-luxury rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">{sec.name}</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{sec.summary}</p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-200 border-t border-slate-200/80 dark:border-slate-800 pt-4">
                  {sec.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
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
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
          <div className="lg:col-span-7">
            <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Connected <span className="text-gradient-brand">Ecosystem</span>
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Integrate your messaging, calendar, email, and payment stack using verified server-side credentials. Connectors remain strictly disconnected until valid secrets are configured.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="border-gradient-frame rounded-2xl">
              <div className="relative aspect-[16/9] rounded-[15px] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ResilientImage
                  src={OMNICHANNEL_DESK_IMAGE}
                  alt="Connected customer communication desk integrating messaging and email"
                  fallbackTitle="Connected Channel Stack"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {list.map(([name, desc]) => (
            <div key={name} className="surface-luxury rounded-2xl p-6">
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">{name}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{desc}</p>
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
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">Help Center</h1>
        <div className="mt-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search documentation guides..."
            aria-label="Search documentation guides"
            className="w-full pl-10 pr-4 py-2.5 text-sm surface-luxury rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>
        <div className="mt-8 space-y-4">
          {articles.map((a) => (
            <div key={a.title} className="surface-luxury rounded-2xl p-5">
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">{a.cat}</p>
              <h2 className="mt-1 text-base font-semibold text-slate-950 dark:text-white">{a.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{a.summary}</p>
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
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-2xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">Contact Us</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Questions about Enterprise onboarding, custom API workflows, or INR/international billing? Reach out directly.
        </p>

        {submitted ? (
          <div className="mt-8 surface-luxury rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Thank you, {name}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Our onboarding specialist will reply to {email} within 1 business day.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 surface-luxury rounded-2xl p-6 space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">Full Name</label>
              <input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">Work Email</label>
              <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <div>
              <label htmlFor="contact-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">How can we help?</label>
              <textarea id="contact-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <button type="submit" className="px-5 py-2.5 text-sm font-semibold btn-gradient-primary rounded-xl">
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
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">{title}</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">{subtitle}</p>
        <div className="mt-8 space-y-5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed surface-luxury rounded-2xl p-6">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
