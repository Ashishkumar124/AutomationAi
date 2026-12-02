import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ToastContainer';
import { DashboardLayout } from './components/DashboardLayout';
import { AppProvider, useApp } from './contexts/AppContext';
import { MarketingHome } from './pages/MarketingHome';
import {
  ContactPage,
  FeaturesPage,
  HelpCenterPage,
  PricingPage,
  PublicIntegrationsPage,
  SolutionsPage,
  StaticEditorialPage,
} from './pages/MarketingPages';
import { AuthPage } from './pages/AuthPage';
import { OnboardingWizard } from './pages/OnboardingWizard';
import { PublicBookingPage } from './pages/PublicBookingPage';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { LeadsPage } from './pages/dashboard/LeadsPage';
import { ContactsPage, CrmPipelinePage, TasksPage } from './pages/dashboard/CrmDealsContactsPage';
import { AppointmentsPage } from './pages/dashboard/AppointmentsPage';
import { AssistantsPage, ConversationsPage } from './pages/dashboard/ConversationsAssistantsPage';
import { EmailAssistantPage, WhatsAppPage } from './pages/dashboard/WhatsAppEmailPage';
import { CampaignsPage, WorkflowsPage } from './pages/dashboard/WorkflowsCampaignsPage';
import { InsightsPage, ReportsPage } from './pages/dashboard/ReportsInsightsPage';
import {
  BillingPage,
  BusinessSettingsPage,
  IntegrationsPage,
  SuperAdminPage,
  SupportPage,
  TeamPage,
} from './pages/dashboard/SettingsBillingAdminPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function HomeOrAutostart() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (params.get('autostart') === '1') {
    return <Navigate to="/app" replace />;
  }
  return <MarketingHome />;
}

function ProtectedWorkspace() {
  const { authReady, user, isDemoMode, organization } = useApp();

  if (!authReady && !isDemoMode) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <p className="text-sm text-slate-500">Loading workspace...</p>
      </div>
    );
  }

  if (!user && !isDemoMode) {
    return <Navigate to="/auth" replace />;
  }

  if (user && !isDemoMode && !organization) {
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
                    subtitle="Guides on WhatsApp Cloud API compliance, multi-tenant CRM operations, and practical AI workflows."
                    paragraphs={[
                      '1. Designing Reliable WhatsApp Qualification Flows: Keep initial greetings under 20 words, offer clear next-step choices, and transition seamlessly to human specialists when pricing negotiations begin.',
                      '2. Preventing Double Bookings Across Distributed Teams: Enforce server-verified slot locks aligned to the organization timezone rather than relying on manual spreadsheet checks.',
                      '3. Measuring Real Automation ROI: Track conversion velocity, follow-up SLA adherence, and pipeline deal progression alongside AI usage quotas.',
                    ]}
                  />
                }
              />
              <Route
                path="/about"
                element={
                  <StaticEditorialPage
                    title="About AutomateAI"
                    subtitle="Built for ambitious service businesses, agencies, clinics, and teams across India and worldwide."
                    paragraphs={[
                      'AutomateAI unifies customer support chat, official WhatsApp Cloud API automation, CRM lead management, AI email drafting, and appointment scheduling inside one calm multi-tenant platform.',
                      'We partner with teams who want predictable monthly plans, GST-ready Indian billing alongside Stripe global support, and transparent server-verified integrations.',
                    ]}
                  />
                }
              />
              <Route
                path="/privacy"
                element={
                  <StaticEditorialPage
                    title="Privacy Policy"
                    subtitle="Strict multi-tenant isolation and encrypted credential handling."
                    paragraphs={[
                      'Each organization in AutomateAI is isolated at the database rules and API layer. Leads, conversations, appointments, and billing data belonging to one organization are never exposed to other tenants.',
                      'API credentials for third-party providers (Gemini AI, WhatsApp Cloud API, Resend, Razorpay, and Stripe) remain strictly on our server environment and are never shipped to browser code.',
                    ]}
                  />
                }
              />
              <Route
                path="/terms"
                element={
                  <StaticEditorialPage
                    title="Terms of Service"
                    subtitle="Subscription terms, 5-day free trial rules, and acceptable automation policy."
                    paragraphs={[
                      'New organizations receive a 5-day free trial with access to core AI, CRM, and workflow features. Paid plans bill monthly or annually in INR (plus 18% GST for Indian entities) or USD equivalents.',
                      'Customers using WhatsApp Business Cloud API must comply with Meta opt-in and template approval guidelines at all times.',
                    ]}
                  />
                }
              />
              <Route
                path="/refund"
                element={
                  <StaticEditorialPage
                    title="Refund Policy"
                    subtitle="Fair cancellation and billing adjustments."
                    paragraphs={[
                      'You may cancel your subscription at any time prior to the end of your 5-day free trial with zero charges.',
                      'Annual subscriptions cancelled within 7 days of initial activation due to verified service issues are eligible for a full refund through Razorpay or Stripe.',
                    ]}
                  />
                }
              />
              <Route
                path="/cookies"
                element={
                  <StaticEditorialPage
                    title="Cookie Policy"
                    subtitle="Essential session and preference cookies only."
                    paragraphs={[
                      'AutomateAI uses strictly necessary browser storage for authentication session tokens, workspace theme preferences (light/dark mode), and interactive demo state.',
                      'We do not run third-party advertising trackers inside your business dashboard.',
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

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </AppProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
