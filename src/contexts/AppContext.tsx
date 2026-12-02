import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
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
import { createDemoSeedData } from '../lib/demoSeed';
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

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isDemoMode: boolean;
  isSuperAdmin: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  signInWithGoogle: () => Promise<void>;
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
  testIntegrationConnection: (provider: IntegrationProvider) => Promise<void>;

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
  const initialDemo = useMemo(() => createDemoSeedData(), []);

  const initialAutoDemo = useMemo(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') === '1',
    []
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(initialAutoDemo);
  const [darkMode, setDarkMode] = useState(false);

  const [organization, setOrganization] = useState<Organization | null>(
    initialAutoDemo ? initialDemo.organization : null
  );
  const [allOrganizations, setAllOrganizations] = useState<Organization[]>(initialDemo.allOrganizations);
  const [members, setMembers] = useState<OrgMember[]>(initialAutoDemo ? initialDemo.members : []);
  const [leads, setLeads] = useState<Lead[]>(initialAutoDemo ? initialDemo.leads : []);
  const [contacts, setContacts] = useState<Contact[]>(initialAutoDemo ? initialDemo.contacts : []);
  const [deals, setDeals] = useState<Deal[]>(initialAutoDemo ? initialDemo.deals : []);
  const [appointments, setAppointments] = useState<Appointment[]>(
    initialAutoDemo ? initialDemo.appointments : []
  );
  const [assistants, setAssistants] = useState<AIAssistant[]>(initialAutoDemo ? initialDemo.assistants : []);
  const [conversations, setConversations] = useState<Conversation[]>(
    initialAutoDemo ? initialDemo.conversations : []
  );
  const [workflows, setWorkflows] = useState<Workflow[]>(initialAutoDemo ? initialDemo.workflows : []);
  const [workflowExecutions, setWorkflowExecutions] = useState<WorkflowExecution[]>(
    initialAutoDemo ? initialDemo.workflowExecutions : []
  );
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>(initialAutoDemo ? initialDemo.emailLogs : []);
  const [whatsappTemplates, setWhatsappTemplates] = useState<WhatsAppTemplate[]>(
    initialAutoDemo ? initialDemo.whatsappTemplates : []
  );
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>(initialDemo.integrations);
  const [tasks, setTasks] = useState<TaskItem[]>(initialAutoDemo ? initialDemo.tasks : []);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(initialAutoDemo ? initialDemo.invoices : []);
  const [usage, setUsage] = useState<UsageMetrics>(initialDemo.usage);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(
    initialAutoDemo ? initialDemo.activityLogs : []
  );
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(initialDemo.supportTickets);
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>(initialDemo.announcements);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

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

  const loadDemoData = useCallback(() => {
    const seed = createDemoSeedData();
    setOrganization(seed.organization);
    setAllOrganizations(seed.allOrganizations);
    setMembers(seed.members);
    setLeads(seed.leads);
    setContacts(seed.contacts);
    setDeals(seed.deals);
    setAppointments(seed.appointments);
    setAssistants(seed.assistants);
    setConversations(seed.conversations);
    setWorkflows(seed.workflows);
    setWorkflowExecutions(seed.workflowExecutions);
    setEmailLogs(seed.emailLogs);
    setWhatsappTemplates(seed.whatsappTemplates);
    setIntegrations(seed.integrations);
    setTasks(seed.tasks);
    setInvoices(seed.invoices);
    setUsage(seed.usage);
    setActivityLogs(seed.activityLogs);
    setSupportTickets(seed.supportTickets);
    setAnnouncements(seed.announcements);
  }, []);

  const enterDemoMode = useCallback(() => {
    setIsDemoMode(true);
    loadDemoData();
    notify('Interactive Demo Workspace active', 'info', 'Changes stay in your browser session until you sign in.');
  }, [loadDemoData, notify]);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    if (!user) {
      setOrganization(null);
      setLeads([]);
    }
  }, [user]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setIsDemoMode(false);
        try {
          const userRef = doc(db, 'users', nextUser.uid);
          const nowIso = new Date().toISOString();
          await setDoc(
            userRef,
            {
              uid: nextUser.uid,
              email: nextUser.email || '',
              fullName: nextUser.displayName || nextUser.email?.split('@')[0] || 'Founder',
              createdAt: nowIso,
              updatedAt: nowIso,
            },
            { merge: true }
          );
        } catch {
          // Existing user update or permission validation handled cleanly
        }
      }
    });
    return () => unsub();
  }, []);

  // Load authenticated user's organization from Firestore
  useEffect(() => {
    if (!user || isDemoMode) return;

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
  }, [user, isDemoMode]);

  // Subscribe to tenant subcollections when authenticated organization is active
  useEffect(() => {
    if (!user || isDemoMode || !organization) return;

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
      const q = query(
        collection(db, 'organizations', orgId, name),
        where('memberUids', 'array-contains', user.uid)
      );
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
  }, [user, isDemoMode, organization]);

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

  const isSuperAdmin = Boolean(
    (user && user.emailVerified && user.email === SUPER_ADMIN_EMAIL) || isDemoMode
  );

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleAuthProvider);
    notify('Signed in with Google', 'success');
  }, [notify]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setOrganization(null);
    setIsDemoMode(false);
    notify('Signed out', 'info');
  }, [notify]);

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
      const nowIso = new Date().toISOString();
      const trialEndIso = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
      const ownerUid = user?.uid || 'demo-owner-1';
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
        email: user?.email || payload.email,
        name: user?.displayName || payload.businessName,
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

      if (user && !isDemoMode) {
        try {
          await setDoc(doc(db, 'organizations', orgId), newOrg);
          await setDoc(doc(db, 'organizations', orgId, 'members', ownerUid), ownerMember);
          await setDoc(doc(db, 'organizations', orgId, 'assistants', firstAssistant.id), firstAssistant);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `organizations/${orgId}`);
        }
      } else {
        setIsDemoMode(true);
        setOrganization(newOrg);
        setAllOrganizations((prev) => [newOrg, ...prev]);
        setMembers([ownerMember]);
        setAssistants([firstAssistant]);
      }

      notify('Workspace created & 5-day free trial started', 'success');
      return newOrg;
    },
    [user, isDemoMode, notify]
  );

  const updateOrganization = useCallback(
    async (patch: Partial<Organization>) => {
      if (!organization) return;
      const updated = { ...organization, ...patch, updatedAt: new Date().toISOString() };
      if (user && !isDemoMode) {
        try {
          await updateDoc(doc(db, 'organizations', organization.id), { ...patch, updatedAt: updated.updatedAt });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `organizations/${organization.id}`);
        }
      } else {
        setOrganization(updated);
      }
      notify('Organization settings saved', 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const toggleOrgSuspension = useCallback(
    async (orgId: string, suspended: boolean) => {
      setAllOrganizations((prev) => prev.map((o) => (o.id === orgId ? { ...o, suspended } : o)));
      if (organization?.id === orgId) {
        setOrganization((prev) => (prev ? { ...prev, suspended } : prev));
      }
      if (user && !isDemoMode) {
        try {
          await updateDoc(doc(db, 'organizations', orgId), { suspended, updatedAt: new Date().toISOString() });
        } catch {
          // Admin Firestore rules guard this
        }
      }
      notify(suspended ? 'Organization suspended' : 'Organization activated', 'info');
    },
    [organization, user, isDemoMode, notify]
  );

  const inviteMember = useCallback(
    async (input: { name: string; email: string; role: OrgRole }) => {
      if (!organization) return;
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
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'members', id), member);
      } else {
        setMembers((prev) => [...prev, member]);
      }
      notify(`Invitation sent to ${input.email}`, 'success');
    },
    [organization, members.length, user, isDemoMode, notify]
  );

  const updateMemberRole = useCallback(
    async (memberId: string, role: OrgRole) => {
      if (!organization) return;
      if (user && !isDemoMode) {
        await updateDoc(doc(db, 'organizations', organization.id, 'members', memberId), { role });
      } else {
        setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role } : m)));
      }
      notify('Member role updated', 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const addLead = useCallback(
    async (input: Omit<Lead, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization) return;
      const limitCheck = checkPlanLimit(organization.planId, 'leadsCount', leads.length);
      if (!limitCheck.allowed) {
        notify(`Lead limit (${limitCheck.limit}) reached`, 'error', 'Upgrade plan to store more leads.');
        return;
      }
      const id = `lead-${Date.now()}`;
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
      if (user && !isDemoMode) {
        try {
          await setDoc(doc(db, 'organizations', organization.id, 'leads', id), lead);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `organizations/${organization.id}/leads/${id}`);
        }
      } else {
        setLeads((prev) => [lead, ...prev]);
        setUsage((u) => ({ ...u, leadsCount: u.leadsCount + 1 }));
      }
      notify(`Lead "${lead.name}" added`, 'success');
    },
    [organization, leads.length, user, isDemoMode, notify]
  );

  const updateLeadStatus = useCallback(
    async (leadId: string, status: LeadStatus) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      if (user && !isDemoMode) {
        try {
          await updateDoc(doc(db, 'organizations', organization.id, 'leads', leadId), { status, updatedAt: nowIso });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `organizations/${organization.id}/leads/${leadId}`);
        }
      } else {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status, updatedAt: nowIso } : l)));
      }
      notify(`Lead moved to ${status}`, 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const updateLead = useCallback(
    async (leadId: string, patch: Partial<Lead>) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      if (user && !isDemoMode) {
        await updateDoc(doc(db, 'organizations', organization.id, 'leads', leadId), { ...patch, updatedAt: nowIso });
      } else {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, ...patch, updatedAt: nowIso } : l)));
      }
      notify('Lead updated', 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const deleteLead = useCallback(
    async (leadId: string) => {
      if (!organization) return;
      if (user && !isDemoMode) {
        await deleteDoc(doc(db, 'organizations', organization.id, 'leads', leadId));
      } else {
        setLeads((prev) => prev.filter((l) => l.id !== leadId));
      }
      notify('Lead deleted', 'info');
    },
    [organization, user, isDemoMode, notify]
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
      if (!organization) return;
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
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'deals', id), deal);
      } else {
        setDeals((prev) => [deal, ...prev]);
      }
      notify(`Deal "${deal.name}" created`, 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const updateDealStage = useCallback(
    async (dealId: string, stage: DealStage) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      if (user && !isDemoMode) {
        await updateDoc(doc(db, 'organizations', organization.id, 'deals', dealId), { stage, updatedAt: nowIso });
      } else {
        setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage, updatedAt: nowIso } : d)));
      }
      notify(`Deal stage set to ${stage}`, 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const addAppointment = useCallback(
    async (input: Omit<Appointment, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization) return;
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
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'appointments', id), appt);
      } else {
        setAppointments((prev) => [appt, ...prev]);
      }
      notify(`Appointment booked for ${appt.customerName}`, 'success');
    },
    [organization, appointments, user, isDemoMode, notify]
  );

  const updateAppointmentStatus = useCallback(
    async (id: string, status: AppointmentStatus) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      if (user && !isDemoMode) {
        await updateDoc(doc(db, 'organizations', organization.id, 'appointments', id), { status, updatedAt: nowIso });
      } else {
        setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status, updatedAt: nowIso } : a)));
      }
      notify(`Appointment marked ${status}`, 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const saveAssistant = useCallback(
    async (assistant: Omit<AIAssistant, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      const full: AIAssistant = {
        ...assistant,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'assistants', full.id), full, { merge: true });
      } else {
        setAssistants((prev) => {
          const exists = prev.some((a) => a.id === full.id);
          return exists ? prev.map((a) => (a.id === full.id ? full : a)) : [full, ...prev];
        });
      }
      notify(`Assistant "${full.name}" saved`, 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const appendConversationMessage = useCallback(
    async (conversationId: string, sender: 'customer' | 'ai' | 'agent', text: string) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      const msg = { id: `msg-${Date.now()}`, sender, text, createdAt: nowIso };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? { ...c, lastMessage: text, updatedAt: nowIso, messages: [...c.messages, msg] }
            : c
        )
      );
      if (user && !isDemoMode) {
        const current = conversations.find((c) => c.id === conversationId);
        if (current) {
          await updateDoc(doc(db, 'organizations', organization.id, 'conversations', conversationId), {
            lastMessage: text,
            updatedAt: nowIso,
            messages: [...current.messages, msg],
          });
        }
      }
    },
    [organization, conversations, user, isDemoMode]
  );

  const updateConversationStatus = useCallback(
    async (conversationId: string, status: 'ai' | 'human' | 'resolved') => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      if (user && !isDemoMode) {
        await updateDoc(doc(db, 'organizations', organization.id, 'conversations', conversationId), { status, updatedAt: nowIso });
      } else {
        setConversations((prev) => prev.map((c) => (c.id === conversationId ? { ...c, status, updatedAt: nowIso } : c)));
      }
      notify(`Conversation status changed to ${status}`, 'info');
    },
    [organization, user, isDemoMode, notify]
  );

  const saveWorkflow = useCallback(
    async (wf: Omit<Workflow, 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt' | 'updatedAt'>) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      const full: Workflow = {
        ...wf,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'workflows', full.id), full, { merge: true });
      } else {
        setWorkflows((prev) => {
          const exists = prev.some((w) => w.id === full.id);
          return exists ? prev.map((w) => (w.id === full.id ? full : w)) : [full, ...prev];
        });
      }
      notify(`Workflow "${full.name}" saved`, 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const toggleWorkflowActive = useCallback(
    async (workflowId: string, active: boolean) => {
      if (!organization) return;
      if (user && !isDemoMode) {
        await updateDoc(doc(db, 'organizations', organization.id, 'workflows', workflowId), { active, updatedAt: new Date().toISOString() });
      } else {
        setWorkflows((prev) => prev.map((w) => (w.id === workflowId ? { ...w, active } : w)));
      }
      notify(active ? 'Workflow activated' : 'Workflow paused', 'info');
    },
    [organization, user, isDemoMode, notify]
  );

  const deleteWorkflow = useCallback(
    async (workflowId: string) => {
      if (!organization) return;
      if (user && !isDemoMode) {
        await deleteDoc(doc(db, 'organizations', organization.id, 'workflows', workflowId));
      } else {
        setWorkflows((prev) => prev.filter((w) => w.id !== workflowId));
      }
      notify('Workflow deleted', 'info');
    },
    [organization, user, isDemoMode, notify]
  );

  const runWorkflowTest = useCallback(
    async (workflow: Workflow, payload: { leadName?: string; leadEmail?: string; leadPhone?: string; leadSource?: string }) => {
      if (!organization) return;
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
        triggerEvent: `Manual test: ${payload.leadName || 'Sample Lead'}`,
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
        if (user && !isDemoMode) {
          await setDoc(doc(db, 'organizations', organization.id, 'tasks', taskId), createdTask);
        } else {
          setTasks((prev) => [createdTask, ...prev]);
        }
      }

      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'workflowExecutions', execId), execRecord);
      } else {
        setWorkflowExecutions((prev) => [execRecord, ...prev]);
        setWorkflows((prev) =>
          prev.map((w) => (w.id === workflow.id ? { ...w, executionCount: w.executionCount + 1, lastExecutedAt: data.executedAt } : w))
        );
        setUsage((u) => ({ ...u, workflowRuns: u.workflowRuns + 1 }));
      }
      notify(`Workflow "${workflow.name}" executed`, 'success', `${data.stepsLog.length} steps processed.`);
    },
    [organization, usage.workflowRuns, getAuthHeaders, user, isDemoMode, notify]
  );

  const addEmailLog = useCallback(
    async (log: Omit<EmailLog, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => {
      if (!organization) return;
      const id = `em-${Date.now()}`;
      const record: EmailLog = {
        ...log,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: new Date().toISOString(),
      };
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'emailLogs', id), record);
      } else {
        setEmailLogs((prev) => [record, ...prev]);
      }
    },
    [organization, user, isDemoMode]
  );

  const addWhatsAppTemplate = useCallback(
    async (tpl: Omit<WhatsAppTemplate, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => {
      if (!organization) return;
      const id = `wat-${Date.now()}`;
      const record: WhatsAppTemplate = {
        ...tpl,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: new Date().toISOString(),
      };
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'whatsappTemplates', id), record);
      } else {
        setWhatsappTemplates((prev) => [record, ...prev]);
      }
      notify(`Template "${tpl.name}" submitted`, 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const testIntegrationConnection = useCallback(
    async (provider: IntegrationProvider) => {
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
      notify(
        data.connected ? `${provider} connected` : `${provider} credentials needed`,
        data.connected ? 'success' : 'info',
        data.message
      );
    },
    [getAuthHeaders, notify]
  );

  const addTask = useCallback(
    async (task: Omit<TaskItem, 'id' | 'orgId' | 'orgOwnerId' | 'memberUids' | 'createdAt'>) => {
      if (!organization) return;
      const id = `task-${Date.now()}`;
      const record: TaskItem = {
        ...task,
        id,
        orgId: organization.id,
        orgOwnerId: organization.ownerId,
        memberUids: organization.memberUids,
        createdAt: new Date().toISOString(),
      };
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'organizations', organization.id, 'tasks', id), record);
      } else {
        setTasks((prev) => [record, ...prev]);
      }
      notify('Task added', 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const toggleTaskCompleted = useCallback(
    async (taskId: string, completed: boolean) => {
      if (!organization) return;
      if (user && !isDemoMode) {
        await updateDoc(doc(db, 'organizations', organization.id, 'tasks', taskId), { completed });
      } else {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, completed } : t)));
      }
    },
    [organization, user, isDemoMode]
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
    setUsage((u) => ({ ...u, aiRequests: u.aiRequests + 1 }));
  }, []);

  const createSupportTicket = useCallback(
    async (input: { subject: string; message: string; priority: 'low' | 'medium' | 'high' }) => {
      if (!organization) return;
      const nowIso = new Date().toISOString();
      const id = `tkt-${Date.now()}`;
      const ticket: SupportTicket = {
        id,
        orgId: organization.id,
        orgName: organization.name,
        userId: user?.uid || 'demo-owner-1',
        userEmail: user?.email || organization.email,
        subject: input.subject,
        message: input.message,
        priority: input.priority,
        status: 'open',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      if (user && !isDemoMode) {
        await setDoc(doc(db, 'supportTickets', id), ticket);
      } else {
        setSupportTickets((prev) => [ticket, ...prev]);
      }
      notify('Support ticket submitted', 'success');
    },
    [organization, user, isDemoMode, notify]
  );

  const updateTicketStatus = useCallback(
    async (ticketId: string, status: 'open' | 'in_progress' | 'resolved') => {
      const nowIso = new Date().toISOString();
      setSupportTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status, updatedAt: nowIso } : t)));
      if (user && !isDemoMode) {
        try {
          await updateDoc(doc(db, 'supportTickets', ticketId), { status, updatedAt: nowIso });
        } catch {
          // Admin guarded
        }
      }
      notify(`Ticket marked ${status}`, 'success');
    },
    [user, isDemoMode, notify]
  );

  const addAnnouncement = useCallback(
    async (input: { title: string; body: string }) => {
      const id = `ann-${Date.now()}`;
      const ann: PlatformAnnouncement = {
        id,
        title: input.title,
        body: input.body,
        active: true,
        createdAt: new Date().toISOString(),
      };
      setAnnouncements((prev) => [ann, ...prev]);
      if (user && !isDemoMode) {
        try {
          await setDoc(doc(db, 'announcements', id), ann);
        } catch {
          // Admin guarded
        }
      }
      notify('Platform announcement published', 'success');
    },
    [user, isDemoMode, notify]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        isDemoMode,
        isSuperAdmin,
        darkMode,
        toggleDarkMode,
        enterDemoMode,
        exitDemoMode,
        signInWithGoogle,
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
