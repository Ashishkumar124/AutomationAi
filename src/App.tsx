import { Suspense, lazy } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ToastContainer';
import { SeoHead } from './components/SeoHead';
import { AppProvider, useApp } from './contexts/AppContext';
import { MarketingHome } from './pages/MarketingHome';

const DashboardLayout = lazy(() =>
  import('./components/DashboardLayout').then((m) => ({ default: m.DashboardLayout }))
);
const FeaturesPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.FeaturesPage }))
);
const SolutionsPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.SolutionsPage }))
);
const PricingPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.PricingPage }))
);
const PublicIntegrationsPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.PublicIntegrationsPage }))
);
const HelpCenterPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.HelpCenterPage }))
);
const ContactPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.ContactPage }))
);
const StaticEditorialPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.StaticEditorialPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/MarketingPages').then((m) => ({ default: m.NotFoundPage }))
);
const AuthPage = lazy(() =>
  import('./pages/AuthPage').then((m) => ({ default: m.AuthPage }))
);
const OnboardingWizard = lazy(() =>
  import('./pages/OnboardingWizard').then((m) => ({ default: m.OnboardingWizard }))
);
const PublicBookingPage = lazy(() =>
  import('./pages/PublicBookingPage').then((m) => ({ default: m.PublicBookingPage }))
);

const OverviewPage = lazy(() =>
  import('./pages/dashboard/OverviewPage').then((m) => ({ default: m.OverviewPage }))
);
const LeadsPage = lazy(() =>
  import('./pages/dashboard/LeadsPage').then((m) => ({ default: m.LeadsPage }))
);
const ContactsPage = lazy(() =>
  import('./pages/dashboard/CrmDealsContactsPage').then((m) => ({ default: m.ContactsPage }))
);
const CrmPipelinePage = lazy(() =>
  import('./pages/dashboard/CrmDealsContactsPage').then((m) => ({ default: m.CrmPipelinePage }))
);
const TasksPage = lazy(() =>
  import('./pages/dashboard/CrmDealsContactsPage').then((m) => ({ default: m.TasksPage }))
);
const AppointmentsPage = lazy(() =>
  import('./pages/dashboard/AppointmentsPage').then((m) => ({ default: m.AppointmentsPage }))
);
const AssistantsPage = lazy(() =>
  import('./pages/dashboard/ConversationsAssistantsPage').then((m) => ({ default: m.AssistantsPage }))
);
const ConversationsPage = lazy(() =>
  import('./pages/dashboard/ConversationsAssistantsPage').then((m) => ({ default: m.ConversationsPage }))
);
const WhatsAppPage = lazy(() =>
  import('./pages/dashboard/WhatsAppEmailPage').then((m) => ({ default: m.WhatsAppPage }))
);
const EmailAssistantPage = lazy(() =>
  import('./pages/dashboard/WhatsAppEmailPage').then((m) => ({ default: m.EmailAssistantPage }))
);
const WorkflowsPage = lazy(() =>
  import('./pages/dashboard/WorkflowsCampaignsPage').then((m) => ({ default: m.WorkflowsPage }))
);
const CampaignsPage = lazy(() =>
  import('./pages/dashboard/WorkflowsCampaignsPage').then((m) => ({ default: m.CampaignsPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/dashboard/ReportsInsightsPage').then((m) => ({ default: m.ReportsPage }))
);
const InsightsPage = lazy(() =>
  import('./pages/dashboard/ReportsInsightsPage').then((m) => ({ default: m.InsightsPage }))
);
const IntegrationsPage = lazy(() =>
  import('./pages/dashboard/SettingsBillingAdminPage').then((m) => ({ default: m.IntegrationsPage }))
);
const TeamPage = lazy(() =>
  import('./pages/dashboard/SettingsBillingAdminPage').then((m) => ({ default: m.TeamPage }))
);
const BillingPage = lazy(() =>
  import('./pages/dashboard/SettingsBillingAdminPage').then((m) => ({ default: m.BillingPage }))
);
const BusinessSettingsPage = lazy(() =>
  import('./pages/dashboard/SettingsBillingAdminPage').then((m) => ({ default: m.BusinessSettingsPage }))
);
const SupportPage = lazy(() =>
  import('./pages/dashboard/SettingsBillingAdminPage').then((m) => ({ default: m.SupportPage }))
);
const SuperAdminPage = lazy(() =>
  import('./pages/dashboard/SettingsBillingAdminPage').then((m) => ({ default: m.SuperAdminPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

function RouteFallback() {
  return (
    <div className="min-h-screen bg-luxury-canvas flex items-center justify-center">
      <p className="text-sm text-slate-500">Loading view...</p>
    </div>
  );
}

function HomeOrAutostart() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (params.get('autostart') === '1') {
    return <Navigate to="/app" replace />;
  }
  return <MarketingHome />;
}

function ProtectedWorkspace() {
  const { authReady, user, organization } = useApp();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-luxury-canvas flex items-center justify-center">
        <p className="text-sm text-slate-500">Loading workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!user.emailVerified) {
    return <Navigate to="/auth?verify=1" replace />;
  }

  if (!organization) {
    return <Navigate to="/onboarding" replace />;
  }

  return <DashboardLayout />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppProvider>
          <BrowserRouter>
            <SeoHead />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Public Marketing & Legal Routes */}
                <Route path="/" element={<HomeOrAutostart />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/solutions" element={<SolutionsPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/integrations" element={<PublicIntegrationsPage />} />
                <Route path="/help" element={<HelpCenterPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route
                  path="/blog"
                  element={
                    <StaticEditorialPage
                      title="AutomateAI Journal"
                      subtitle="Short, practical guides on WhatsApp automation, appointment scheduling, and sales pipelines."
                      sections={[
                        {
                          heading: '1. Simple WhatsApp Qualification Flows',
                          summary: 'Reply fast and route pricing questions cleanly without overwhelming prospective buyers.',
                          points: [
                            'Keep your first automated greeting under 20 words',
                            'Offer clear next choices such as Pricing or Book Call',
                            'Hand off active price negotiations to your human team',
                          ],
                        },
                        {
                          heading: '2. Preventing Double Bookings',
                          summary: 'Replace manual spreadsheet checks with automated calendar conflict guards.',
                          points: [
                            'Lock booking hours to your team timezone',
                            'Block overlapping slots before confirming with the client',
                            'Send automated reminders to cut no-shows',
                          ],
                        },
                        {
                          heading: '3. Tracking Real Automation ROI',
                          summary: 'Measure lead growth, conversion rates, and pending follow-ups directly from live CRM data.',
                          points: [
                            'Watch conversion rates by channel (WhatsApp, Web Chat, Ads)',
                            'Use weekly AI insights to catch overdue follow-ups',
                            'Export clean reports to CSV or PDF anytime',
                          ],
                        },
                      ]}
                    />
                  }
                />
                <Route
                  path="/about"
                  element={
                    <StaticEditorialPage
                      title="About AutomateAI"
                      subtitle="Helping service teams in India and worldwide turn busy manual operations into one calm workspace."
                      sections={[
                        {
                          heading: 'Our Purpose',
                          summary: 'Small and mid-sized teams waste hours copying leads between WhatsApp, spreadsheets, email, and calendars. AutomateAI puts all of them into one simple hub.',
                          points: [
                            'Designed for digital agencies, real estate teams, clinics, institutes, and SMBs',
                            'Clean human-friendly workflows with no coding required',
                            'Isolated database storage per business organization',
                          ],
                        },
                        {
                          heading: 'Built for India & Global Teams',
                          summary: 'Transparent billing that respects both local Indian compliance and global businesses.',
                          points: [
                            'Pay in INR via Razorpay with 18% GST tax invoices',
                            'Pay in USD via Stripe for international teams',
                            'Real server-side credentials for WhatsApp Cloud, Gemini AI, and Resend',
                          ],
                        },
                      ]}
                    />
                  }
                />
                <Route
                  path="/privacy"
                  element={
                    <StaticEditorialPage
                      title="Privacy Policy"
                      subtitle="How AutomateAI protects your organization records, conversations, and credentials."
                      sections={[
                        {
                          heading: 'Strict Tenant Data Isolation',
                          summary: 'Each business organization in AutomateAI keeps its own isolated data namespace.',
                          points: [
                            'Leads, chats, deals, and appointments are never shared across organizations',
                            'Role-based permissions limit access by Founder, Manager, or Agent role',
                          ],
                        },
                        {
                          heading: 'Server-Side API Security',
                          summary: 'Integration secrets remain securely on our backend servers.',
                          points: [
                            'API keys for Gemini AI, WhatsApp Cloud, Resend, Razorpay, and Stripe never ship to browser code',
                            'All outbound dispatches enforce verified user authentication',
                          ],
                        },
                      ]}
                    />
                  }
                />
                <Route
                  path="/terms"
                  element={
                    <StaticEditorialPage
                      title="Terms & Conditions"
                      subtitle="Clear rules covering your 5-day free trial, plan limits, and messaging compliance."
                      sections={[
                        {
                          heading: 'Trials & Billing Cycles',
                          summary: 'Start risk-free before selecting your ongoing plan.',
                          points: [
                            'New workspaces receive a 5-day free trial with core features unlocked',
                            'Monthly and annual subscriptions renew automatically unless cancelled',
                            'Indian subscriptions include 18% GST on tax invoices',
                          ],
                        },
                        {
                          heading: 'Responsible Automation & Opt-In',
                          summary: 'Customers connecting WhatsApp Cloud API or Email must follow anti-spam laws and Meta opt-in rules.',
                          points: [
                            'Only message recipients who opted in to receive business updates',
                            'Use approved WhatsApp templates for outbound notifications',
                          ],
                        },
                      ]}
                    />
                  }
                />
                <Route
                  path="/refund"
                  element={
                    <StaticEditorialPage
                      title="Refund Policy"
                      subtitle="Straightforward trial cancellation and annual refund eligibility."
                      sections={[
                        {
                          heading: 'Free Trial Cancellations',
                          summary: 'Cancel anytime before day 5 ends with zero subscription charges.',
                        },
                        {
                          heading: 'Annual Plan Guarantee',
                          summary: 'Annual plans cancelled within 7 days of initial activation due to verified service issues are eligible for a full refund via Razorpay or Stripe.',
                        },
                      ]}
                    />
                  }
                />
                <Route
                  path="/cookies"
                  element={
                    <StaticEditorialPage
                      title="Cookie Policy"
                      subtitle="Minimal essential storage with zero third-party advertising trackers."
                      sections={[
                        {
                          heading: 'Essential Workspace Storage Only',
                          summary: 'We only use browser storage needed to run your session smoothly.',
                          points: [
                            'Keeps your sign-in session verified securely',
                            'Remembers your chosen light or dark display mode',
                            'No third-party ad tracking scripts inside the product',
                          ],
                        },
                      ]}
                    />
                  }
                />

                {/* Auth, Onboarding & Public Booking */}
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/onboarding" element={<OnboardingWizard />} />
                <Route path="/book/:orgId" element={<PublicBookingPage />} />

                {/* Business Dashboard Routes */}
                <Route path="/app" element={<ProtectedWorkspace />}>
                  <Route index element={<OverviewPage />} />
                  <Route path="leads" element={<LeadsPage />} />
                  <Route path="contacts" element={<ContactsPage />} />
                  <Route path="conversations" element={<ConversationsPage />} />
                  <Route path="crm" element={<CrmPipelinePage />} />
                  <Route path="assistants" element={<AssistantsPage />} />
                  <Route path="whatsapp" element={<WhatsAppPage />} />
                  <Route path="email" element={<EmailAssistantPage />} />
                  <Route path="workflows" element={<WorkflowsPage />} />
                  <Route path="campaigns" element={<CampaignsPage />} />
                  <Route path="appointments" element={<AppointmentsPage />} />
                  <Route path="tasks" element={<TasksPage />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route path="insights" element={<InsightsPage />} />
                  <Route path="integrations" element={<IntegrationsPage />} />
                  <Route path="team" element={<TeamPage />} />
                  <Route path="billing" element={<BillingPage />} />
                  <Route path="settings" element={<BusinessSettingsPage />} />
                  <Route path="support" element={<SupportPage />} />
                </Route>

                {/* Super Admin Console */}
                <Route path="/admin" element={<ProtectedWorkspace />}>
                  <Route index element={<SuperAdminPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
            <ToastContainer />
          </BrowserRouter>
        </AppProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
