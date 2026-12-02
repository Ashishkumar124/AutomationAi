import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  Target,
  Users,
} from 'lucide-react';
import { MarketingFooter, MarketingNavbar } from '../components/MarketingLayout';
import { useApp } from '../contexts/AppContext';
import { PLAN_LIST } from '../lib/plans';

const FEATURES = [
  {
    icon: Bot,
    title: 'AI Customer Support',
    description: 'Resolve website and chat questions 24/7 using your business knowledge base with seamless human handoff.',
  },
  {
    icon: MessageSquare,
    title: 'WhatsApp Automation',
    description: 'Automate inbound replies, template notifications, and lead qualification over the official Cloud API.',
  },
  {
    icon: Target,
    title: 'Smart Lead Generation',
    description: 'Capture enquiries from web chat, WhatsApp, Facebook Lead Ads, and forms straight into your pipeline.',
  },
  {
    icon: Mail,
    title: 'AI Email Assistant',
    description: 'Draft tailored proposals, follow-ups, and booking confirmations in seconds with verified sender delivery.',
  },
  {
    icon: CalendarCheck,
    title: 'Appointment Booking',
    description: 'Share public booking links synced to your business hours and timezone with automatic conflict prevention.',
  },
  {
    icon: Repeat,
    title: 'Automated Follow-ups',
    description: 'Trigger timed reminders via WhatsApp or email when a prospect has not replied within your SLA window.',
  },
  {
    icon: Users,
    title: 'CRM & Sales Pipeline',
    description: 'Track contacts, Kanban lead stages, deal values, team assignments, and full communication history.',
  },
  {
    icon: LineChart,
    title: 'AI Business Analytics',
    description: 'Monitor conversion rates, channel performance, and executive AI insights grounded in live database metrics.',
  },
];

const INDUSTRIES = [
  {
    id: 'agencies',
    label: 'Digital Marketing Agencies',
    headline: 'Convert ad clicks into booked strategy calls automatically',
    summary: 'Route Facebook and Google Ads leads directly into WhatsApp qualification flows and assign warm prospects to account managers.',
    workflows: [
      'Instant WhatsApp greeting within 10 seconds of Meta Lead Ad submission',
      'Automated proposal email draft generated from client budget notes',
      'Weekly client acquisition summary exported to CSV or PDF',
    ],
  },
  {
    id: 'realestate',
    label: 'Real Estate Businesses',
    headline: 'Qualify property buyers and schedule site visits around the clock',
    summary: 'Answer floor-plan, possession date, and pricing queries via AI chat while preventing double-booked site visits.',
    workflows: [
      'Capture budget, locality preference, and timeline in chat',
      'Assign site-visit appointments to regional sales advisors',
      'Send automated WhatsApp reminders 2 hours before visit slot',
    ],
  },
  {
    id: 'clinics',
    label: 'Clinics & Healthcare',
    headline: 'Reduce front-desk phone volume and eliminate no-shows',
    summary: 'Let patients book, confirm, or reschedule consultations in their preferred language with clinic-hour safeguards.',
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
    summary: 'Automate brochure sharing, scholarship counseling bookings, and fee follow-ups across peak admission seasons.',
    workflows: [
      '24/7 AI counselor answering batch timings and syllabus questions',
      'Automated counselor call scheduling with timezone support',
      'Kanban admission tracker from Enquiry to Enrolled',
    ],
  },
  {
    id: 'smb',
    label: 'Small & Medium Businesses',
    headline: 'Run enterprise-grade operations with a lean core team',
    summary: 'Unify customer inbox, CRM deals, invoicing, and team tasks in one calm workspace without juggling six tools.',
    workflows: [
      'Centralized inbox for Website, WhatsApp, and Email threads',
      'No-code visual workflow builder for repetitive follow-ups',
      'Role-based permissions for founders, managers, and agents',
    ],
  },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Founder, Kiran Growth Studio (Mumbai)',
    quote: 'Before AutomateAI, our team spent 3 hours daily manually replying to Meta Lead Ads. Now WhatsApp qualification and calendar booking happen in under 15 seconds.',
    avatar: '/src/assets/images/avatar_priya_sharma_1796195347371.jpg',
  },
  {
    name: 'Dr. Arjun Mehta',
    role: 'Medical Director, Aura Dental (Bengaluru)',
    quote: 'Automated WhatsApp consultation reminders cut our weekly patient no-shows from 22% down to 6% within the first month.',
    avatar: '/src/assets/images/avatar_arjun_mehta_1796195347834.jpg',
  },
  {
    name: 'Elena Rostova',
    role: 'Operations Partner, NorthStar Advisory (London)',
    quote: 'Having AI support, CRM deals, and workflow logs in a single multi-tenant platform replaced three separate SaaS subscriptions for our consulting desk.',
    avatar: '/src/assets/images/avatar_elena_rostova_1796195346767.jpg',
  },
];

export function MarketingHome() {
  const navigate = useNavigate();
  const { enterDemoMode } = useApp();
  const [selectedIndustry, setSelectedIndustry] = useState(INDUSTRIES[0].id);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const activeIndustry = INDUSTRIES.find((i) => i.id === selectedIndustry) || INDUSTRIES[0];

  const handleExploreDemo = () => {
    enterDemoMode();
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <MarketingNavbar />

      <main>
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-6 pt-16 pb-20">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-3">
              AI Business Automation · Built for Indian & Global Teams
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.1]">
              Run Your Entire Business on Autopilot.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Automate customer conversations, capture leads, manage appointments, and grow your business with one intelligent AI-powered platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                Start 5-Day Free Trial
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleExploreDemo}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                Explore Live Demo
              </button>
            </div>
          </div>

          {/* Live Product Workspace Preview */}
          <div className="mt-14 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-slate-700 dark:text-slate-300">AutomateAI Workspace Preview</span>
              <span>Kiran Growth Studio · Asia/Kolkata</span>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">Total Leads</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums">248</p>
                  <p className="mt-1 text-xs text-emerald-600">+18% vs prior 30d</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">AI Conversations</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums">1,420</p>
                  <p className="mt-1 text-xs text-slate-500">WhatsApp & Web</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">Appointments</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums">64</p>
                  <p className="mt-1 text-xs text-indigo-600 dark:text-indigo-400">Zero conflicts</p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">Pipeline Revenue</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums">₹4,85,000</p>
                  <p className="mt-1 text-xs text-slate-500">Active deals</p>
                </div>
                <div className="col-span-2 lg:col-span-1 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">Automation Activity</p>
                  <p className="mt-1 font-display text-2xl font-bold tabular-nums">942</p>
                  <p className="mt-1 text-xs text-emerald-600">Workflow steps run</p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold">Recent Automation Activity</h2>
                    <button
                      type="button"
                      onClick={handleExploreDemo}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Open interactive dashboard
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <span>Instant WhatsApp Lead Qualifier executed for Malhotra Dental</span>
                      <span className="text-xs text-slate-500 shrink-0 tabular-nums">09:15 IST</span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <span>AI Assistant Aria booked 30-min consultation for Urban Estates</span>
                      <span className="text-xs text-slate-500 shrink-0 tabular-nums">08:42 IST</span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <span>Follow-up proposal email drafted & logged for Kulkarni Aesthetics</span>
                      <span className="text-xs text-slate-500 shrink-0 tabular-nums">Yesterday</span>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col justify-between bg-slate-50/70 dark:bg-slate-950/60">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      <GitBranch className="w-4 h-4" />
                      <span>Active Workflow</span>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold">WhatsApp Enquiry to CRM</h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Trigger: New WhatsApp message → Condition: Pricing intent → Action: Reply + Create Lead + Assign Sales Rep.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExploreDemo}
                    className="mt-4 w-full py-2 text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Inspect Workflow Builder
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust & Testimonials */}
        <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-center text-balance">
              Everything your business needs, in one intelligent workspace.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 text-center max-w-2xl mx-auto">
              Verified outcomes from agencies, healthcare clinics, and advisory firms running daily operations on AutomateAI.
            </p>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                >
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    "{t.quote}"
                  </p>
                  <div className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0">
                      <img
                        src={t.avatar}
                        alt={`${t.name}, ${t.role}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{t.name}</p>
                      <p className="text-xs text-slate-500 truncate">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8 Core Features */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Eight automation engines working together
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Replace fragmented point tools with unified customer conversations, CRM deals, scheduling, and analytics.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">{f.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.description}</p>
                  </div>
                  <Link
                    to="/features"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Learn more <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-16">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-center">
              Launch in under 15 minutes
            </h2>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <p className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">01. Connect</p>
                <h3 className="mt-2 text-lg font-semibold">Connect your business tools</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Link WhatsApp Business Cloud API, Google Calendar, Resend/SMTP, and your website chat widget in one screen.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <p className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">02. Configure</p>
                <h3 className="mt-2 text-lg font-semibold">Configure AI assistants & rules</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Upload service FAQs, define tone and language, and build trigger-condition-action workflows visually.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <p className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">03. Automate</p>
                <h3 className="mt-2 text-lg font-semibold">Let AI manage repetitive work</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Capture qualified leads, book conflict-free appointments, and monitor conversion performance in real time.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Industry Solutions */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Tailored workflows for your industry
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind.id}
                type="button"
                onClick={() => setSelectedIndustry(ind.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  selectedIndustry === ind.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {ind.label}
              </button>
            ))}
          </div>

          <div className="mt-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{activeIndustry.label}</p>
              <h3 className="mt-2 font-display text-2xl font-bold">{activeIndustry.headline}</h3>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeIndustry.summary}
              </p>
              <div className="mt-6">
                <Link
                  to="/auth?mode=signup"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Start 5-Day Free Trial <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div className="space-y-3">
              {activeIndustry.workflows.map((wf) => (
                <div
                  key={wf}
                  className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{wf}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Transparent pricing with a 5-day free trial
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  All Indian subscriptions are subject to 18% GST. International cards billed via Stripe without local GST.
                </p>
              </div>
              <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    billingCycle === 'monthly'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    billingCycle === 'annual'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Annual (Save 20%)
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {PLAN_LIST.map((plan) => {
                const price = billingCycle === 'annual' ? plan.annualMonthlyPriceInr : plan.monthlyPriceInr;
                return (
                  <div
                    key={plan.id}
                    className={`rounded-xl p-6 flex flex-col justify-between border ${
                      plan.highlighted
                        ? 'bg-white dark:bg-slate-900 border-indigo-600 shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold">{plan.name}</h3>
                        {plan.highlighted && (
                          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            Most Popular
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{plan.audience}</p>
                      <div className="mt-5 flex items-baseline gap-1">
                        <span className="font-display text-3xl font-bold tabular-nums">
                          ₹{price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-500">/month</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        ~${plan.usdEquivalentMonthly}/mo · 5-day free trial
                      </p>
                      <ul className="mt-5 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to={`/auth?mode=signup&plan=${plan.id}`}
                      className={`mt-6 w-full py-2.5 text-center text-xs font-semibold rounded-lg transition-colors ${
                        plan.highlighted
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                      }`}
                    >
                      Start 5-Day Trial
                    </Link>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <Link to="/pricing" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                View full feature comparison table & FAQs →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
