import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  ChevronDown,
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
import {
  EngineMiniIllustration,
  FaqAccordion,
  InfoTooltip,
  StepProcessVisual,
  WorkflowDiagramSvg,
  type EngineDiagramKind,
  type FaqItem,
  type WorkflowStepId,
} from '../components/MarketingIllustrations';
import { ResilientImage } from '../components/ResilientImage';
import { PLAN_LIST } from '../lib/plans';

const HERO_STUDIO_IMAGE = '/src/assets/images/hero_cream_studio_1796278533442.jpg';
const WORKFLOW_PRISM_IMAGE = '/src/assets/images/workflow_indigo_glass_1796278533198.jpg';
const INDUSTRY_TEAM_IMAGE = '/src/assets/images/industry_calm_team_1796277790264.jpg';

const WORKFLOW_BLUEPRINTS: {
  id: WorkflowStepId;
  step: string;
  title: string;
  summary: string;
  trigger: string;
  condition: string;
  action: string;
}[] = [
  {
    id: 'capture',
    step: '01. Capture',
    title: 'Collect every enquiry in one inbox',
    summary:
      'Leads from WhatsApp, website chat, Facebook Ads, and web forms land in one organized list automatically.',
    trigger: 'New lead arrives',
    condition: 'Match channel or campaign',
    action: 'Assign owner & send instant greeting',
  },
  {
    id: 'qualify',
    step: '02. Qualify',
    title: 'Let AI answer questions & check interest',
    summary:
      'Your AI assistant replies using your services and pricing, and hands complex chats to your team in one click.',
    trigger: 'Customer sends a message',
    condition: 'Asks about price or service',
    action: 'Send accurate reply & update lead stage',
  },
  {
    id: 'convert',
    step: '03. Convert',
    title: 'Book meetings without back-and-forth',
    summary:
      'Customers pick an open time slot in your timezone, receive reminders, and get automatic follow-ups.',
    trigger: 'Customer picks a slot',
    condition: 'Calendar time is open',
    action: 'Confirm booking & create follow-up task',
  },
];

const KEY_BENEFITS = [
  {
    title: 'Reply in seconds, 24/7',
    detail: 'Never keep website or WhatsApp visitors waiting after hours.',
  },
  {
    title: 'Zero missed leads',
    detail: 'Every enquiry saves straight into your isolated CRM workspace.',
  },
  {
    title: 'No double bookings',
    detail: 'Built-in calendar checks protect your working hours.',
  },
  {
    title: 'Simple Indian & global billing',
    detail: 'Pay in INR via Razorpay with GST invoices, or USD via Stripe.',
  },
];

const CORE_ENGINES: {
  icon: typeof Bot;
  kind: EngineDiagramKind;
  anchor: string;
  title: string;
  category: string;
  summary: string;
  details: string[];
  featured: boolean;
}[] = [
  {
    icon: Bot,
    kind: 'support',
    anchor: 'support',
    title: 'AI Customer Support',
    category: '24/7 Chat',
    summary: 'Answer customer questions automatically using your FAQs and hand off to humans anytime.',
    details: [
      'Train with business notes, URLs, and common FAQs',
      'Customize assistant name, tone, and language',
      'Transfer live chats to a team member in one click',
    ],
    featured: true,
  },
  {
    icon: MessageSquare,
    kind: 'whatsapp',
    anchor: 'whatsapp',
    title: 'WhatsApp Automation',
    category: 'Official Meta API',
    summary: 'Send approved templates, reply instantly, and track every WhatsApp chat inside one inbox.',
    details: [
      'Uses the official WhatsApp Business Cloud API',
      'Supports verified webhook replies and templates',
      'Syncs customer details directly to your CRM',
    ],
    featured: true,
  },
  {
    icon: Target,
    kind: 'leads',
    anchor: 'leads',
    title: 'Smart Lead Capture',
    category: 'One Inbox',
    summary: 'Bring leads from web chat, WhatsApp, Meta Lead Ads, and CSV files into one clean list.',
    details: [
      'Filter leads by status, source, or owner',
      'Bulk CSV import and instant export',
    ],
    featured: false,
  },
  {
    icon: Mail,
    kind: 'email',
    anchor: 'email',
    title: 'AI Email Assistant',
    category: 'Resend & SMTP',
    summary: 'Write clear proposals and follow-up emails in seconds and send from your own domain.',
    details: [
      'Generate custom proposals in one click',
      'Track delivery status via Resend or SMTP',
    ],
    featured: false,
  },
  {
    icon: CalendarCheck,
    kind: 'calendar',
    anchor: 'appointments',
    title: 'Appointment Booking',
    category: 'Calendar Sync',
    summary: 'Share a clean booking link that respects your hours and blocks double bookings.',
    details: [
      'Timezone-aware public booking pages',
      'Google Calendar synchronization support',
    ],
    featured: false,
  },
  {
    icon: Repeat,
    kind: 'followup',
    anchor: 'workflows',
    title: 'Automated Follow-ups',
    category: 'Visual Rules',
    summary: 'Remind prospects automatically when they have not replied within your set window.',
    details: [
      'Simple Trigger → Condition → Action rules',
      'Full run history for every rule',
    ],
    featured: false,
  },
  {
    icon: Users,
    kind: 'crm',
    anchor: 'leads',
    title: 'CRM & Sales Pipeline',
    category: 'Kanban Board',
    summary: 'Track deal values, customer notes, and team assignments across simple visual stages.',
    details: [
      '7-stage drag-free Kanban stage movement',
      'Deal revenue tracking in INR or USD',
    ],
    featured: false,
  },
  {
    icon: LineChart,
    kind: 'analytics',
    anchor: 'workflows',
    title: 'Business Analytics',
    category: 'Live Charts',
    summary: 'See lead sources, conversion trends, and AI performance updates from real records.',
    details: [
      'Export reports cleanly to CSV or PDF',
      'AI-generated plain-English weekly insights',
    ],
    featured: false,
  },
];

const INDUSTRIES = [
  {
    id: 'agencies',
    label: 'Marketing Agencies',
    headline: 'Turn ad clicks into booked strategy calls',
    summary: 'Capture Meta and Google Ad leads, reply fast on WhatsApp, and track every client deal.',
    workflows: [
      'Instant WhatsApp greeting after a Lead Ad form',
      'Fast proposal email drafts tailored to client budget',
      'Clean weekly ROI reports ready to share',
    ],
  },
  {
    id: 'realestate',
    label: 'Real Estate',
    headline: 'Qualify property buyers and book site visits 24/7',
    summary: 'Answer floor-plan and budget questions while keeping advisor calendars conflict-free.',
    workflows: [
      'Collect budget, location, and timeline automatically',
      'Assign site visits to available property advisors',
      'Send WhatsApp visit confirmations and reminders',
    ],
  },
  {
    id: 'clinics',
    label: 'Clinics & Healthcare',
    headline: 'Cut front-desk phone calls and simplify bookings',
    summary: 'Help patients book or reschedule visits quickly with built-in clinic hour rules.',
    workflows: [
      'Approved WhatsApp booking confirmations',
      'Instant answers on consultation timings and fees',
      'Automated post-visit follow-up reminders',
    ],
  },
  {
    id: 'coaching',
    label: 'Coaching Institutes',
    headline: 'Guide student enquiries smoothly to enrollment',
    summary: 'Share course details, schedule counseling calls, and manage admissions in one board.',
    workflows: [
      '24/7 answers on batch timings and syllabus',
      'Easy counseling call booking links',
      'Clear stage tracking from enquiry to admission',
    ],
  },
  {
    id: 'smb',
    label: 'Small Businesses',
    headline: 'Run customer ops calmly with a small team',
    summary: 'Keep customer chats, leads, tasks, and appointments together instead of juggling six tools.',
    workflows: [
      'One inbox for website chat, WhatsApp, and email',
      'Automatic reminders so follow-ups never slip',
      'Clear permissions for founders and staff',
    ],
  },
];

const LAUNCH_STEPS: { stepNumber: 1 | 2 | 3; num: string; title: string; desc: string }[] = [
  {
    stepNumber: 1,
    num: 'Step 1',
    title: 'Connect your channels',
    desc: 'Link WhatsApp Cloud, website chat, email, and calendar in minutes.',
  },
  {
    stepNumber: 2,
    num: 'Step 2',
    title: 'Set up your AI & rules',
    desc: 'Add your FAQs, choose a friendly tone, and switch on follow-up rules.',
  },
  {
    stepNumber: 3,
    num: 'Step 3',
    title: 'Let AutomateAI handle busywork',
    desc: 'Watch qualified leads, bookings, and replies flow smoothly into your CRM.',
  },
];

const HOME_FAQS: FaqItem[] = [
  {
    q: 'How does the 5-day free trial work?',
    a: 'Sign up in under a minute to get 5 days of full access to AI chat, CRM leads, WhatsApp automation, and appointment scheduling before selecting a plan.',
  },
  {
    q: 'Do I need technical coding skills to use AutomateAI?',
    a: 'No. Our 5-step onboarding wizard guides you through adding your business info, creating your AI assistant, and building visual automation rules with zero code.',
  },
  {
    q: 'Is my business data kept separate from other companies?',
    a: 'Yes. Every organization has its own isolated database records and role-based team permissions.',
  },
  {
    q: 'How do payments and GST work in India vs other countries?',
    a: 'Indian customers can pay in INR via Razorpay (UPI, cards, netbanking) with 18% GST invoices. International customers pay in USD via Stripe.',
  },
  {
    q: 'Can my human team take over a conversation from the AI?',
    a: 'Yes. Any team member can jump into a chat from the unified inbox and switch the conversation from AI to Human mode with one click.',
  },
];

export function MarketingHome() {
  const [selectedBlueprint, setSelectedBlueprint] = useState<WorkflowStepId>('capture');
  const [selectedIndustry, setSelectedIndustry] = useState(INDUSTRIES[0].id);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [expandedEngine, setExpandedEngine] = useState<string | null>(null);

  const activeBlueprint =
    WORKFLOW_BLUEPRINTS.find((b) => b.id === selectedBlueprint) || WORKFLOW_BLUEPRINTS[0];
  const activeIndustry = INDUSTRIES.find((i) => i.id === selectedIndustry) || INDUSTRIES[0];

  return (
    <div className="min-h-screen bg-luxury-canvas text-slate-900 dark:text-slate-100">
      <MarketingNavbar />

      <main id="main-content">
        {/* 1. Hero Section */}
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
                  Reply to customers, capture leads, and book appointments automatically — all from one simple workspace.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/auth?mode=signup"
                    className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold btn-gradient-primary rounded-xl whitespace-nowrap shrink-0"
                  >
                    Start 5-Day Free Trial
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/features"
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-blue-600/50 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    Explore Features
                  </Link>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                  <span>5-day free trial</span>
                  <span aria-hidden="true">·</span>
                  <span>Official WhatsApp Cloud API</span>
                  <span aria-hidden="true">·</span>
                  <span>INR GST & Stripe ready</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="border-gradient-frame rounded-2xl h-full">
                  <div className="relative h-72 sm:h-96 lg:h-full min-h-[380px] w-full rounded-[15px] overflow-hidden bg-obsidian-gradient">
                    <ResilientImage
                      src={HERO_STUDIO_IMAGE}
                      alt="AutomateAI team reviewing customer support conversations, leads, and appointments"
                      fallbackTitle="Centralized Operations Workspace"
                      loading="eager"
                      fetchPriority="high"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/20 to-transparent" />
                    <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3 text-white">
                      <div>
                        <p className="text-xs font-medium text-sky-300">All-in-One Workspace</p>
                        <p className="mt-1 font-display text-lg font-semibold tracking-tight">
                          AI Support · WhatsApp · Sales Pipeline
                        </p>
                      </div>
                      <span className="font-mono text-xs text-slate-200/90">
                        Multi-Tenant Isolated
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Key Benefits Strip */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {KEY_BENEFITS.map((item) => (
                <div key={item.title} className="surface-luxury rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-sky-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{item.title}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Visual Interactive Workflow Blueprint */}
        <section aria-labelledby="workflow-heading" className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                Visual Automation Blueprint
              </p>
              <h2
                id="workflow-heading"
                className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance"
              >
                See how AutomateAI turns chats into booked business
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Workflow steps"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl self-start shadow-xs"
            >
              {WORKFLOW_BLUEPRINTS.map((bp) => {
                const isActive = selectedBlueprint === bp.id;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedBlueprint(bp.id)}
                    className={`px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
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
            <div className="lg:col-span-7 border-gradient-frame rounded-2xl">
              <div className="surface-luxury rounded-[15px] p-6 sm:p-8 h-full flex flex-col justify-between gap-6">
                <div>
                  <span className="font-mono text-xs font-semibold text-blue-700 dark:text-sky-300">
                    {activeBlueprint.step}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white text-balance">
                    {activeBlueprint.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeBlueprint.summary}
                  </p>

                  {/* Custom Interactive SVG Workflow Diagram */}
                  <div className="mt-5">
                    <WorkflowDiagramSvg activeStep={selectedBlueprint} />
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-200/80 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Trigger</p>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{activeBlueprint.trigger}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Condition</p>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{activeBlueprint.condition}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Action</p>
                      <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">{activeBlueprint.action}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    5-step setup wizard · No coding needed
                  </span>
                  <Link
                    to="/auth?mode=signup"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap"
                  >
                    Create your workspace <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border-gradient-frame rounded-2xl h-full">
                <div className="relative h-full min-h-[300px] rounded-[15px] overflow-hidden bg-slate-900">
                  <ResilientImage
                    src={WORKFLOW_PRISM_IMAGE}
                    alt="Connected visual workflow blocks routing customer enquiries smoothly"
                    fallbackTitle="Visual Workflow Engine"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-6 right-6 text-white">
                    <p className="font-mono text-xs text-sky-300">Visual Rule Builder</p>
                    <p className="font-display text-base font-bold mt-0.5">
                      Trigger → Condition → Action
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Simple 3-Step Launch Timeline Band */}
        <section aria-labelledby="steps-heading" className="bg-obsidian-gradient text-white py-20 border-y border-slate-800">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-sky-300">How It Works</p>
                <h2 id="steps-heading" className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                  Go live in three simple steps
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Everything your team needs in one clean place — no messy tools to stitch together.
                </p>
              </div>
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold bg-white text-slate-950 hover:bg-slate-100 rounded-xl whitespace-nowrap self-start shadow-md"
              >
                Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {LAUNCH_STEPS.map((step) => (
                <div key={step.num} className="pt-6 border-t border-white/15">
                  <StepProcessVisual stepNumber={step.stepNumber} />
                  <span className="font-mono text-xs font-semibold text-sky-300">{step.num}</span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Main Features Bento Grid with Inline SVGs & Expandable Details */}
        <section aria-labelledby="features-heading" className="max-w-7xl mx-auto px-6 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Core Features</p>
              <h2
                id="features-heading"
                className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance"
              >
                Eight smart tools working together
              </h2>
            </div>
            <Link
              to="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
            >
              See all platform features <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {CORE_ENGINES.map((engine) => {
              const Icon = engine.icon;
              const isExpanded = expandedEngine === engine.title;
              return (
                <article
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

                    <div className="mt-4">
                      <EngineMiniIllustration kind={engine.kind} />
                    </div>

                    <h3 className={`mt-4 font-display font-bold text-slate-950 dark:text-white ${engine.featured ? 'text-xl' : 'text-base'}`}>
                      {engine.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {engine.summary}
                    </p>

                    {isExpanded && (
                      <ul className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                        {engine.details.map((d) => (
                          <li key={d} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedEngine(isExpanded ? null : engine.title)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                    >
                      <span>{isExpanded ? 'Hide details' : 'What it includes'}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    <Link
                      to={`/features#${engine.anchor}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline"
                    >
                      Learn more <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 6. Industry Solutions Selector */}
        <section aria-labelledby="solutions-heading" className="max-w-7xl mx-auto px-6 pb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Industry Solutions</p>
              <h2
                id="solutions-heading"
                className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
              >
                Ready-made workflows for your business type
              </h2>
            </div>
            <Link
              to="/solutions"
              className="text-xs font-semibold text-blue-700 dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
            >
              Explore all solutions →
            </Link>
          </div>

          <div role="tablist" aria-label="Industry solutions" className="flex flex-wrap gap-2 mb-6">
            {INDUSTRIES.map((ind) => {
              const active = selectedIndustry === ind.id;
              return (
                <button
                  key={ind.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedIndustry(ind.id)}
                  className={`px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-xl border transition-all whitespace-nowrap ${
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
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">
                  {activeIndustry.label}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white text-balance">
                  {activeIndustry.headline}
                </h3>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeIndustry.summary}
                </p>
                <div className="mt-5 rounded-xl overflow-hidden aspect-[16/10] border border-slate-200/80 dark:border-slate-800">
                  <ResilientImage
                    src={INDUSTRY_TEAM_IMAGE}
                    alt={`${activeIndustry.label} team reviewing automated bookings and customer replies`}
                    fallbackTitle={activeIndustry.label}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {activeIndustry.workflows.map((wf) => (
                    <div key={wf} className="py-3.5 flex items-start gap-3">
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700 dark:text-slate-200">{wf}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-slate-600 dark:text-slate-400">Included in onboarding</span>
                  <Link
                    to="/auth?mode=signup"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold btn-gradient-primary rounded-xl whitespace-nowrap"
                  >
                    Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Pricing Preview */}
        <section
          aria-labelledby="pricing-heading"
          className="border-y border-slate-200/85 dark:border-slate-800 bg-[#F3F2EE]/80 dark:bg-[#050914] py-20"
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2
                  id="pricing-heading"
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
                >
                  Simple pricing with a 5-day free trial
                </h2>
                <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <span>18% GST applies in India. International cards pay in USD with no local GST.</span>
                  <InfoTooltip
                    label="About GST and currency billing"
                    tip="Indian businesses get automated GST tax invoices via Razorpay (UPI, cards, netbanking). Non-Indian accounts are billed cleanly via Stripe."
                  />
                </div>
              </div>
              <div className="inline-flex items-center p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl self-start shadow-xs">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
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
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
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
                      className={`mt-6 w-full py-2.5 min-h-[42px] flex items-center justify-center text-xs font-semibold rounded-xl transition-all ${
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
                Compare all limits & billing FAQs <GitBranch className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 8. Frequently Asked Questions Accordion */}
        <section aria-labelledby="home-faq-heading" className="max-w-4xl mx-auto px-6 py-20">
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-xs font-semibold text-blue-700 dark:text-sky-300">Common Questions</p>
            <h2
              id="home-faq-heading"
              className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
            >
              Frequently asked questions
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Quick answers about setup, billing, WhatsApp compliance, and data privacy.
            </p>
          </div>
          <FaqAccordion items={HOME_FAQS} idPrefix="home-faq" />
        </section>

        {/* 9. Clear Final Call-to-Action Banner */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="rounded-3xl bg-obsidian-gradient text-white px-6 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-slate-800">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-sky-300">Start Today</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Ready to save hours every week?
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
                Launch your isolated workspace in minutes and automate customer chats, leads, and appointments with a 5-day free trial.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-white text-slate-950 hover:bg-slate-100 rounded-xl shadow-md whitespace-nowrap"
              >
                Start 5-Day Free Trial <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-xl whitespace-nowrap"
              >
                Contact Sales
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
