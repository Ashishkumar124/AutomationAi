import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const GOALS_OPTIONS = [
  'Generate more leads',
  'Automate customer support',
  'Improve sales',
  'Manage appointments',
  'Automate WhatsApp',
  'Reduce manual work',
];

export function OnboardingWizard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, createOrganizationFromOnboarding, notify } = useApp();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [businessName, setBusinessName] = useState(searchParams.get('business') || 'Kiran Growth Studio');
  const [industry, setIndustry] = useState('Digital Marketing Agency');
  const [website, setWebsite] = useState('https://example.com');
  const [email, setEmail] = useState(searchParams.get('email') || user?.email || 'hello@company.com');
  const [phone, setPhone] = useState(searchParams.get('phone') || '+91 98201 44510');
  const [country, setCountry] = useState('India');
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  const [goals, setGoals] = useState<string[]>(['Generate more leads', 'Automate WhatsApp']);

  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>(['Website chatbot']);

  const [assistantName, setAssistantName] = useState('Aria');
  const [assistantPersonality, setAssistantPersonality] = useState('Helpful, clear, conversion-focused');
  const [assistantTone, setAssistantTone] = useState('Professional');
  const [assistantLanguage, setAssistantLanguage] = useState('English');
  const [businessDescription, setBusinessDescription] = useState(
    'We help customers book consultations, receive instant answers, and get timely follow-ups.'
  );
  const [welcomeMessage, setWelcomeMessage] = useState('Hi! Welcome to our workspace. How can I assist you today?');

  const toggleGoal = (goal: string) => {
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  };

  const toggleInt = (item: string) => {
    setSelectedIntegrations((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const handleFinish = async () => {
    if (!businessName.trim() || !email.trim()) {
      notify('Business name and email are required', 'error');
      setStep(1);
      return;
    }
    setSaving(true);
    try {
      await createOrganizationFromOnboarding({
        businessName,
        industry,
        website,
        email,
        phone,
        country,
        timezone,
        goals,
        assistantName,
        assistantPersonality,
        assistantTone,
        assistantLanguage,
        businessDescription,
        welcomeMessage,
      });
      navigate('/app');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <span className="font-display text-xl font-bold text-slate-900 dark:text-white">AutomateAI Setup</span>
          <span className="text-xs font-mono text-slate-500">Step {step} of 5</span>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-8">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full ${s <= step ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}
            />
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-sm">
          {step === 1 && (
            <div className="space-y-4">
              <h1 className="font-display text-xl font-bold">1. Business Information</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Tell us about your organization so your CRM, timezone, and tax billing initialize accurately.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="ob-name" className="block text-xs font-medium mb-1">Business Name</label>
                  <input id="ob-name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="ob-ind" className="block text-xs font-medium mb-1">Industry</label>
                  <select id="ob-ind" value={industry} onChange={(e) => setIndustry(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                    <option>Digital Marketing Agency</option>
                    <option>Real Estate</option>
                    <option>Clinics & Healthcare</option>
                    <option>Coaching Institutes</option>
                    <option>Small & Medium Business</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ob-web" className="block text-xs font-medium mb-1">Website</label>
                  <input id="ob-web" value={website} onChange={(e) => setWebsite(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="ob-email" className="block text-xs font-medium mb-1">Business Email</label>
                  <input id="ob-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="ob-phone" className="block text-xs font-medium mb-1">Phone Number</label>
                  <input id="ob-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="ob-country" className="block text-xs font-medium mb-1">Country</label>
                  <select id="ob-country" value={country} onChange={(e) => setCountry(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                    <option>India</option>
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>United Arab Emirates</option>
                    <option>Singapore</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ob-tz" className="block text-xs font-medium mb-1">Time Zone</label>
                  <select id="ob-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                    <option>Asia/Kolkata</option>
                    <option>America/New_York</option>
                    <option>Europe/London</option>
                    <option>Asia/Dubai</option>
                    <option>Asia/Singapore</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="font-display text-xl font-bold">2. Business Goals</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Select what you want to automate first. We will tailor your dashboard checklist around these priorities.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {GOALS_OPTIONS.map((g) => {
                  const selected = goals.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGoal(g)}
                      className={`p-3.5 text-left rounded-lg border text-sm font-medium flex items-center justify-between ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{g}</span>
                      {selected && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="font-display text-xl font-bold">3. Connect Integrations</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Choose the channels you plan to connect. You can configure API credentials in the Integrations Center at any time.
              </p>
              <div className="space-y-3 pt-2">
                {['WhatsApp Business', 'Google Calendar', 'Email provider (Resend / SMTP)', 'Website chatbot'].map((item) => {
                  const checked = selectedIntegrations.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInt(item)}
                      className={`w-full p-4 text-left rounded-lg border flex items-center justify-between ${
                        checked
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{item}</p>
                        <p className="text-xs text-slate-500 mt-0.5">Configure credentials later in Integrations Center</p>
                      </div>
                      <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {checked ? 'Selected' : 'Skip / Add later'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h1 className="font-display text-xl font-bold">4. Create Your AI Assistant</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Configure your first customer-facing AI assistant.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="ob-aname" className="block text-xs font-medium mb-1">Assistant Name</label>
                  <input id="ob-aname" value={assistantName} onChange={(e) => setAssistantName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="ob-alang" className="block text-xs font-medium mb-1">Language</label>
                  <select id="ob-alang" value={assistantLanguage} onChange={(e) => setAssistantLanguage(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                    <option>English</option>
                    <option>English & Hindi</option>
                    <option>Hindi</option>
                    <option>Spanish</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ob-apers" className="block text-xs font-medium mb-1">Personality</label>
                  <input id="ob-apers" value={assistantPersonality} onChange={(e) => setAssistantPersonality(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="ob-atone" className="block text-xs font-medium mb-1">Tone</label>
                  <select id="ob-atone" value={assistantTone} onChange={(e) => setAssistantTone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                    <option>Professional</option>
                    <option>Friendly</option>
                    <option>Consultative</option>
                    <option>Concise</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ob-adesc" className="block text-xs font-medium mb-1">Business Description / Knowledge</label>
                  <textarea id="ob-adesc" rows={3} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ob-awel" className="block text-xs font-medium mb-1">Welcome Message</label>
                  <input id="ob-awel" value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h1 className="font-display text-xl font-bold">5. Your Workspace is Ready</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Review your organization summary and launch your 5-day free trial.
              </p>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Organization</span><span className="font-medium">{businessName}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Industry</span><span className="font-medium">{industry}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Region & Timezone</span><span className="font-medium">{country} · {timezone}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">AI Assistant</span><span className="font-medium">{assistantName} ({assistantTone})</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Trial Status</span><span className="font-semibold text-emerald-600">5-Day Free Trial Included</span></div>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between pt-5 border-t border-slate-100 dark:border-slate-800">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
              >
                {saving ? 'Initializing Workspace...' : 'Launch Dashboard'} <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
