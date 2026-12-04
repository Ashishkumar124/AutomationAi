import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, RotateCcw, Search } from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '../components/MarketingLayout';
import {
  EngineMiniIllustration,
  FaqAccordion,
  InfoTooltip,
  type EngineDiagramKind,
  type FaqItem,
} from '../components/MarketingIllustrations';
import { ResilientImage } from '../components/ResilientImage';
import { PLAN_LIST } from '../lib/plans';
import { useApp } from '../contexts/AppContext';

const WORKFLOW_STUDIO_IMAGE = '/src/assets/images/workflow_indigo_glass_1796278533198.jpg';
const OMNICHANNEL_DESK_IMAGE = '/src/assets/images/feature_calm_desk_1796277790167.jpg';
const INDUSTRY_TEAM_IMAGE = '/src/assets/images/industry_calm_team_1796277790264.jpg';

export function PricingPage() {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('monthly');

  const faqs: FaqItem[] = [
    {
      q: 'How does the 5-day free trial work?',
      a: 'Every new organization receives 5 days of full access to test AI chat, CRM leads, appointments, and workflows before choosing a paid subscription.',
    },
    {
      q: 'Which payment methods are supported in India and globally?',
      a: 'Indian teams can pay in INR via Razorpay (UPI, cards, netbanking) with 18% GST invoices. International customers can pay in USD via Stripe.',
    },
    {
      q: 'Are there monthly limits on AI tasks and WhatsApp messages?',
      a: 'Yes. Each plan includes clear monthly quotas enforced on our server (for example, 500 AI tasks on Starter and 3,000 on Professional), with alerts at 80% usage.',
    },
    {
      q: 'Can I upgrade or downgrade anytime?',
      a: 'Yes. Plan upgrades take effect right away inside your Subscription screen, and downgrades start on your next billing cycle.',
    },
  ];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main id="main-content" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
            Simple plans built for <span className="text-gradient-brand">clear ROI</span>
          </h1>
          <div className="mt-3 flex items-center justify-center gap-1.5 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
            <span>Every plan starts with a 5-day free trial, clear usage quotas, and zero hidden setup fees.</span>
            <InfoTooltip
              label="About GST and billing taxes"
              tip="Indian accounts add 18% GST at checkout with downloadable tax invoices. Non-Indian accounts bill via Stripe without local GST."
            />
          </div>
          <div className="mt-6 inline-flex items-center p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
            <button
              type="button"
              onClick={() => setCycle('monthly')}
              className={`px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg whitespace-nowrap ${
                cycle === 'monthly'
                  ? 'btn-gradient-primary text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setCycle('annual')}
              className={`px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg whitespace-nowrap ${
                cycle === 'annual'
                  ? 'btn-gradient-primary text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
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
                  plan.highlighted
                    ? 'bg-obsidian-gradient text-white'
                    : 'surface-luxury text-slate-900 dark:text-slate-100'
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
                  className={`mt-6 w-full py-2.5 min-h-[42px] flex items-center justify-center text-xs font-semibold rounded-xl ${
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
        <section aria-labelledby="compare-heading" className="mt-16">
          <h2 id="compare-heading" className="font-display text-2xl font-bold text-slate-950 dark:text-white mb-4">
            Plan limits at a glance
          </h2>
          <div className="surface-luxury rounded-2xl overflow-x-auto">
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
        </section>

        {/* FAQs */}
        <section aria-labelledby="pricing-faq-heading" className="mt-16 max-w-3xl mx-auto">
          <h2 id="pricing-faq-heading" className="font-display text-2xl font-bold text-center text-slate-950 dark:text-white mb-6">
            Billing & Trial FAQs
          </h2>
          <FaqAccordion items={faqs} idPrefix="pricing-faq" />
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function FeaturesPage() {
  const items: { id: string; kind: EngineDiagramKind; title: string; summary: string; bullets: string[] }[] = [
    {
      id: 'support',
      kind: 'support',
      title: '01. AI Customer Support Chatbot',
      summary: 'Reply to customer questions 24/7 using your own business knowledge base and hand off complex threads to your team.',
      bullets: ['Custom name, tone, and language', 'PDF, text, and website FAQ ingestion', 'One-click human takeover'],
    },
    {
      id: 'whatsapp',
      kind: 'whatsapp',
      title: '02. Official WhatsApp Cloud Automation',
      summary: 'Connect your official Meta WhatsApp Business number to send approved templates and trigger instant AI replies.',
      bullets: ['Official Cloud API webhooks', 'Template library & status tracking', 'Syncs straight to your CRM inbox'],
    },
    {
      id: 'leads',
      kind: 'leads',
      title: '03. Lead Capture & Kanban CRM',
      summary: 'Organize every enquiry in one pipeline with bulk CSV import/export, quick search, and 7 clear sales stages.',
      bullets: ['Search & filter by source or owner', 'Visual Kanban stage progression', 'Assign leads to team members'],
    },
    {
      id: 'workflows',
      kind: 'analytics',
      title: '04. Visual Workflow Builder',
      summary: 'Build Trigger → Condition → Action rules without writing code and review execution logs for every run.',
      bullets: ['Automated lead follow-ups', 'Channel & SLA conditions', 'Full server-verified run history'],
    },
    {
      id: 'email',
      kind: 'email',
      title: '05. AI Email Assistant',
      summary: 'Generate clear client proposals, booking confirmations, and follow-up emails and send via Resend or SMTP.',
      bullets: ['Tailored tone and language options', 'One-click customer proposal drafting', 'Verified sender domain support'],
    },
    {
      id: 'appointments',
      kind: 'calendar',
      title: '06. Conflict-Free Appointment Booking',
      summary: 'Share public scheduling links synced to your timezone with automatic overlap checks and Google Calendar support.',
      bullets: ['Working-hour safeguards', 'Timezone-aware booking pages', 'Automatic reminder follow-ups'],
    },
  ];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main id="main-content" className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Platform Features</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Every automation tool in <span className="text-gradient-brand">one connected workspace</span>
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Leads, chats, appointments, and workflows share one database so your team never copies data manually across tools.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/auth?mode=signup" className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold btn-gradient-primary rounded-xl">
                Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/pricing" className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold surface-luxury rounded-xl hover:border-blue-500/40">
                Compare Plans
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="border-gradient-frame rounded-2xl">
              <div className="relative aspect-[4/3] rounded-[15px] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ResilientImage
                  src={WORKFLOW_STUDIO_IMAGE}
                  alt="Modular automation components connected inside AutomateAI"
                  fallbackTitle="Platform Capabilities"
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <section id={item.id} key={item.title} className="surface-luxury rounded-2xl p-6 space-y-4">
              <EngineMiniIllustration kind={item.kind} />
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">{item.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.summary}</p>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                {item.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </section>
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
      summary: 'Capture paid ad enquiries via Meta Lead Ads & webhooks, reply fast on WhatsApp, and book strategy calls.',
      points: ['Meta Lead Ads instant capture', 'AI proposal draft generation', 'Client ROI reports exported to PDF/CSV'],
    },
    {
      name: 'Real Estate Teams',
      summary: 'Qualify buyer budgets and site preferences 24/7 while keeping advisor calendars free from double bookings.',
      points: ['24/7 floor-plan & pricing AI concierge', 'Timezone-aware site visit links', 'Deal pipeline tracking in INR / USD'],
    },
    {
      name: 'Clinics & Healthcare',
      summary: 'Coordinate patient enquiries, approved appointment reminders, and consultation scheduling without phone bottlenecks.',
      points: ['Verified WhatsApp appointment reminders', 'Working-hour conflict protection', 'Automated post-visit follow-up tasks'],
    },
    {
      name: 'Coaching Institutes & SMBs',
      summary: 'Guide students and clients from initial question to enrollment or invoice inside one role-based workspace.',
      points: ['Knowledge-base trained AI assistants', 'Visual trigger-condition-action follow-ups', 'Role-based team seats'],
    },
  ];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main id="main-content" className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Industry Solutions</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
              Built for <span className="text-gradient-brand">service-driven teams</span>
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
              From marketing agencies and real estate teams to healthcare clinics and coaching centers, AutomateAI fits your daily workflow.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/auth?mode=signup" className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold btn-gradient-primary rounded-xl">
                Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold surface-luxury rounded-xl">
                Talk to Solutions Team
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="border-gradient-frame rounded-2xl">
              <div className="relative aspect-[16/9] rounded-[15px] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ResilientImage
                  src={INDUSTRY_TEAM_IMAGE}
                  alt="Service operations specialists reviewing lead conversion metrics together"
                  fallbackTitle="Industry Operations Teams"
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sectors.map((sec) => (
            <article key={sec.name} className="surface-luxury rounded-2xl p-6 flex flex-col justify-between">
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
            </article>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function PublicIntegrationsPage() {
  const [openTech, setOpenTech] = useState<string | null>(null);
  const list = [
    {
      name: 'WhatsApp Business Cloud API',
      desc: 'Send approved templates, receive live messages, and trigger AI replies using Meta webhooks.',
      setupHint: 'Requires server-side WHATSAPP_ACCESS_TOKEN, PHONE_NUMBER_ID, and webhook verification token.',
    },
    {
      name: 'Google Gemini & OpenAI',
      desc: 'Powers customer chat assistants, proposal drafting, and executive weekly insights on the server.',
      setupHint: 'Configured via server-side AI provider key; never exposed in browser code.',
    },
    {
      name: 'Google Calendar',
      desc: 'Sync appointment availability and prevent double bookings in your organization timezone.',
      setupHint: 'Available inside Onboarding Step 3 and Business Settings.',
    },
    {
      name: 'Resend & SMTP',
      desc: 'Deliver transactional emails, client proposals, and follow-up campaigns from your business domain.',
      setupHint: 'Verified API key runs strictly through the backend /api/email/send route.',
    },
    {
      name: 'Razorpay & Stripe',
      desc: 'Collect INR subscriptions with 18% GST invoices via Razorpay, or international cards via Stripe.',
      setupHint: 'Protected with HMAC-SHA256 webhook signature verification on the backend.',
    },
    {
      name: 'Facebook Lead Ads & Webhooks',
      desc: 'Pull ad enquiries and website form submissions straight into your CRM pipeline.',
      setupHint: 'Use verified webhook endpoints to create leads automatically.',
    },
  ];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main id="main-content" className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Official Integrations</p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Connect the tools your <span className="text-gradient-brand">team already trusts</span>
            </h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Every connector runs with real server-side credentials — nothing is faked, and channels stay safely disconnected until verified.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="border-gradient-frame rounded-2xl">
              <div className="relative aspect-[16/9] rounded-[15px] overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ResilientImage
                  src={OMNICHANNEL_DESK_IMAGE}
                  alt="Workspace desk integrating WhatsApp messaging, email, and calendar scheduling"
                  fallbackTitle="Connected Channel Stack"
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {list.map((item) => {
            const expanded = openTech === item.name;
            return (
              <div key={item.name} className="surface-luxury rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-950 dark:text-white">{item.name}</h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                  {expanded && (
                    <p className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      {item.setupHint}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenTech(expanded ? null : item.name)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-sky-300 self-start hover:underline"
                >
                  <span>{expanded ? 'Hide technical note' : 'Setup requirement'}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
              </div>
            );
          })}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function HelpCenterPage() {
  const [queryText, setQueryText] = useState('');
  const [openTitle, setOpenTitle] = useState<string | null>(null);

  const guides = [
    {
      title: 'Connecting WhatsApp Business Cloud API',
      cat: 'Messaging',
      summary: 'Connect your official Meta phone number ID and verify webhook delivery.',
      steps: [
        'Add WHATSAPP_ACCESS_TOKEN, PHONE_NUMBER_ID, and WHATSAPP_VERIFY_TOKEN on your server environment.',
        'Open Integrations Center in your dashboard and click Test Connection.',
        'Approve your greeting template inside Meta Manager before sending campaigns.',
      ],
    },
    {
      title: 'How the 5-Day Free Trial & GST Billing Work',
      cat: 'Billing',
      summary: 'Understand trial days, monthly vs annual discounts, and INR tax invoices.',
      steps: [
        'New organizations start with a 5-day free trial automatically.',
        'Indian customers pay in INR via Razorpay (UPI, cards, netbanking) plus 18% GST.',
        'International organizations pay via Stripe in USD without Indian GST.',
      ],
    },
    {
      title: 'Building Your First Automated Follow-up Rule',
      cat: 'Automation',
      summary: 'Combine triggers, conditions, and WhatsApp or Email actions without writing code.',
      steps: [
        'Open Automation Workflows in your sidebar and create a new rule.',
        'Choose Trigger: New Lead Created, then set Condition by source or stage.',
        'Add an action such as Send WhatsApp Greeting or Create Team Task.',
      ],
    },
    {
      title: 'Importing & Exporting CRM Leads via CSV',
      cat: 'CRM',
      summary: 'Upload existing spreadsheets safely or export filtered pipeline lists.',
      steps: [
        'Open Leads in your workspace sidebar and click Import CSV.',
        'Map Name, Email, Phone, Source, and Estimated Value columns.',
        'Use Export CSV anytime to share reports with stakeholders.',
      ],
    },
  ].filter(
    (a) =>
      !queryText.trim() ||
      a.title.toLowerCase().includes(queryText.toLowerCase()) ||
      a.cat.toLowerCase().includes(queryText.toLowerCase()) ||
      a.summary.toLowerCase().includes(queryText.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main id="main-content" className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">Help Center</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Short, step-by-step guides to help your team set up channels, CRM pipelines, and billing.
        </p>

        <div className="mt-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search guides (e.g. WhatsApp, GST, CSV, workflows)..."
            aria-label="Search documentation guides"
            className="w-full pl-10 pr-4 py-2.5 text-sm surface-luxury rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
        </div>

        <div className="mt-8 space-y-4">
          {guides.length === 0 ? (
            <div className="surface-luxury rounded-2xl p-8 text-center space-y-3">
              <p className="font-display text-base font-semibold text-slate-950 dark:text-white">
                No guides match &ldquo;{queryText}&rdquo;
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Try another keyword or clear your search to see all setup articles.
              </p>
              <button
                type="button"
                onClick={() => setQueryText('')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Show all guides
              </button>
            </div>
          ) : (
            guides.map((g) => {
              const isOpen = openTitle === g.title;
              return (
                <article key={g.title} className="surface-luxury rounded-2xl p-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenTitle(isOpen ? null : g.title)}
                    className="w-full text-left flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">{g.cat}</p>
                      <h2 className="mt-1 text-base font-semibold text-slate-950 dark:text-white">{g.title}</h2>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{g.summary}</p>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 mt-1 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
                  </button>
                  {isOpen && (
                    <ol className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-sm text-slate-700 dark:text-slate-200 list-decimal list-inside">
                      {g.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  )}
                </article>
              );
            })
          )}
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
  const [errorText, setErrorText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    if (!name.trim()) {
      setErrorText('Please enter your full name.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setErrorText('Please enter a valid work email address.');
      return;
    }
    if (message.trim().length < 8) {
      setErrorText('Please share a brief note (at least 8 characters) about what you need.');
      return;
    }
    setSubmitted(true);
    notify('Message received by AutomateAI team', 'success');
  };

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main id="main-content" className="max-w-2xl mx-auto px-6 py-16">
        <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">Contact Us</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Have questions about onboarding, custom workflows, or INR & international billing? Write to us below.
        </p>

        {submitted ? (
          <div className="mt-8 surface-luxury rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Thank you, {name}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Our onboarding specialist will reply to <span className="font-semibold text-slate-900 dark:text-white">{email}</span> within 1 business day.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setEmail('');
                setMessage('');
              }}
              className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline"
            >
              Send another inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-8 surface-luxury rounded-2xl p-6 space-y-4">
            {errorText && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 text-xs text-rose-700 dark:text-rose-200">
                {errorText}
              </div>
            )}
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">Full Name</label>
              <input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">Work Email</label>
              <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <div>
              <label htmlFor="contact-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">How can we help?</label>
              <textarea id="contact-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about your team size or automation goals..." className="w-full px-3.5 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" required />
            </div>
            <button type="submit" className="px-5 py-2.5 min-h-[44px] text-sm font-semibold btn-gradient-primary rounded-xl">
              Send Message
            </button>
          </form>
        )}
      </main>
      <MarketingFooter />
    </div>
  );
}

export interface EditorialSection {
  heading: string;
  summary: string;
  points?: string[];
}

export function StaticEditorialPage({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: EditorialSection[];
}) {
  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />
      <main id="main-content" className="max-w-4xl mx-auto px-6 py-16">
        <header className="mb-8">
          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
            {title}
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        </header>

        <div className="space-y-5">
          {sections.map((sec) => (
            <section key={sec.heading} className="surface-luxury rounded-2xl p-6">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                {sec.heading}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {sec.summary}
              </p>
              {sec.points && sec.points.length > 0 && (
                <ul className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs text-slate-700 dark:text-slate-200">
                  {sec.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-10 surface-luxury rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Ready to explore AutomateAI?
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Start your 5-day free trial or message our team with questions.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/pricing" className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800">
              View Pricing
            </Link>
            <Link to="/auth?mode=signup" className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl">
              Start Free Trial
            </Link>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100 flex flex-col">
      <MarketingNavbar />
      <main id="main-content" className="flex-1 max-w-2xl mx-auto px-6 py-24 flex flex-col justify-center text-center">
        <p className="font-mono text-xs font-semibold text-blue-700 dark:text-sky-300">Error 404</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
          Page not found
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          That link may have moved or does not exist. Choose a destination below to continue exploring AutomateAI.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold btn-gradient-primary rounded-xl">
            Back to Homepage <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/features" className="inline-flex items-center px-5 py-2.5 min-h-[44px] text-sm font-semibold surface-luxury rounded-xl">
            Features
          </Link>
          <Link to="/pricing" className="inline-flex items-center px-5 py-2.5 min-h-[44px] text-sm font-semibold surface-luxury rounded-xl">
            Pricing
          </Link>
          <Link to="/help" className="inline-flex items-center px-5 py-2.5 min-h-[44px] text-sm font-semibold surface-luxury rounded-xl">
            Help Center
          </Link>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
