export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  robots: 'index, follow' | 'noindex, nofollow';
  ogType: 'website' | 'article';
  schemaType: 'SoftwareApplication' | 'WebPage' | 'CollectionPage' | 'ContactPage' | 'FAQPage';
}

export const SITE_NAME = 'AutomateAI';
export const DEFAULT_ORIGIN = 'https://automateai.app';

export const PUBLIC_SITEMAP_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/features', changefreq: 'weekly', priority: '0.9' },
  { path: '/solutions', changefreq: 'weekly', priority: '0.9' },
  { path: '/pricing', changefreq: 'weekly', priority: '0.9' },
  { path: '/integrations', changefreq: 'monthly', priority: '0.8' },
  { path: '/help', changefreq: 'weekly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/blog', changefreq: 'weekly', priority: '0.7' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.4' },
  { path: '/terms', changefreq: 'yearly', priority: '0.4' },
  { path: '/refund', changefreq: 'yearly', priority: '0.4' },
  { path: '/cookies', changefreq: 'yearly', priority: '0.4' },
] as const;

const ROUTE_SEO_MAP: Record<string, RouteSeoMeta> = {
  '/': {
    title: 'AutomateAI — AI Business Automation & CRM Platform',
    description:
      'Automate customer support, WhatsApp conversations, lead capture, appointments, and sales pipelines in one simple workspace. Start your 5-day free trial.',
    canonicalPath: '/',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'SoftwareApplication',
  },
  '/features': {
    title: 'Features — AI Chat, WhatsApp Cloud & Workflows | AutomateAI',
    description:
      'Explore AI support chatbots, official WhatsApp Cloud automation, Kanban CRM, conflict-free appointment booking, and visual workflow builders.',
    canonicalPath: '/features',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'CollectionPage',
  },
  '/solutions': {
    title: 'Industry Solutions — Agencies, Real Estate & Clinics | AutomateAI',
    description:
      'See how marketing agencies, real estate teams, clinics, coaching institutes, and SMBs automate leads, bookings, and follow-ups with AutomateAI.',
    canonicalPath: '/solutions',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'CollectionPage',
  },
  '/pricing': {
    title: 'Pricing Plans — INR GST & Global USD Billing | AutomateAI',
    description:
      'Compare Starter, Professional, Business, and Enterprise automation plans starting at ₹999/month. Every plan includes a 5-day free trial.',
    canonicalPath: '/pricing',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'FAQPage',
  },
  '/integrations': {
    title: 'Integrations — WhatsApp, Google Calendar & Payments | AutomateAI',
    description:
      'Connect official WhatsApp Business Cloud API, Google Calendar, Resend, SMTP, Razorpay, Stripe, and webhooks using secure server-side keys.',
    canonicalPath: '/integrations',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'CollectionPage',
  },
  '/help': {
    title: 'Help Center — Setup Guides & Documentation | AutomateAI',
    description:
      'Step-by-step guides for connecting WhatsApp Cloud API, building automation workflows, importing CRM leads, and managing GST billing.',
    canonicalPath: '/help',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'FAQPage',
  },
  '/contact': {
    title: 'Contact Sales & Support — Enterprise Onboarding | AutomateAI',
    description:
      'Get help from AutomateAI onboarding specialists for custom automation workflows, Enterprise plans, Razorpay GST invoices, and Stripe setup.',
    canonicalPath: '/contact',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'ContactPage',
  },
  '/about': {
    title: 'About AutomateAI — Built for Growing Service Teams',
    description:
      'Learn how AutomateAI helps service businesses in India and worldwide turn daily conversations and appointments into organized growth.',
    canonicalPath: '/about',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'WebPage',
  },
  '/blog': {
    title: 'AutomateAI Journal — Guides on CRM & WhatsApp Automation',
    description:
      'Practical playbooks on WhatsApp Cloud API compliance, double-booking prevention, AI lead qualification, and measuring automation ROI.',
    canonicalPath: '/blog',
    robots: 'index, follow',
    ogType: 'article',
    schemaType: 'CollectionPage',
  },
  '/privacy': {
    title: 'Privacy Policy — Multi-Tenant Data Isolation | AutomateAI',
    description:
      'Read how AutomateAI protects multi-tenant business records, API credentials, and customer conversations with strict organization isolation.',
    canonicalPath: '/privacy',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'WebPage',
  },
  '/terms': {
    title: 'Terms & Conditions — Trial & Service Policy | AutomateAI',
    description:
      'Review AutomateAI subscription terms, 5-day free trial guidelines, 18% GST invoicing terms, and WhatsApp messaging compliance rules.',
    canonicalPath: '/terms',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'WebPage',
  },
  '/refund': {
    title: 'Refund Policy — Fair Cancellation & Billing | AutomateAI',
    description:
      'Learn about zero-charge 5-day trial cancellations and annual plan refund eligibility across Razorpay and Stripe payments.',
    canonicalPath: '/refund',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'WebPage',
  },
  '/cookies': {
    title: 'Cookie Policy — Essential Workspace Storage | AutomateAI',
    description:
      'Details on how AutomateAI uses essential session tokens and light or dark display preferences without third-party ad trackers.',
    canonicalPath: '/cookies',
    robots: 'index, follow',
    ogType: 'website',
    schemaType: 'WebPage',
  },
  '/auth': {
    title: 'Sign In or Start Free Trial | AutomateAI',
    description:
      'Sign in with email or Google to access your AutomateAI workspace, or create a new business account with a 5-day free trial.',
    canonicalPath: '/auth',
    robots: 'noindex, nofollow',
    ogType: 'website',
    schemaType: 'WebPage',
  },
  '/onboarding': {
    title: 'Workspace Setup Wizard | AutomateAI',
    description:
      'Complete your 5-step onboarding wizard to configure your business profile, goals, channels, and AI assistant.',
    canonicalPath: '/onboarding',
    robots: 'noindex, nofollow',
    ogType: 'website',
    schemaType: 'WebPage',
  },
};

export function getSeoMetaForPath(pathname: string): RouteSeoMeta {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (ROUTE_SEO_MAP[cleanPath]) {
    return ROUTE_SEO_MAP[cleanPath];
  }
  if (cleanPath.startsWith('/book/')) {
    return {
      title: 'Book an Appointment Online | AutomateAI',
      description:
        'Pick an open time slot synced directly to our calendar timezone with automatic conflict prevention.',
      canonicalPath: cleanPath,
      robots: 'noindex, nofollow',
      ogType: 'website',
      schemaType: 'WebPage',
    };
  }
  if (cleanPath.startsWith('/app') || cleanPath.startsWith('/admin')) {
    return {
      title: 'Business Workspace | AutomateAI',
      description:
        'Manage CRM leads, AI assistants, WhatsApp threads, appointments, and analytics inside AutomateAI.',
      canonicalPath: cleanPath,
      robots: 'noindex, nofollow',
      ogType: 'website',
      schemaType: 'WebPage',
    };
  }
  return {
    title: '404 — Page Not Found | AutomateAI',
    description:
      'The page you are looking for could not be found. Explore AutomateAI features, solutions, pricing, or help documentation.',
    canonicalPath: cleanPath,
    robots: 'noindex, nofollow',
    ogType: 'website',
    schemaType: 'WebPage',
  };
}

export function buildStructuredDataJson(meta: RouteSeoMeta, origin: string): Record<string, unknown> {
  const url = `${origin.replace(/\/$/, '')}${meta.canonicalPath}`;
  if (meta.schemaType === 'SoftwareApplication') {
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: SITE_NAME,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url,
      description: meta.description,
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'INR',
        lowPrice: '999',
        highPrice: '14999',
        offerCount: '4',
      },
    };
  }
  if (meta.schemaType === 'FAQPage') {
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      name: meta.title,
      url,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How does the 5-day free trial work?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Every new organization gets 5 days of full access to test AI chat, WhatsApp automation, CRM pipelines, and scheduling before picking a paid plan.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which payment methods are supported in India and globally?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Indian teams pay in INR via Razorpay with 18% GST invoices. International businesses can subscribe in USD via Stripe.',
          },
        },
      ],
    };
  }
  return {
    '@context': 'https://schema.org',
    '@type': meta.schemaType,
    name: meta.title,
    description: meta.description,
    url,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: origin,
    },
  };
}

export function buildSitemapXml(origin: string): string {
  const base = origin.replace(/\/$/, '');
  const urls = PUBLIC_SITEMAP_ROUTES.map(
    (entry) => `  <url>
    <loc>${base}${entry.path}</loc>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildRobotsTxt(origin: string): string {
  const base = origin.replace(/\/$/, '');
  return `User-agent: *
Allow: /
Disallow: /app
Disallow: /admin
Disallow: /onboarding
Disallow: /api/

Sitemap: ${base}/sitemap.xml
`;
}

export function getAllConfiguredSeoRoutes(): Record<string, RouteSeoMeta> {
  return ROUTE_SEO_MAP;
}
