export type PlanId = 'starter' | 'professional' | 'business' | 'enterprise';

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'cancelled';

export type OrgRole = 'owner' | 'admin' | 'manager' | 'agent' | 'viewer';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Won'
  | 'Lost';

export type DealStage =
  | 'Discovery'
  | 'Proposal'
  | 'Negotiation'
  | 'Closed Won'
  | 'Closed Lost';

export type AppointmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled'
  | 'No Show';

export type ConversationStatus = 'ai' | 'human' | 'resolved';

export type IntegrationProvider =
  | 'whatsapp'
  | 'openai'
  | 'google_calendar'
  | 'smtp'
  | 'resend'
  | 'razorpay'
  | 'stripe'
  | 'facebook_leads'
  | 'google_sheets'
  | 'webhooks';

export interface Organization {
  id: string;
  ownerId: string;
  memberUids: string[];
  name: string;
  industry: string;
  website: string;
  email: string;
  phone: string;
  country: string;
  timezone: string;
  goals: string[];
  planId: PlanId;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: string;
  suspended: boolean;
  onboardingCompleted: boolean;
  workingHours: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrgMember {
  id: string;
  orgId: string;
  orgOwnerId: string;
  uid: string;
  email: string;
  name: string;
  role: OrgRole;
  status: 'active' | 'invited' | 'suspended';
  createdAt: string;
}

export interface Lead {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  name: string;
  email: string;
  phone: string;
  company: string;
  source: string;
  interestedService: string;
  status: LeadStatus;
  assignedTo: string;
  notes: string;
  estimatedValue: number;
  lastContactAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Contact {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  name: string;
  email: string;
  phone: string;
  company: string;
  role: string;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface Deal {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  name: string;
  contactName: string;
  value: number;
  expectedCloseDate: string;
  stage: DealStage;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  date: string;
  timeSlot: string;
  durationMinutes: number;
  timezone: string;
  status: AppointmentStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIAssistant {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  name: string;
  personality: string;
  tone: string;
  language: string;
  businessDescription: string;
  knowledgeText: string;
  websiteUrl?: string;
  faqs: { q: string; a: string }[];
  welcomeMessage: string;
  fallbackMessage: string;
  handoffEnabled: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'ai' | 'agent';
  text: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  channel: 'Website' | 'WhatsApp' | 'Email' | 'Instagram';
  status: ConversationStatus;
  assignedTo: string;
  assistantId: string;
  lastMessage: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowNode {
  id: string;
  kind: 'trigger' | 'condition' | 'action';
  type: string;
  label: string;
  config: Record<string, string>;
}

export interface Workflow {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  name: string;
  triggerType: string;
  active: boolean;
  nodes: WorkflowNode[];
  executionCount: number;
  lastExecutedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecution {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  workflowId: string;
  workflowName: string;
  triggerEvent: string;
  status: 'completed' | 'failed' | 'running';
  stepsLog: { nodeId: string; label: string; result: string; ok: boolean }[];
  createdAt: string;
}

export interface EmailLog {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  recipient: string;
  subject: string;
  body: string;
  purpose: string;
  tone: string;
  status: 'draft' | 'sent' | 'failed';
  provider: string;
  createdAt: string;
}

export interface WhatsAppTemplate {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  name: string;
  category: 'UTILITY' | 'MARKETING' | 'AUTHENTICATION';
  language: string;
  body: string;
  approvalStatus: 'approved' | 'pending' | 'rejected';
  createdAt: string;
}

export interface IntegrationConfig {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  provider: IntegrationProvider;
  connected: boolean;
  configSummary: string;
  lastTestedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskItem {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  title: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  assignedTo: string;
  completed: boolean;
  relatedLeadName: string;
  createdAt: string;
}

export interface InvoiceRecord {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  planId: PlanId;
  amountInr: number;
  taxInr: number;
  totalInr: number;
  provider: 'Razorpay' | 'Stripe' | 'Trial';
  status: 'paid' | 'pending' | 'failed';
  periodLabel: string;
  createdAt: string;
}

export interface UsageMetrics {
  aiRequests: number;
  messagesSent: number;
  leadsCount: number;
  assistantsCount: number;
  teamSeats: number;
  workflowRuns: number;
}

export interface ActivityLog {
  id: string;
  orgId: string;
  orgOwnerId: string;
  memberUids: string[];
  actor: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  orgId: string;
  orgName: string;
  userId: string;
  userEmail: string;
  subject: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
  updatedAt: string;
}

export interface PlatformAnnouncement {
  id: string;
  title: string;
  body: string;
  active: boolean;
  createdAt: string;
}
