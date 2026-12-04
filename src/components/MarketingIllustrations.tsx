import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';

export type WorkflowStepId = 'capture' | 'qualify' | 'convert';

export function WorkflowDiagramSvg({ activeStep }: { activeStep: WorkflowStepId }) {
  const stepIndex = activeStep === 'capture' ? 0 : activeStep === 'qualify' ? 1 : 2;
  const nodes = [
    { title: '1. Capture', subtitle: 'WhatsApp · Web Chat · Ads' },
    { title: '2. Qualify', subtitle: 'AI Reads Docs & Replies' },
    { title: '3. Convert', subtitle: 'Books Slot & Syncs CRM' },
  ];

  return (
    <div
      className="rounded-xl bg-[#F8F7F4] dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4"
      role="img"
      aria-label={`Visual automation workflow diagram showing step ${stepIndex + 1} active: ${nodes[stepIndex].title}`}
    >
      <svg
        viewBox="0 0 640 132"
        className="w-full h-auto"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="wfActiveFill" x1="0" y1="0" x2="200" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>
        </defs>

        <path
          d="M186 66H226"
          stroke={stepIndex >= 1 ? '#2563EB' : '#94A3B8'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <path
          d="M220 60L228 66L220 72"
          stroke={stepIndex >= 1 ? '#2563EB' : '#94A3B8'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M412 66H452"
          stroke={stepIndex === 2 ? '#2563EB' : '#94A3B8'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <path
          d="M446 60L454 66L446 72"
          stroke={stepIndex === 2 ? '#2563EB' : '#94A3B8'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {nodes.map((node, idx) => {
          const x = idx * 226;
          const isActive = idx === stepIndex;
          return (
            <g key={node.title} transform={`translate(${x}, 18)`}>
              <rect
                x="0"
                y="0"
                width="186"
                height="96"
                rx="14"
                fill={isActive ? 'url(#wfActiveFill)' : '#FFFFFF'}
                stroke={isActive ? '#1D4ED8' : '#CBD5E1'}
                strokeWidth="1.5"
              />
              <rect
                x="14"
                y="14"
                width="26"
                height="26"
                rx="7"
                fill={isActive ? 'rgba(255,255,255,0.18)' : '#EFF6FF'}
              />
              <text
                x="27"
                y="31"
                textAnchor="middle"
                fill={isActive ? '#FFFFFF' : '#1D4ED8'}
                fontSize="12"
                fontWeight="700"
                fontFamily="monospace"
              >
                0{idx + 1}
              </text>
              <text
                x="48"
                y="31"
                fill={isActive ? '#FFFFFF' : '#0F172A'}
                fontSize="13.5"
                fontWeight="700"
                fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
              >
                {node.title.replace(/^\d+\.\s*/, '')}
              </text>
              <text
                x="14"
                y="64"
                fill={isActive ? '#E0E7FF' : '#475569'}
                fontSize="11"
                fontFamily="DM Sans, system-ui, sans-serif"
              >
                {node.subtitle}
              </text>
              <rect
                x="14"
                y="76"
                width={isActive ? 112 : 68}
                height="6"
                rx="3"
                fill={isActive ? '#93C5FD' : '#E2E8F0'}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export type EngineDiagramKind =
  | 'support'
  | 'whatsapp'
  | 'leads'
  | 'email'
  | 'calendar'
  | 'followup'
  | 'crm'
  | 'analytics';

export function EngineMiniIllustration({ kind }: { kind: EngineDiagramKind }) {
  if (kind === 'support') {
    return (
      <svg viewBox="0 0 280 84" className="w-full h-20 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
        {/* Customer question + AI doc reply + Human escalation */}
        <rect x="14" y="13" width="128" height="24" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
        <circle cx="27" cy="25" r="5" fill="#DBEAFE" />
        <rect x="38" y="22" width="84" height="6" rx="3" fill="#64748B" />
        <rect x="86" y="45" width="180" height="26" rx="8" fill="#1D4ED8" />
        <rect x="98" y="55" width="112" height="6" rx="3" fill="#FFFFFF" />
        <circle cx="246" cy="58" r="6" fill="#34D399" />
        <path d="M243.5 58L245.5 60L249 56" stroke="#064E3B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'whatsapp') {
    return (
      <svg viewBox="0 0 280 84" className="w-full h-20 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
        <rect x="14" y="14" width="76" height="56" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
        <circle cx="52" cy="34" r="10" fill="#DCFCE7" />
        <path d="M48 34L51 37L57 31" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="28" y="52" width="48" height="6" rx="3" fill="#CBD5E1" />
        <path d="M96 42H118" stroke="#2563EB" strokeWidth="2" strokeDasharray="3 3" />
        <rect x="124" y="18" width="142" height="48" rx="10" fill="#FFFFFF" stroke="#BFDBFE" />
        <rect x="136" y="29" width="86" height="6" rx="3" fill="#1D4ED8" />
        <rect x="136" y="42" width="110" height="6" rx="3" fill="#94A3B8" />
        <path d="M242 52L245 55L251 49" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'leads') {
    return (
      <svg viewBox="0 0 240 68" className="w-full h-16 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
        {/* Three omnichannel inputs converging into a single lead box */}
        <rect x="14" y="11" width="52" height="12" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
        <rect x="14" y="28" width="52" height="12" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
        <rect x="14" y="45" width="52" height="12" rx="4" fill="#FFFFFF" stroke="#CBD5E1" />
        <path d="M68 17L96 34M68 34H96M68 51L96 34" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" />
        <rect x="100" y="15" width="126" height="38" rx="9" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
        <circle cx="118" cy="34" r="8" fill="#DBEAFE" />
        <rect x="134" y="27" width="66" height="5" rx="2.5" fill="#0F172A" />
        <rect x="134" y="37" width="44" height="5" rx="2.5" fill="#10B981" />
      </svg>
    );
  }
  if (kind === 'email') {
    return (
      <svg viewBox="0 0 240 68" className="w-full h-16 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
        <rect x="16" y="12" width="144" height="44" rx="9" fill="#FFFFFF" stroke="#CBD5E1" />
        <path d="M24 22L88 38L152 22" stroke="#2563EB" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="28" y="42" width="58" height="4" rx="2" fill="#94A3B8" />
        <path d="M168 34H192" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
        <rect x="196" y="21" width="28" height="26" rx="7" fill="#1D4ED8" />
        <path d="M205 34L209 38L216 30" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'calendar') {
    return (
      <svg viewBox="0 0 240 68" className="w-full h-16 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
        <rect x="14" y="14" width="60" height="40" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="26" y="25" width="36" height="5" rx="2.5" fill="#94A3B8" />
        <rect x="26" y="36" width="24" height="5" rx="2.5" fill="#CBD5E1" />
        <rect x="88" y="14" width="64" height="40" rx="8" fill="#1D4ED8" />
        <rect x="100" y="25" width="40" height="5" rx="2.5" fill="#FFFFFF" />
        <rect x="100" y="36" width="28" height="5" rx="2.5" fill="#93C5FD" />
        <rect x="166" y="14" width="60" height="40" rx="8" fill="#FEF2F2" stroke="#FECACA" />
        <path d="M190 28L202 40M202 28L190 40" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'followup') {
    return (
      <svg viewBox="0 0 240 68" className="w-full h-16 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
        <circle cx="42" cy="34" r="18" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.75" />
        <path d="M42 25V34L48 38" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M68 34H106" stroke="#2563EB" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="114" y="16" width="112" height="36" rx="9" fill="#FFFFFF" stroke="#CBD5E1" />
        <rect x="126" y="26" width="70" height="5" rx="2.5" fill="#0F172A" />
        <rect x="126" y="36" width="48" height="5" rx="2.5" fill="#2563EB" />
      </svg>
    );
  }
  if (kind === 'crm') {
    return (
      <svg viewBox="0 0 240 68" className="w-full h-16 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
        <rect x="14" y="14" width="64" height="40" rx="7" fill="#FFFFFF" stroke="#E2E8F0" />
        <rect x="22" y="22" width="48" height="8" rx="3" fill="#DBEAFE" />
        <rect x="22" y="35" width="36" height="8" rx="3" fill="#F1F5F9" />
        <rect x="88" y="14" width="64" height="40" rx="7" fill="#FFFFFF" stroke="#BFDBFE" />
        <rect x="96" y="22" width="48" height="8" rx="3" fill="#2563EB" />
        <rect x="96" y="35" width="40" height="8" rx="3" fill="#E0E7FF" />
        <rect x="162" y="14" width="64" height="40" rx="7" fill="#FFFFFF" stroke="#A7F3D0" />
        <rect x="170" y="22" width="48" height="8" rx="3" fill="#10B981" />
        <rect x="170" y="35" width="32" height="8" rx="3" fill="#D1FAE5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 68" className="w-full h-16 rounded-xl bg-[#F8F7F4] dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800" fill="none" aria-hidden="true">
      <rect x="18" y="38" width="16" height="16" rx="3" fill="#DBEAFE" />
      <rect x="44" y="30" width="16" height="24" rx="3" fill="#93C5FD" />
      <rect x="70" y="22" width="16" height="32" rx="3" fill="#2563EB" />
      <path d="M104 46L138 34L172 38L216 18" stroke="#1D4ED8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="216" cy="18" r="4.5" fill="#10B981" />
    </svg>
  );
}

export function StepProcessVisual({ stepNumber }: { stepNumber: 1 | 2 | 3 }) {
  if (stepNumber === 1) {
    return (
      <svg viewBox="0 0 64 40" className="w-16 h-10 mb-3" fill="none" aria-hidden="true">
        <rect x="2" y="8" width="22" height="24" rx="6" fill="rgba(255,255,255,0.12)" stroke="rgba(147,197,253,0.45)" />
        <rect x="40" y="8" width="22" height="24" rx="6" fill="rgba(255,255,255,0.12)" stroke="rgba(147,197,253,0.45)" />
        <path d="M24 20H40" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="20" r="3" fill="#38BDF8" />
      </svg>
    );
  }
  if (stepNumber === 2) {
    return (
      <svg viewBox="0 0 64 40" className="w-16 h-10 mb-3" fill="none" aria-hidden="true">
        <rect x="4" y="6" width="56" height="28" rx="7" fill="rgba(255,255,255,0.12)" stroke="rgba(147,197,253,0.45)" />
        <rect x="12" y="13" width="28" height="4" rx="2" fill="#93C5FD" />
        <rect x="12" y="22" width="40" height="4" rx="2" fill="rgba(255,255,255,0.5)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 40" className="w-16 h-10 mb-3" fill="none" aria-hidden="true">
      <path d="M8 30L24 18L36 24L56 10" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="56" cy="10" r="4" fill="#34D399" />
    </svg>
  );
}

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items, idPrefix = 'faq' }: { items: FaqItem[]; idPrefix?: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${idPrefix}-panel-${idx}`;
        const buttonId = `${idPrefix}-btn-${idx}`;

        return (
          <div
            key={item.q}
            className="surface-luxury rounded-2xl overflow-hidden transition-colors"
          >
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full px-5 py-4 min-h-[52px] text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              <span className="font-display text-sm sm:text-base font-semibold text-slate-950 dark:text-white">
                {item.q}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                  isOpen ? 'rotate-180 text-blue-600 dark:text-sky-300' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="px-5 pb-4 pt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/80"
              >
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function InfoTooltip({ label, tip }: { label: string; tip: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        aria-label={label}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <Info className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 rounded-xl bg-slate-900 text-white text-xs leading-relaxed shadow-xl z-30 border border-slate-700"
        >
          {tip}
        </span>
      )}
    </span>
  );
}
