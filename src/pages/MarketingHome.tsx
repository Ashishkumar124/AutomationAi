import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  GitBranch,
  LineChart,
  Mail,
  MessageSquare,
  Repeat,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '../components/MarketingLayout';
import { ResilientImage } from '../components/ResilientImage';
import { PLAN_LIST } from '../lib/plans';

const HERO_STUDIO_IMAGE = '/src/assets/images/hero_cream_studio_1796278533442.jpg';
const WORKFLOW_PRISM_IMAGE = '/src/assets/images/workflow_indigo_glass_1796278533198.jpg';

const WORKFLOW_BLUEPRINTS = [
  {
    id: 'capture',
    step: '01. Capture',
    title: 'Inbound Lead Capture & Instant Routing',
    summary:
      'Every enquiry from WhatsApp Cloud API, website chat widgets, Meta Lead Ads, or webhook forms enters a unified multi-tenant pipeline without manual spreadsheet entry.',
    trigger: 'New Lead Created (Website / WhatsApp / Webhook)',
    condition: 'Source matches inbound channel or campaign tag',
    action: 'Assign team owner and dispatch instant acknowledgment',
  },
  {
    id: 'qualify',
    step: '02. Qualify',
    title: 'AI Knowledge Grounding & Qualification',
    summary:
      'Custom AI assistants trained on your service documentation answer pricing, availability, and scope questions in seconds while escalating nuanced threads to human specialists.',
    trigger: 'Customer Message Received',
    condition: 'Intent requires product or pricing qualification',
    action: 'Draft contextual reply and update CRM stage to Qualified',
  },
  {
    id: 'convert',
    step: '03. Convert',
    title: 'Conflict-Free Booking & Follow-up Cadence',
    summary:
      'Prospects book open slots synced directly to your organization timezone and working hours, followed automatically by proposal emails and task reminders.',
    trigger: 'Appointment Requested or SLA Window Reached',
    condition: 'Time slot available within business hours',
    action: 'Confirm booking and schedule follow-up task reminder',
  },
];

const FOUNDATION_PILLARS = [
  {
    title: 'Multi-Tenant Isolation',
    detail: 'Isolated organization records enforced at API middleware and database rules.',
  },
  {
    title: 'WhatsApp Cloud API',
    detail: 'Official Meta messaging templates, webhooks, and live inbox syncing.',
  },
  {
    title: 'Grounded Server AI',
    detail: 'Drafts, replies, and executive reports execute against live database context.',
  },
  {
    title: 'INR GST & Stripe Ready',
    detail: 'Automated Indian GST billing via Razorpay alongside global Stripe plans.',
  },
];

const CORE_ENGINES = [
  {
    icon: Bot,
    title: 'AI Customer Support',
    category: 'Conversational Intelligence',
    description:
      'Resolve website and chat questions 24/7 using your business knowledge base, FAQs, and configurable tone with one-click human handoff.',
    featured: true,
  },
  {
    icon: MessageSquare,
    title: 'WhatsApp Cloud Automation',
    category: 'Official Meta API',
    description:
      'Automate inbound replies, approved template notifications, and real-time webhook events over the official WhatsApp Business Cloud API.',
    featured: true,
  },
  {
    icon: Target,
    title: 'Smart Lead Capture',
    category: 'Omnichannel Ingestion',
    description: 'Centralize enquiries from web chat, WhatsApp, Facebook Lead Ads, and CSV imports.',
    featured: false,
  },
  {
    icon: Mail,
    title: 'AI Email Assistant',
    category: 'Resend & SMTP',
    description: 'Draft tailored proposals and booking confirmations with verified sender delivery.',
    featured: false,
  },
  {
    icon: CalendarCheck,
    title: 'Appointment Scheduling',
    category: 'Conflict Guard',
    description: 'Share public booking links synced to your timezone with automatic conflict prevention.',
    featured: false,
  },
  {
    icon: Repeat,
    title: 'Automated Follow-ups',
    category: 'Visual Rules',
    description: 'Trigger timed follow-ups when prospects have not replied within your SLA window.',
    featured: false,
  },
  {
    icon: Users,
    title: 'CRM & Sales Pipeline',
    category: '7-Stage Kanban',
    description: 'Track contacts, deal values, team assignments, and complete interaction timelines.',
    featured: false,
  },
  {
    icon: LineChart,
    title: 'Executive AI Analytics',
    category: 'Live Reporting',
    description: 'Monitor conversion rates, channel attribution, and AI summaries from live records.',
    featured: false,
  },
];

const INDUSTRIES = [
  {
    id: 'agencies',
    label: 'Digital Marketing Agencies',
    headline: 'Convert ad clicks into booked strategy calls automatically',
    summary:
      'Route Facebook and Google Ads leads directly into WhatsApp qualification flows and assign warm prospects to account managers.',
    workflows: [
      'Instant WhatsApp greeting after Meta Lead Ad submission',
      'Automated proposal email draft generated from client budget notes',
      'Client acquisition reports exported cleanly to CSV or PDF',
    ],
  },
  {
    id: 'realestate',
    label: 'Real Estate Businesses',
    headline: 'Qualify property buyers and schedule site visits around the clock',
    summary:
      'Answer floor-plan, possession date, and pricing queries via AI chat while preventing double-booked site visits.',
    workflows: [
      'Capture budget, locality preference, and timeline in chat',
      'Assign site-visit appointments to regional sales advisors',
      'Send automated WhatsApp confirmation and reminder templates',
    ],
  },
  {
    id: 'clinics',
    label: 'Clinics & Healthcare',
    headline: 'Reduce front-desk phone volume and coordinate patient scheduling',
    summary:
      'Let patients book, confirm, or reschedule consultations in their preferred language with clinic-hour safeguards.',
    workflows: [
      'Approved WhatsApp appointment confirmation and reminder templates',
      'Instant FAQ answers for consultation fees, timings, and preparations',
      'Follow-up task creation for post-consultation check-ins',
    ],
  },
  {
    id: 'coaching',
    label: 'Coaching Institutes',
    headline: 'Guide prospective students from enquiry to batch enrollment',
    summary:
      'Automate brochure sharing, counseling bookings, and fee follow-ups across peak admission seasons.',
    workflows: [
      '24/7 AI counselor answering batch timings and syllabus questions',
      'Automated counselor call scheduling with timezone support',
      'Kanban admission tracker across every enquiry stage',
    ],
  },
  {
    id: 'smb',
    label: 'Small & Medium Businesses',
    headline: 'Run enterprise-grade operations with a lean core team',
    summary:
      'Unify customer inbox, CRM deals, invoicing, and team tasks in one calm workspace without juggling six tools.',
    workflows: [
      'Centralized inbox for Website, WhatsApp, and Email threads',
      'Visual workflow builder for repetitive customer follow-ups',
      'Role-based permissions for founders, managers, and agents',
    ],
  },
];

const LAUNCH_STEPS = [
  {
    num: '01. Connect',
    title: 'Connect your business tools',
    desc: 'Link WhatsApp Business Cloud API, Google Calendar, Resend/SMTP, and your website chat widget in one screen.',
  },
  {
    num: '02. Configure',
    title: 'Configure AI assistants & rules',
    desc: 'Upload service FAQs, define tone and language, and build trigger-condition-action workflows visually.',
  },
  {
    num: '03. Automate',
    title: 'Let AI manage repetitive work',
    desc: 'Capture qualified leads, book conflict-free appointments, and monitor conversion performance in real time.',
  },
];

export function MarketingHome() {
  const [selectedBlueprint, setSelectedBlueprint] = useState(WORKFLOW_BLUEPRINTS[0].id);
  const [selectedIndustry, setSelectedIndustry] = useState(INDUSTRIES[0].id);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const activeBlueprint =
    WORKFLOW_BLUEPRINTS.find((b) => b.id === selectedBlueprint) || WORKFLOW_BLUEPRINTS[0];
  const activeIndustry = INDUSTRIES.find((i) => i.id === selectedIndustry) || INDUSTRIES[0];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />

      <main>
        {/* Asymmetric 2-Column Executive Split Hero + Full-Width 4-Card Strip */}
        <section className="bg-luxury-hero-wash border-b border-slate-200/80 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-6 pt-10 pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center py-2">
                <p className="text-xs font-semibold text-blue-700 dark:text-sky-300 tracking-wide">
                  AI Business Automation · Built for Indian & Global Teams
                </p>
                <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-[-0.03em] text-slate-950 dark:text-white text-balance leading-[1.06]">
                  Run Your Entire Business{' '}
                  <span className="text-gradient-brand">on Autopilot.</span>
                </h1>
                <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                  Automate customer conversations, capture leads, manage appointments, and run structured sales pipelines from one intelligent workspace.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/auth?mode=signup"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold btn-gradient-primary rounded-xl whitespace-nowrap shrink-0"
                  >
                    Start 5-Day Free Trial
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/features"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-600/50 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Features
                  </Link>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>5-day full access trial</span>
                  <span aria-hidden="true">·</span>
                  <span>Official WhatsApp Cloud API</span>
                  <span aria-hidden="true">·</span>
                  <span>GST & Stripe ready</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="border-gradient-frame rounded-2xl h-full">
                  <div className="relative h-72 sm:h-96 lg:h-full min-h-[380px] w-full rounded-[15px] overflow-hidden bg-obsidian-gradient">
                    <ResilientImage
                      src={HERO_STUDIO_IMAGE}
                      alt="AutomateAI executive operations studio with analytics display and leadership team"
                      fallbackTitle="Centralized Operations Command"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/20 to-transparent" />
                    <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 text-white">
                      <div>
                        <p className="text-xs font-medium text-sky-300">
                          Centralized Operations Command
                        </p>
                        <p className="mt-1 font-display text-lg font-semibold tracking-tight">
                          AI Support · WhatsApp Cloud · Sales Pipeline
                        </p>
                      </div>
                      <span className="font-mono text-xs text-slate-200/90 tabular-nums">
                        Isolated Multi-Tenant Workspace
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Infrastructure Foundation Strip */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {FOUNDATION_PILLARS.map((item) => (
                <div key={item.title} className="surface-luxury rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-sky-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{item.title}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Horizontal Tabbed Mechanism & Split Stage */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                Operational Workflow Blueprint
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                How AutomateAI connects channels to revenue
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl self-start shadow-xs">
              {WORKFLOW_BLUEPRINTS.map((bp) => {
                const isActive = selectedBlueprint === bp.id;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => setSelectedBlueprint(bp.id)}
                    className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                      isActive
                        ? 'btn-gradient-primary text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {bp.step}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Structured Stage Details */}
            <div className="lg:col-span-7 border-gradient-frame rounded-2xl">
              <div className="surface-luxury rounded-[15px] p-6 sm:p-8 h-full flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs font-semibold text-blue-700 dark:text-sky-300">
                    {activeBlueprint.step}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white text-balance">
                    {activeBlueprint.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeBlueprint.summary}
                  </p>

                  <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200/80 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Trigger</p>
                      <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeBlueprint.trigger}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Condition</p>
                      <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeBlueprint.condition}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Action</p>
                      <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeBlueprint.action}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    5-step guided onboarding · Zero fake seed records
                  </span>
                  <Link
                    to="/auth?mode=signup"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap"
                  >
                    Launch your clean workspace <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Framed Cobalt Glass Prism Showcase */}
            <div className="lg:col-span-5">
              <div className="border-gradient-frame rounded-2xl h-full">
                <div className="relative h-full min-h-[300px] rounded-[15px] overflow-hidden bg-slate-900">
                  <ResilientImage
                    src={WORKFLOW_PRISM_IMAGE}
                    alt="Precision cobalt and indigo optical glass prisms on light stone table"
                    fallbackTitle="Visual Workflow Engine"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between text-white">
                    <div>
                      <p className="font-mono text-xs text-sky-300">Visual Workflow Engine</p>
                      <p className="font-display text-base font-bold mt-0.5">
                        Trigger → Condition → Action Execution
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Horizontal 3-Column Contrast Anchor Deployment Timeline Band */}
        <section className="bg-obsidian-gradient text-white py-20 border-y border-slate-800">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-sky-300">Structured Deployment</p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                  Launch in three structured steps
                </h2>
                <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                  Everything your business needs, in one intelligent workspace—built around official provider webhooks and isolated customer data.
                </p>
              </div>
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-white text-slate-950 hover:bg-slate-100 rounded-xl whitespace-nowrap self-start shadow-md"
              >
                Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {LAUNCH_STEPS.map((step) => (
                <div key={step.num} className="pt-6 border-t border-white/15">
                  <span className="font-mono text-xs font-semibold text-sky-300">
                    {step.num}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Asymmetric 12-Col Bento Grid of 8 Automation Engines */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                Unified Platform Architecture
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Eight automation engines working together
              </h2>
            </div>
            <Link
              to="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
            >
              Inspect all platform capabilities <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {CORE_ENGINES.map((engine) => {
              const Icon = engine.icon;
              return (
                <div
                  key={engine.title}
                  className={`${
                    engine.featured ? 'md:col-span-6' : 'md:col-span-6 lg:col-span-4'
                  } surface-luxury rounded-2xl p-6 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 text-blue-700 dark:text-sky-300 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {engine.category}
                      </span>
                    </div>
                    <h3 className={`mt-4 font-display font-bold text-slate-950 dark:text-white ${engine.featured ? 'text-xl' : 'text-base'}`}>
                      {engine.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {engine.description}
                    </p>
                  </div>
                  <Link
                    to="/features"
                    className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline"
                  >
                    Learn more <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top Horizontal Industry Selector Tabs + Split Outcome Panel */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Industry Blueprints</p>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Tailored workflows for your industry
              </h2>
            </div>
            <Link
              to="/solutions"
              className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
            >
              Explore full solutions directory →
            </Link>
          </div>

          {/* Horizontal Tab Switcher */}
          <div className="flex flex-wrap gap-2 mb-6">
            {INDUSTRIES.map((ind) => {
              const active = selectedIndustry === ind.id;
              return (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => setSelectedIndustry(ind.id)}
                  className={`px-4 py-2.5 text-xs font-semibold rounded-xl border transition-all whitespace-nowrap ${
                    active
                      ? 'btn-gradient-primary border-transparent text-white'
                      : 'surface-luxury text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:border-blue-500/40'
                  }`}
                >
                  {ind.label}
                </button>
              );
            })}
          </div>

          <div className="border-gradient-frame rounded-2xl">
            <div className="surface-luxury rounded-[15px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                  {activeIndustry.label}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white text-balance">
                  {activeIndustry.headline}
                </h3>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeIndustry.summary}
                </p>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {activeIndustry.workflows.map((wf) => (
                    <div key={wf} className="py-3 flex items-start gap-3">
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700 dark:text-slate-200">{wf}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Ready to deploy in onboarding</span>
                  <Link
                    to="/auth?mode=signup"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold btn-gradient-primary rounded-xl whitespace-nowrap"
                  >
                    Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Preview on Soft Off-White Stone Band */}
        <section className="border-t border-slate-200/85 dark:border-slate-800 bg-[#F3F2EE]/80 dark:bg-[#050914] py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Transparent pricing with a 5-day free trial
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  All Indian subscriptions are subject to 18% GST. International cards billed via Stripe without local GST.
                </p>
              </div>
              <div className="inline-flex items-center p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl self-start shadow-xs">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    billingCycle === 'monthly'
                      ? 'btn-gradient-primary text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    billingCycle === 'annual'
                      ? 'btn-gradient-primary text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  Annual (Save 20%)
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {PLAN_LIST.map((plan) => {
                const price = billingCycle === 'annual' ? plan.annualMonthlyPriceInr : plan.monthlyPriceInr;
                const inner = (
                  <div
                    className={`rounded-[15px] p-6 flex flex-col justify-between h-full ${
                      plan.highlighted
                        ? 'bg-obsidian-gradient text-white'
                        : 'surface-luxury text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`font-display text-lg font-bold ${plan.highlighted ? 'text-white' : 'text-slate-950 dark:text-white'}`}>
                          {plan.name}
                        </h3>
                        {plan.highlighted && (
                          <span className="text-xs font-semibold text-sky-300 whitespace-nowrap">
                            Most Popular
                          </span>
                        )}
                      </div>
                      <p className={`mt-1 text-xs ${plan.highlighted ? 'text-sky-200/90' : 'text-slate-500 dark:text-slate-400'}`}>
                        {plan.audience}
                      </p>
                      <div className="mt-5 flex items-baseline gap-1">
                        <span className={`font-display text-3xl font-bold tabular-nums ${plan.highlighted ? 'text-white' : 'text-slate-950 dark:text-white'}`}>
                          ₹{price.toLocaleString('en-IN')}
                        </span>
                        <span className={`text-xs ${plan.highlighted ? 'text-sky-200/85' : 'text-slate-500 dark:text-slate-400'}`}>
                          /month
                        </span>
                      </div>
                      <p className={`mt-1 text-xs ${plan.highlighted ? 'text-sky-200/75' : 'text-slate-500 dark:text-slate-400'}`}>
                        ~${plan.usdEquivalentMonthly}/mo · 5-day free trial
                      </p>
                      <ul className={`mt-5 space-y-2.5 text-xs ${plan.highlighted ? 'text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}>
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${plan.highlighted ? 'text-emerald-300' : 'text-emerald-600 dark:text-emerald-400'}`} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to={`/auth?mode=signup&plan=${plan.id}`}
                      className={`mt-6 w-full py-2.5 text-center text-xs font-semibold rounded-xl transition-all ${
                        plan.highlighted
                          ? 'bg-white text-slate-950 hover:bg-slate-100 shadow-md'
                          : 'btn-gradient-primary'
                      }`}
                    >
                      Start 5-Day Trial
                    </Link>
                  </div>
                );

                return plan.highlighted ? (
                  <div key={plan.id} className="border-gradient-frame rounded-2xl">
                    {inner}
                  </div>
                ) : (
                  <div key={plan.id} className="rounded-2xl">
                    {inner}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-sky-300 hover:underline">
                View full feature comparison table & FAQs <GitBranch className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
