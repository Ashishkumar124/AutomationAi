import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  OperationType,
  SUPER_ADMIN_EMAIL,
} from '../lib/firebase';
import { hasAppointmentConflict } from '../lib/analytics';
import { checkPlanLimit } from '../lib/plans';
import type {
  ActivityLog,
  AIAssistant,
  Appointment,
  AppointmentStatus,
  Contact,
  Conversation,
  Deal,
  DealStage,
  EmailLog,
  IntegrationConfig,
  IntegrationProvider,
  InvoiceRecord,
  Lead,
  LeadStatus,
  Organization,
  OrgMember,
  OrgRole,
  PlanId,
  PlatformAnnouncement,
  SupportTicket,
  TaskItem,
  UsageMetrics,
  WhatsAppTemplate,
  Workflow,
  WorkflowExecution,
} from '../types/saas';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'error' | 'info';
}

const INTEGRATION_PROVIDERS: IntegrationProvider[] = [
  'whatsapp',
  'openai',
  'google_calendar',
  'smtp',
  'resend',
  'razorpay',
  'stripe',
  'facebook_leads',
  'google_sheets',
  'webhooks',
];

function createInitialIntegrations(): IntegrationConfig[] {
  const now = new Date().toISOString();
  return INTEGRATION_PROVIDERS.map((provider) => ({
    id: `int-${provider}`,
    orgId: '',
    orgOwnerId: '',
    memberUids: [],
    provider,
    connected: false,
    configSummary: 'Checking server configuration...',
    lastTestedAt: now,
    createdAt: now,
    updatedAt: now,
  }));
}

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isSuperAdmin: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  reloadUser: () => Promise<boolean>;
  logout: () => Promise<void>;
  getAuthHeaders: () => Promise<Record<string, string>>;

  organization: Organization | null;
  allOrganizations: Organization[];
  createOrganizationFromOnboarding: (payload: {
    businessName: string;
    industry: string;
    website: string;
    email: string;
    phone: string;
    country: string;
    timezone: string;
    goals: string[];
    assistantName: string;
    assistantPersonality: string;
    assistantTone: string;
    assistantLanguage: string;
    businessDescription: string;
    welcomeMessage: string;
  }) => Promise<Organization>;
  updateOrganization: (patch: Partial<Organization>) => Promise<void>;
  toggleOrgSuspension: (orgId: string, suspended: boolean) => Promise<void>;

  members: OrgMember[];
  inviteMember: (input: { name: string; email: string; role: OrgRole }) => Promise<void>;
  updateMemberRole: (memberId: string, role: OrgRole) => Promise<void>;

  leads: Lead[];
  addLead: (input: Omit<Lead, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateLeadStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  updateLead: (leadId: string, patch: Partial<Lead>) => Promise<void>;
  deleteLead: (leadId: string) => Promise<void>;
  importLeadsBulk: (rows: Omit<Lead, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>[]) => Promise<number>;

  contacts: Contact[];
  deals: Deal[];
  addDeal: (input: Omit<Deal, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateDealStage: (dealId: string, stage: DealStage) => Promise<void>;

  appointments: Appointment[];
  addAppointment: (input: Omit<Appointment, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => Promise<void>;

  assistants: AIAssistant[];
  saveAssistant: (assistant: Omit<AIAssistant, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => Promise<void>;

  conversations: Conversation[];
  appendConversationMessage: (conversationId: string, sender: 'customer' | 'ai' | 'agent', text: string) => Promise<void>;
  updateConversationStatus: (conversationId: string, status: 'ai' | 'human' | 'resolved') => Promise<void>;

  workflows: Workflow[];
  saveWorkflow: (wf: Omit<Workflow, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  toggleWorkflowActive: (workflowId: string, active: boolean) => Promise<void>;
  deleteWorkflow: (workflowId: string) => Promise<void>;
  runWorkflowTest: (workflow: Workflow, payload: { leadName?: string; leadEmail?: string; leadPhone?: string; leadSource?: string }) => Promise<void>;
  workflowExecutions: WorkflowExecution[];

  emailLogs: EmailLog[];
  addEmailLog: (log: Omit<EmailLog, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => Promise<void>;

  whatsappTemplates: WhatsAppTemplate[];
  addWhatsAppTemplate: (tpl: Omit<WhatsAppTemplate, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => Promise<void>;

  integrations: IntegrationConfig[];
  testIntegrationConnection: (provider: IntegrationProvider, options?: { silent?: boolean }) => Promise<void>;

  tasks: TaskItem[];
  addTask: (task: Omit<TaskItem, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => Promise<void>;
  toggleTaskCompleted: (taskId: string, completed: boolean) => Promise<void>;

  invoices: InvoiceRecord[];
  changePlan: (planId: PlanId) => Promise<void>;
  usage: UsageMetrics;
  incrementAiUsage: () => void;

  activityLogs: ActivityLog[];
  supportTickets: SupportTicket[];
  createSupportTicket: (input: { subject: string; message: string; priority: 'low' | 'medium' | 'high' }) => Promise<void>;
  updateTicketStatus: (ticketId: string, status: 'open' | 'in_progress' | 'resolved') => Promise<void>;
  announcements: PlatformAnnouncement[];
  addAnnouncement: (input: { title: string; body: string }) => Promise<void>;

  toasts: ToastItem[];
  notify: (title: string, tone?: 'success' | 'error' | 'info', description?: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [, setAuthVersion] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [allOrganizations, setAllOrganizations] = useState<Organization[]>([]);
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [assistants, setAssistants] = useState<AIAssistant[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [workflowExecutions, setWorkflowExecutions] = useState<WorkflowExecution[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [whatsappTemplates, setWhatsappTemplates] = useState<WhatsAppTemplate[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>(createInitialIntegrations);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [aiRequestsCount, setAiRequestsCount] = useState(0);
  const [messagesSentCount, setMessagesSentCount] = useState(0);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const usage: UsageMetrics = useMemo(
    () => ({
      aiRequests: aiRequestsCount,
      messagesSent: messagesSentCount + emailLogs.filter((e) => e.status === 'sent').length,
      leadsCount: leads.length,
      assistantsCount: assistants.length,
      teamSeats: members.length,
      workflowRuns: workflowExecutions.length,
    }),
    [aiRequestsCount, messagesSentCount, emailLogs, leads.length, assistants.length, members.length, workflowExecutions.length]
  );

  const clearWorkspaceState = useCallback(() => {
    setOrganization(null);
    setAllOrganizations([]);
    setMembers([]);
    setLeads([]);
    setContacts([]);
    setDeals([]);
    setAppointments([]);
    setAssistants([]);
    setConversations([]);
    setWorkflows([]);
    setWorkflowExecutions([]);
    setEmailLogs([]);
    setWhatsappTemplates([]);
    setTasks([]);
    setInvoices([]);
    setAiRequestsCount(0);
    setMessagesSentCount(0);
    setActivityLogs([]);
    setSupportTickets([]);
    setAnnouncements([]);
  }, []);

  const notify = useCallback((title: string, tone: 'success' | 'error' | 'info' = 'info', description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, tone, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        if (nextUser.emailVerified) {
          try {
            const userRef = doc(db, 'users', nextUser.uid);
            const nowIso = new Date().toISOString();
            await setDoc(
              userRef,
              {
                uid: nextUser.uid,
                email: nextUser.email || '',
                fullName: nextUser.displayName || nextUser.email?.split('@')[0] || 'User',
                createdAt: nowIso,
                updatedAt: nowIso,
              },
              { merge: true }
            );
          } catch {
            // Existing user update or permission validation handled cleanly
          }
        }
      } else {
        clearWorkspaceState();
      }
    });
    return () => unsub();
  }, [clearWorkspaceState]);

  const isSuperAdmin = Boolean(user && user.emailVerified && user.email === SUPER_ADMIN_EMAIL);

  // Load authenticated user's organization from Firestore
  useEffect(() => {
    if (!user || !user.emailVerified) return;

    const orgsQuery = query(
      collection(db, 'organizations'),
      where('memberUids', 'array-contains', user.uid)
    );

    const unsub = onSnapshot(
      orgsQuery,
      (snap) => {
        const docs = snap.docs.map((d) => ({ ...(d.data() as Omit<Organization, 'id'>), id: d.id }));
        if (docs.length > 0) {
          setOrganization(docs[0]);
        } else {
          setOrganization(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'organizations');
      }
    );

    return () => unsub();
  }, [user]);

  // Load all organizations for verified Super Admin
  useEffect(() => {
    if (!isSuperAdmin) {
      setAllOrganizations(organization ? [organization] : []);
      return;
    }

    const unsub = onSnapshot(
      collection(db, 'organizations'),
      (snap) => {
        setAllOrganizations(snap.docs.map((d) => ({ ...(d.data() as Omit<Organization, 'id'>), id: d.id })));
      },
      () => {}
    );
    return () => unsub();
  }, [isSuperAdmin, organization]);

  // Subscribe to support tickets & platform announcements for verified users
  useEffect(() => {
    if (!user || !user.emailVerified) return;

    const ticketQuery = isSuperAdmin
      ? collection(db, 'supportTickets')
      : query(collection(db, 'supportTickets'), where('userId', '==', user.uid));

    const unsubTickets = onSnapshot(
      ticketQuery,
      (snap) => {
        setSupportTickets(snap.docs.map((d) => ({ ...(d.data() as Omit<SupportTicket, 'id'>), id: d.id })));
      },
      () => {}
    );

    const annQuery = query(collection(db, 'announcements'), where('active', '==', true));
    const unsubAnns = onSnapshot(
      annQuery,
      (snap) => {
        setAnnouncements(snap.docs.map((d) => ({ ...(d.data() as Omit<PlatformAnnouncement, 'id'>), id: d.id })));
      },
      () => {}
    );

    return () => {
      unsubTickets();
      unsubAnns();
    };
  }, [user, isSuperAdmin]);

  // Subscribe to tenant subcollections when authenticated organization is active
  useEffect(() => {
    if (!user || !user.emailVerified || !organization) return;

    const orgId = organization.id;
    const subConfigs: { name: string; setter: (items: any[]) => void }[] = [
      { name: 'members', setter: setMembers },
      { name: 'leads', setter: setLeads },
      { name: 'contacts', setter: setContacts },
      { name: 'deals', setter: setDeals },
      { name: 'appointments', setter: setAppointments },
      { name: 'assistants', setter: setAssistants },
      { name: 'conversations', setter: setConversations },
      { name: 'workflows', setter: setWorkflows },
      { name: 'workflowExecutions', setter: setWorkflowExecutions },
      { name: 'emailLogs', setter: setEmailLogs },
      { name: 'whatsappTemplates', setter: setWhatsappTemplates },
      { name: 'integrations', setter: (items) => (items.length ? setIntegrations(items) : undefined) },
      { name: 'tasks', setter: setTasks },
      { name: 'invoices', setter: setInvoices },
      { name: 'activityLogs', setter: setActivityLogs },
    ];

    const unsubs = subConfigs.map(({ name, setter }) => {
      const q =
        name === 'members'
          ? query(collection(db, 'organizations', orgId, name), where('orgOwnerId', '==', organization.ownerId))
          : query(collection(db, 'organizations', orgId, name), where('memberUids', 'array-contains', user.uid));
      return onSnapshot(
        q,
        (snap) => {
          const rows = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          setter(rows);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, `organizations/${orgId}/${name}`);
        }
      );
    });

    return () => unsubs.forEach((u) => u());
  }, [user, organization]);

  // Refresh live integration credential status from Express server
  useEffect(() => {
    fetch('/api/integrations/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.integrations && Array.isArray(data.integrations)) {
          setIntegrations((prev) =>
            prev.map((item) => {
              const match = data.integrations.find((s: any) => s.provider === item.provider);
              return match
                ? { ...item, connected: Boolean(match.connected), configSummary: match.message }
                : item;
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleAuthProvider);
    notify('Signed in with Google', 'success');
  }, [notify]);

  const signInWithEmail = useCallback(
    async (emailInput: string, passwordInput: string) => {
      const cred = await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
      setUser(cred.user);
      notify('Signed in to AutomateAI', 'success');
    },
    [notify]
  );

  const signUpWithEmail = useCallback(
    async (fullNameInput: string, emailInput: string, passwordInput: string) => {
      const cred = await createUserWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
      if (fullNameInput.trim()) {
        await updateProfile(cred.user, { displayName: fullNameInput.trim() });
      }
      await sendEmailVerification(cred.user);
      setUser(cred.user);
      setAuthVersion((v) => v + 1);
      notify('Account created', 'success', 'Check your inbox to verify your email address.');
    },
    [notify]
  );

  const sendPasswordReset = useCallback(
    async (emailInput: string) => {
      await sendPasswordResetEmail(auth, emailInput.trim());
      notify('Password reset email sent', 'success', `Check ${emailInput.trim()} for reset instructions.`);
    },
    [notify]
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('No active session.');
    await sendEmailVerification(auth.currentUser);
    notify('Verification email resent', 'success', `Sent to ${auth.currentUser.email}`);
  }, [notify]);

  const reloadUser = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setUser(auth.currentUser);
    setAuthVersion((v) => v + 1);
    return Boolean(auth.currentUser.emailVerified);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    clearWorkspaceState();
    notify('Signed out', 'info');
  }, [clearWorkspaceState, notify]);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, []);

  const createOrganizationFromOnboarding = useCallback(
    async (payload: {
      businessName: string;
      industry: string;
      website: string;
      email: string;
      phone: string;
      country: string;
      timezone: string;
      goals: string[];
      assistantName: string;
      assistantPersonality: string;
      assistantTone: string;
      assistantLanguage: string;
      businessDescription: string;
      welcomeMessage: string;
    }) => {
      if (!user || !user.emailVerified) {
        throw new Error('Verified sign-in is required to create an organization.');
      }

      const nowIso = new Date().toISOString();
      const trialEndIso = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
      const ownerUid = user.uid;
      const orgId = `org-${Date.now()}`;

      const newOrg: Organization = {
        id: orgId,
        ownerId: ownerUid,
        memberUids: [ownerUid],
        name: payload.businessName,
        industry: payload.industry,
        website: payload.website,
        email: payload.email,
        phone: payload.phone,
        country: payload.country,
        timezone: payload.timezone,
        goals: payload.goals,
        planId: 'professional',
        subscriptionStatus: 'trialing',
        trialEndsAt: trialEndIso,
        suspended: false,
        onboardingCompleted: true,
        workingHours: 'Mon–Fri, 09:00 – 18:00',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const ownerMember: OrgMember = {
        id: ownerUid,
        orgId,
        orgOwnerId: ownerUid,
        uid: ownerUid,
        email: user.email || payload.email,
        name: user.displayName || payload.businessName,
        role: 'owner',
        status: 'active',
        createdAt: nowIso,
      };

      const firstAssistant: AIAssistant = {
        id: `ast-${Date.now()}`,
        orgId,
        orgOwnerId: ownerUid,
        memberUids: [ownerUid],
        name: payload.assistantName,
        personality: payload.assistantPersonality,
        tone: payload.assistantTone,
        language: payload.assistantLanguage,
        businessDescription: payload.businessDescription,
        knowledgeText: `${payload.businessName} operates in ${payload.industry}. Contact: ${payload.email}, ${payload.phone}.`,
        faqs: [],
        welcomeMessage: payload.welcomeMessage,
        fallbackMessage: 'Let me connect you with a human team member shortly.',
        handoffEnabled: true,
        active: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      try {
        await setDoc(doc(db, 'organizations', orgId), newOrg);
        await setDoc(doc(db, 'organizations', orgId, 'members', ownerUid), ownerMember);
        await setDoc(doc(db, 'organizations', orgId, 'assistants', firstAssistant.id), firstAssistant);
        setOrganization(newOrg);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}`);
      }

      notify('Workspace created & 5-day free trial started', 'success');
      return newOrg;
    },
    [user, notify]
  );

  const updateOrganization = useCallback(
    async (patch: Partial<Organization>) => {
      if (!organization || !user) return;
      const updatedAt = new Date().toISOString();
      try {
        await updateDoc(doc(db, 'organizations', organization.id), { ...patch, updatedAt });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `organizations/${organization.id}`);
      }
      notify('Organization settings saved', 'success');
    },
    [organization, user, notify]
  );

  const toggleOrgSuspension = useCallback(
    async (orgId: string, suspended: boolean) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'organizations', orgId), { suspended, updatedAt: new Date().toISOString() });
        notify(suspended ? 'Organization suspended' : 'Organization activated', 'info');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `organizations/${orgId}`);
      }
    },
    [user, notify]
  );

  const inviteMember = useCallback(
    async (input: { name: string; email: string; role: OrgRole }) => {
      if (!organization || !user) return;
      const check = checkPlanLimit(organization.planId, 'teamSeats', members.length);
      if (!check.allowed) {
        notify(`Team seat limit (${check.limit}) reached`, 'error', 'Upgrade your plan to add more seats.');
        return;
      }
      const id = `mem-${Date.now()}`;
      const member: OrgMember = {
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        uid: id,
        name: input.name,
        email: input.email,
        role: input.role,
        status: 'invited',
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'organizations', organization.id, 'members', id), member);
      notify(`Invitation sent to ${input.email}`, 'success');
    },
    [organization, members.length, user, notify]
  );

  const updateMemberRole = useCallback(
    async (memberId: string, role: OrgRole) => {
      if (!organization || !user) return;
      await updateDoc(doc(db, 'organizations', organization.id, 'members', memberId), { role });
      notify('Member role updated', 'success');
    },
    [organization, user, notify]
  );

  const addLead = useCallback(
    async (input: Omit<Lead, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization || !user) return;
      const limitCheck = checkPlanLimit(organization.planId, 'leadsCount', leads.length);
      if (!limitCheck.allowed) {
        notify(`Lead limit (${limitCheck.limit}) reached`, 'error', 'Upgrade plan to store more leads.');
        return;
      }
      const id = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const nowIso = new Date().toISOString();
      const lead: Lead = {
        ...input,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      try {
        await setDoc(doc(db, 'organizations', organization.id, 'leads', id), lead);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `organizations/${organization.id}/leads/${id}`);
      }
      notify(`Lead "${lead.name}" added`, 'success');
    },
    [organization, leads.length, user, notify]
  );

  const updateLeadStatus = useCallback(
    async (leadId: string, status: LeadStatus) => {
      if (!organization || !user) return;
      const nowIso = new Date().toISOString();
      try {
        await updateDoc(doc(db, 'organizations', organization.id, 'leads', leadId), { status, updatedAt: nowIso });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `organizations/${organization.id}/leads/${leadId}`);
      }
      notify(`Lead moved to ${status}`, 'success');
    },
    [organization, user, notify]
  );

  const updateLead = useCallback(
    async (leadId: string, patch: Partial<Lead>) => {
      if (!organization || !user) return;
      const nowIso = new Date().toISOString();
      await updateDoc(doc(db, 'organizations', organization.id, 'leads', leadId), { ...patch, updatedAt: nowIso });
      notify('Lead updated', 'success');
    },
    [organization, user, notify]
  );

  const deleteLead = useCallback(
    async (leadId: string) => {
      if (!organization || !user) return;
      await deleteDoc(doc(db, 'organizations', organization.id, 'leads', leadId));
      notify('Lead deleted', 'info');
    },
    [organization, user, notify]
  );

  const importLeadsBulk = useCallback(
    async (rows: Omit<Lead, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>[]) => {
      if (!organization) return 0;
      let count = 0;
      for (const r of rows) {
        await addLead(r);
        count++;
      }
      return count;
    },
    [organization, addLead]
  );

  const addDeal = useCallback(
    async (input: Omit<Deal, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization || !user) return;
      const id = `deal-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const deal: Deal = {
        ...input,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await setDoc(doc(db, 'organizations', organization.id, 'deals', id), deal);
      notify(`Deal "${deal.name}" created`, 'success');
    },
    [organization, user, notify]
  );

  const updateDealStage = useCallback(
    async (dealId: string, stage: DealStage) => {
      if (!organization || !user) return;
      const nowIso = new Date().toISOString();
      await updateDoc(doc(db, 'organizations', organization.id, 'deals', dealId), { stage, updatedAt: nowIso });
      notify(`Deal stage set to ${stage}`, 'success');
    },
    [organization, user, notify]
  );

  const addAppointment = useCallback(
    async (input: Omit<Appointment, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization || !user) return;
      if (hasAppointmentConflict(appointments, input.date, input.timeSlot)) {
        notify('Time slot already booked', 'error', `${input.date} at ${input.timeSlot} conflicts with an existing appointment.`);
        throw new Error('Double booking prevented');
      }
      const id = `appt-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const appt: Appointment = {
        ...input,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await setDoc(doc(db, 'organizations', organization.id, 'appointments', id), appt);
      notify(`Appointment booked for ${appt.customerName}`, 'success');
    },
    [organization, appointments, user, notify]
  );

  const updateAppointmentStatus = useCallback(
    async (id: string, status: AppointmentStatus) => {
      if (!organization || !user) return;
      const nowIso = new Date().toISOString();
      await updateDoc(doc(db, 'organizations', organization.id, 'appointments', id), { status, updatedAt: nowIso });
      notify(`Appointment marked ${status}`, 'success');
    },
    [organization, user, notify]
  );

  const saveAssistant = useCallback(
    async (assistant: Omit<AIAssistant, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization || !user) {
        notify('Workspace not ready', 'error', 'Please sign in and finish workspace setup before saving.');
        throw new Error('Workspace not ready');
      }
      const nowIso = new Date().toISOString();
      const existing = assistants.find((a) => a.id === assistant.id);
      const cleanFields = Object.fromEntries(
        Object.entries(assistant).filter(([, value]) => value !== undefined)
      ) as Omit<AIAssistant, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>;

      try {
        if (existing) {
          await updateDoc(doc(db, 'organizations', organization.id, 'assistants', existing.id), {
            ...cleanFields,
            orgId: existing.orgId,
            orgOwnerId: existing.orgOwnerId,
            memberUids: existing.memberUids,
            createdAt: existing.createdAt,
            updatedAt: nowIso,
          });
        } else {
          const full: AIAssistant = {
            ...cleanFields,
            orgId: organization.id,
            orgOwnerId: organization.ownerId,
            memberUids: organization.memberUids,
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          await setDoc(doc(db, 'organizations', organization.id, 'assistants', full.id), full);
        }
        notify(`Assistant "${cleanFields.name}" saved`, 'success');
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unable to save assistant configuration.';
        notify('Could not save assistant', 'error', msg);
        throw error;
      }
    },
    [organization, user, assistants, notify]
  );

  const appendConversationMessage = useCallback(
    async (conversationId: string, sender: 'customer' | 'ai' | 'agent', text: string) => {
      if (!organization || !user) return;
      const nowIso = new Date().toISOString();
      const msg = { id: `msg-${Date.now()}`, sender, text, createdAt: nowIso };
      const current = conversations.find((c) => c.id === conversationId);
      if (current) {
        await updateDoc(doc(db, 'organizations', organization.id, 'conversations', conversationId), {
          lastMessage: text,
          updatedAt: nowIso,
          messages: [...current.messages, msg],
        });
        if (sender !== 'customer') {
          setMessagesSentCount((c) => c + 1);
        }
      }
    },
    [organization, conversations, user]
  );

  const updateConversationStatus = useCallback(
    async (conversationId: string, status: 'ai' | 'human' | 'resolved') => {
      if (!organization || !user) return;
      const nowIso = new Date().toISOString();
      await updateDoc(doc(db, 'organizations', organization.id, 'conversations', conversationId), { status, updatedAt: nowIso });
      notify(`Conversation status changed to ${status}`, 'info');
    },
    [organization, user, notify]
  );

  const saveWorkflow = useCallback(
    async (wf: Omit<Workflow, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization || !user) {
        notify('Workspace not ready', 'error', 'Please sign in and finish workspace setup before saving.');
        throw new Error('Workspace not ready');
      }
      const nowIso = new Date().toISOString();
      const existing = workflows.find((w) => w.id === wf.id);
      const cleanFields = Object.fromEntries(
        Object.entries(wf).filter(([, value]) => value !== undefined)
      ) as Omit<Workflow, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>;

      try {
        if (existing) {
          await updateDoc(doc(db, 'organizations', organization.id, 'workflows', existing.id), {
            ...cleanFields,
            orgId: existing.orgId,
            orgOwnerId: existing.orgOwnerId,
            memberUids: existing.memberUids,
            createdAt: existing.createdAt,
            updatedAt: nowIso,
          });
        } else {
          const full: Workflow = {
            ...cleanFields,
            orgId: organization.id,
            orgOwnerId: organization.ownerId,
            memberUids: organization.memberUids,
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          await setDoc(doc(db, 'organizations', organization.id, 'workflows', full.id), full);
        }
        notify(`Workflow "${cleanFields.name}" saved`, 'success');
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unable to save workflow.';
        notify('Could not save workflow', 'error', msg);
        throw error;
      }
    },
    [organization, user, workflows, notify]
  );

  const toggleWorkflowActive = useCallback(
    async (workflowId: string, active: boolean) => {
      if (!organization || !user) return;
      await updateDoc(doc(db, 'organizations', organization.id, 'workflows', workflowId), {
        active,
        updatedAt: new Date().toISOString(),
      });
      notify(active ? 'Workflow activated' : 'Workflow paused', 'info');
    },
    [organization, user, notify]
  );

  const deleteWorkflow = useCallback(
    async (workflowId: string) => {
      if (!organization || !user) return;
      await deleteDoc(doc(db, 'organizations', organization.id, 'workflows', workflowId));
      notify('Workflow deleted', 'info');
    },
    [organization, user, notify]
  );

  const runWorkflowTest = useCallback(
    async (workflow: Workflow, payload: { leadName?: string; leadEmail?: string; leadPhone?: string; leadSource?: string }) => {
      if (!organization || !user) return;
      const headers = await getAuthHeaders();
      const res = await fetch('/api/workflows/execute', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: organization.planId,
          currentWorkflowRuns: usage.workflowRuns,
          workflow: {
            id: workflow.id,
            name: workflow.name,
            triggerType: workflow.triggerType,
            nodes: workflow.nodes,
          },
          payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('Workflow execution blocked', 'error', data.error);
        return;
      }

      const execId = `exec-${Date.now()}`;
      const execRecord: WorkflowExecution = {
        id: execId,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        workflowId: workflow.id,
        workflowName: workflow.name,
        triggerEvent: payload.leadName ? `Manual test: ${payload.leadName}` : 'Manual execution test',
        status: data.status,
        stepsLog: data.stepsLog,
        createdAt: data.executedAt,
      };

      if (data.mutations?.createdTaskTitle) {
        const taskId = `task-${Date.now()}`;
        const createdTask: TaskItem = {
          id: taskId,
          orgId: organization.id,
          orgOwnerId: organization.ownerId,
          memberUids: organization.memberUids,
          title: data.mutations.createdTaskTitle,
          dueDate: new Date().toISOString().slice(0, 10),
          priority: 'Medium',
          assignedTo: 'Automation Engine',
          completed: false,
          relatedLeadName: payload.leadName || 'Workflow Trigger',
          createdAt: data.executedAt,
        };
        await setDoc(doc(db, 'organizations', organization.id, 'tasks', taskId), createdTask);
      }

      await setDoc(doc(db, 'organizations', organization.id, 'workflowExecutions', execId), execRecord);
      notify(`Workflow "${workflow.name}" executed`, 'success', `${data.stepsLog.length} steps processed.`);
    },
    [organization, usage.workflowRuns, getAuthHeaders, user, notify]
  );

  const addEmailLog = useCallback(
    async (log: Omit<EmailLog, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => {
      if (!organization || !user) return;
      const id = `em-${Date.now()}`;
      const record: EmailLog = {
        ...log,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'organizations', organization.id, 'emailLogs', id), record);
    },
    [organization, user]
  );

  const addWhatsAppTemplate = useCallback(
    async (tpl: Omit<WhatsAppTemplate, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => {
      if (!organization || !user) return;
      const id = `wat-${Date.now()}`;
      const record: WhatsAppTemplate = {
        ...tpl,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'organizations', organization.id, 'whatsappTemplates', id), record);
      notify(`Template "${tpl.name}" submitted`, 'success');
    },
    [organization, user, notify]
  );

  const testIntegrationConnection = useCallback(
    async (provider: IntegrationProvider, options?: { silent?: boolean }) => {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/integrations/test', {
        method: 'POST',
        headers,
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      setIntegrations((prev) =>
        prev.map((item) =>
          item.provider === provider
            ? {
                ...item,
                connected: Boolean(data.connected),
                configSummary: data.message,
                lastTestedAt: new Date().toISOString(),
              }
            : item
        )
      );
      if (!options?.silent) {
        notify(
          data.connected ? `${provider} connected` : `${provider} credentials needed`,
          data.connected ? 'success' : 'info',
          data.message
        );
      }
    },
    [getAuthHeaders, notify]
  );

  const addTask = useCallback(
    async (task: Omit<TaskItem, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => {
      if (!organization || !user) return;
      const id = `task-${Date.now()}`;
      const record: TaskItem = {
        ...task,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'organizations', organization.id, 'tasks', id), record);
      notify('Task added', 'success');
    },
    [organization, user, notify]
  );

  const toggleTaskCompleted = useCallback(
    async (taskId: string, completed: boolean) => {
      if (!organization || !user) return;
      await updateDoc(doc(db, 'organizations', organization.id, 'tasks', taskId), { completed });
    },
    [organization, user]
  );

  const changePlan = useCallback(
    async (planId: PlanId) => {
      if (!organization) return;
      await updateOrganization({ planId, subscriptionStatus: 'active' });
      notify(`Workspace plan updated to ${planId}`, 'success');
    },
    [organization, updateOrganization, notify]
  );

  const incrementAiUsage = useCallback(() => {
    setAiRequestsCount((c) => c + 1);
  }, []);

  const createSupportTicket = useCallback(
    async (input: { subject: string; message: string; priority: 'low' | 'medium' | 'high' }) => {
      if (!organization || !user) return;
      const nowIso = new Date().toISOString();
      const id = `tkt-${Date.now()}`;
      const ticket: SupportTicket = {
        id,
        orgId: organization.id,
        orgName: organization.name,
        userId: user.uid,
        userEmail: user.email || organization.email,
        subject: input.subject,
        message: input.message,
        priority: input.priority,
        status: 'open',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await setDoc(doc(db, 'supportTickets', id), ticket);
      notify('Support ticket submitted', 'success');
    },
    [organization, user, notify]
  );

  const updateTicketStatus = useCallback(
    async (ticketId: string, status: 'open' | 'in_progress' | 'resolved') => {
      if (!user) return;
      const nowIso = new Date().toISOString();
      try {
        await updateDoc(doc(db, 'supportTickets', ticketId), { status, updatedAt: nowIso });
        notify(`Ticket marked ${status}`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `supportTickets/${ticketId}`);
      }
    },
    [user, notify]
  );

  const addAnnouncement = useCallback(
    async (input: { title: string; body: string }) => {
      if (!user) return;
      const id = `ann-${Date.now()}`;
      const ann: PlatformAnnouncement = {
        id,
        title: input.title,
        body: input.body,
        active: true,
        createdAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'announcements', id), ann);
        notify('Platform announcement published', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `announcements/${id}`);
      }
    },
    [user, notify]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        isSuperAdmin,
        darkMode,
        toggleDarkMode,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        reloadUser,
        logout,
        getAuthHeaders,
        organization,
        allOrganizations,
        createOrganizationFromOnboarding,
        updateOrganization,
        toggleOrgSuspension,
        members,
        inviteMember,
        updateMemberRole,
        leads,
        addLead,
        updateLeadStatus,
        updateLead,
        deleteLead,
        importLeadsBulk,
        contacts,
        deals,
        addDeal,
        updateDealStage,
        appointments,
        addAppointment,
        updateAppointmentStatus,
        assistants,
        saveAssistant,
        conversations,
        appendConversationMessage,
        updateConversationStatus,
        workflows,
        saveWorkflow,
        toggleWorkflowActive,
        deleteWorkflow,
        runWorkflowTest,
        workflowExecutions,
        emailLogs,
        addEmailLog,
        whatsappTemplates,
        addWhatsAppTemplate,
        integrations,
        testIntegrationConnection,
        tasks,
        addTask,
        toggleTaskCompleted,
        invoices,
        changePlan,
        usage,
        incrementAiUsage,
        activityLogs,
        supportTickets,
        createSupportTicket,
        updateTicketStatus,
        announcements,
        addAnnouncement,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
