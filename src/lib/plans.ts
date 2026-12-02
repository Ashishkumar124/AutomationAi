import type { PlanId, UsageMetrics } from '../types/saas';

export interface PlanDefinition {
  id: PlanId;
  name: string;
  audience: string;
  monthlyPriceInr: number;
  annualMonthlyPriceInr: number;
  usdEquivalentMonthly: number;
  limits: {
    aiRequests: number;
    messagesSent: number;
    leadsCount: number;
    assistantsCount: number;
    teamSeats: number;
    workflowRuns: number;
  };
  features: string[];
  highlighted?: boolean;
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  starter: {
    id: 'starter',
    name: 'Starter',
    audience: 'For solo founders & small offices',
    monthlyPriceInr: 999,
    annualMonthlyPriceInr: 799,
    usdEquivalentMonthly: 12,
    limits: {
      aiRequests: 500,
      messagesSent: 1000,
      leadsCount: 500,
      assistantsCount: 1,
      teamSeats: 2,
      workflowRuns: 250,
    },
    features: [
      '1 AI Customer Support Chatbot',
      'Lead Management & Basic CRM (up to 500 leads)',
      '500 AI tasks / month',
      'Basic performance reports',
      'Email support',
    ],
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    audience: 'For growing service & sales teams',
    monthlyPriceInr: 2999,
    annualMonthlyPriceInr: 2399,
    usdEquivalentMonthly: 36,
    highlighted: true,
    limits: {
      aiRequests: 3000,
      messagesSent: 10000,
      leadsCount: 5000,
      assistantsCount: 3,
      teamSeats: 8,
      workflowRuns: 2500,
    },
    features: [
      'Everything in Starter',
      'WhatsApp Business Cloud API automation',
      'AI Email Assistant & automated follow-ups',
      'Appointment booking & Google Calendar sync',
      'Advanced CRM & Deal pipeline (up to 5,000 leads)',
      '3,000 AI tasks / month & full analytics',
    ],
  },
  business: {
    id: 'business',
    name: 'Business',
    audience: 'For scaling agencies & multi-channel ops',
    monthlyPriceInr: 5999,
    annualMonthlyPriceInr: 4799,
    usdEquivalentMonthly: 72,
    limits: {
      aiRequests: 12000,
      messagesSent: 50000,
      leadsCount: 25000,
      assistantsCount: 10,
      teamSeats: 25,
      workflowRuns: 15000,
    },
    features: [
      'Everything in Professional',
      'Up to 10 AI Assistants across multiple channels',
      'Visual Workflow Builder (15,000 runs / month)',
      'Team collaboration & role permissions (25 seats)',
      'Executive AI Business Reports (PDF / CSV)',
      'Priority WhatsApp & email support',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'For high-volume & multi-region organizations',
    monthlyPriceInr: 14999,
    annualMonthlyPriceInr: 11999,
    usdEquivalentMonthly: 179,
    limits: {
      aiRequests: 100000,
      messagesSent: 250000,
      leadsCount: 200000,
      assistantsCount: 50,
      teamSeats: 100,
      workflowRuns: 100000,
    },
    features: [
      'Everything in Business',
      'Custom AI workflows & dedicated rate pools',
      'Granular enterprise RBAC & audit logging',
      'Custom ERP / webhook integrations',
      'Dedicated onboarding specialist & SLA',
      '100,000+ AI tasks / month (custom quotas)',
    ],
  },
};

export const PLAN_LIST: PlanDefinition[] = [
  PLANS.starter,
  PLANS.professional,
  PLANS.business,
  PLANS.enterprise,
];

export function calculateBillingTotals(
  planId: PlanId,
  cycle: 'monthly' | 'annual',
  country: string
): { subtotalInr: number; taxInr: number; totalInr: number; taxRateLabel: string } {
  const plan = PLANS[planId];
  const unitPrice = cycle === 'annual' ? plan.annualMonthlyPriceInr : plan.monthlyPriceInr;
  const subtotalInr = cycle === 'annual' ? unitPrice * 12 : unitPrice;
  const isIndia = country.trim().toLowerCase() === 'india' || country.trim().toLowerCase() === 'in';
  const taxRate = isIndia ? 0.18 : 0;
  const taxInr = Math.round(subtotalInr * taxRate);
  return {
    subtotalInr,
    taxInr,
    totalInr: subtotalInr + taxInr,
    taxRateLabel: isIndia ? '18% GST (India)' : '0% Export / Reverse Charge',
  };
}

export function checkPlanLimit(
  planId: PlanId,
  metric: keyof UsageMetrics,
  currentValue: number
): { allowed: boolean; limit: number; remaining: number; percentUsed: number; nearLimit: boolean } {
  const limit = PLANS[planId].limits[metric];
  const remaining = Math.max(0, limit - currentValue);
  const percentUsed = Math.min(100, Math.round((currentValue / limit) * 100));
  return {
    allowed: currentValue < limit,
    limit,
    remaining,
    percentUsed,
    nearLimit: percentUsed >= 80,
  };
}

export function getTrialDaysRemaining(trialEndsAtIso: string, now = new Date()): number {
  const end = new Date(trialEndsAtIso).getTime();
  if (Number.isNaN(end)) return 0;
  const diffMs = end - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
