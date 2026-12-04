import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { BrandMark } from '../components/BrandMark';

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
  const { user, authReady, organization, createOrganizationFromOnboarding, notify } = useApp();

  useEffect(() => {
    if (authReady && user?.emailVerified && organization) {
      navigate('/app', { replace: true });
    }
  }, [authReady, user, organization, navigate]);

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [businessName, setBusinessName] = useState(searchParams.get('business') || '');
  const [industry, setIndustry] = useState('Digital Marketing Agency');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState(searchParams.get('email') || user?.email || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [country, setCountry] = useState('India');
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  const [goals, setGoals] = useState<string[]>([]);
  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>([]);

  const [assistantName, setAssistantName] = useState('');
  const [assistantPersonality, setAssistantPersonality] = useState('');
  const [assistantTone, setAssistantTone] = useState('Professional');
  const [assistantLanguage, setAssistantLanguage] = useState('English');
  const [businessDescription, setBusinessDescription] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');

  const inputClass =
    'w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400';

  const toggleGoal = (goal: string) => {
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  };

  const toggleInt = (item: string) => {
    setSelectedIntegrations((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const handleNext = () => {
    if (step === 1 && (!businessName.trim() || !email.includes('@'))) {
      notify('Business name and valid business email are required', 'error');
      return;
    }
    if (step === 4 && !assistantName.trim()) {
      notify('Please enter a name for your AI assistant', 'error');
      return;
    }
    setStep((s) => s + 1);
  };

  const handleFinish = async () => {
    if (!businessName.trim() || !email.includes('@')) {
      notify('Business name and valid email are required', 'error');
      setStep(1);
      return;
    }
    if (!assistantName.trim()) {
      notify('Assistant name is required', 'error');
      setStep(4);
      return;
    }
    setSaving(true);
    try {
      await createOrganizationFromOnboarding({
        businessName: businessName.trim(),
        industry,
        website: website.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country,
        timezone,
        goals,
        assistantName: assistantName.trim(),
        assistantPersonality: assistantPersonality.trim() || 'Helpful and concise',
        assistantTone,
        assistantLanguage,
        businessDescription: businessDescription.trim(),
        welcomeMessage: welcomeMessage.trim() || `Hello! Welcome to ${businessName.trim()}. How can I help you today?`,
      });
      navigate('/app');
    } catch (err) {
      notify('Could not create workspace', 'error', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  if (authReady && (!user || !user.emailVerified)) {
    return (
      <div className="min-h-screen bg-luxury-hero-wash text-slate-900 dark:text-slate-100 flex items-center justify-center px-6 py-12">
        <div className="max-w-md w-full border-gradient-frame rounded-2xl">
          <div className="surface-luxury rounded-[15px] p-7 text-center space-y-4">
            <div className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-950 dark:text-white">
              <BrandMark className="w-6 h-6" />
              <span>AutomateAI Setup</span>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">Sign in required</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Please sign in with a verified account before creating your organization workspace.
            </p>
            <Link
              to={user && !user.emailVerified ? '/auth?verify=1' : '/auth?mode=signup'}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold btn-gradient-primary rounded-xl"
            >
              Go to Sign In <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-hero-wash text-slate-900 dark:text-slate-100 py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <span className="inline-flex items-center gap-2.5 font-display text-xl font-bold text-slate-950 dark:text-white">
            <BrandMark className="w-6 h-6" />
            <span>AutomateAI Setup</span>
          </span>
          <span className="text-xs font-mono text-blue-700 dark:text-sky-300 tabular-nums">Step {step} of 5</span>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-8">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step
                  ? 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700'
                  : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        <div className="border-gradient-frame rounded-2xl">
          <div className="surface-luxury rounded-[15px] p-6 sm:p-8">
            {step === 1 && (
              <div className="space-y-4">
                <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">1. Business Information</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Enter your organization details so your CRM, timezone, and tax billing initialize accurately.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label htmlFor="ob-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Business Name</label>
                    <input id="ob-name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Your company name" className={inputClass} required />
                  </div>
                  <div>
                    <label htmlFor="ob-ind" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Industry</label>
                    <select id="ob-ind" value={industry} onChange={(e) => setIndustry(e.target.value)} className={inputClass}>
                      <option>Digital Marketing Agency</option>
                      <option>Real Estate</option>
                      <option>Clinics & Healthcare</option>
                      <option>Coaching Institutes</option>
                      <option>Small & Medium Business</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-web" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Website</label>
                    <input id="ob-web" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourcompany.com" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="ob-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Business Email</label>
                    <input id="ob-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@yourcompany.com" className={inputClass} required />
                  </div>
                  <div>
                    <label htmlFor="ob-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Phone Number</label>
                    <input id="ob-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 90000 00000" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="ob-country" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Country</label>
                    <select id="ob-country" value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass}>
                      <option>India</option>
                      <option>United States</option>
                      <option>United Kingdom</option>
                      <option>United Arab Emirates</option>
                      <option>Singapore</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ob-tz" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Time Zone</label>
                    <select id="ob-tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputClass}>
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
                <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">2. Business Goals</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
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
                        className={`p-3.5 text-left rounded-xl border text-sm font-medium flex items-center justify-between transition-colors ${
                          selected
                            ? 'sidebar-active-gradient text-blue-700 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span>{g}</span>
                        {selected && <Check className="w-4 h-4 text-blue-600 dark:text-sky-300" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">3. Connect Integrations</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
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
                        className={`w-full p-4 text-left rounded-xl border flex items-center justify-between transition-colors ${
                          checked
                            ? 'sidebar-active-gradient text-blue-700 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold">{item}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Configure credentials later in Integrations Center</p>
                        </div>
                        <span className="text-xs font-semibold text-blue-700 dark:text-sky-300">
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
                <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">4. Create Your AI Assistant</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Configure your first customer-facing AI assistant.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label htmlFor="ob-aname" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Assistant Name</label>
                    <input id="ob-aname" value={assistantName} onChange={(e) => setAssistantName(e.target.value)} placeholder="e.g., Support Concierge" className={inputClass} required />
                  </div>
                  <div>
                    <label htmlFor="ob-alang" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Language</label>
                    <select id="ob-alang" value={assistantLanguage} onChange={(e) => setAssistantLanguage(e.target.value)} className={inputClass}>
                      <option>English</option>
                      <option>English & Hindi</option>
                      <option>Hindi</option>
                      <option>Spanish</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-apers" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Personality</label>
                    <input id="ob-apers" value={assistantPersonality} onChange={(e) => setAssistantPersonality(e.target.value)} placeholder="Helpful, clear, structured" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="ob-atone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Tone</label>
                    <select id="ob-atone" value={assistantTone} onChange={(e) => setAssistantTone(e.target.value)} className={inputClass}>
                      <option>Professional</option>
                      <option>Friendly</option>
                      <option>Consultative</option>
                      <option>Concise</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ob-adesc" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Business Description / Knowledge</label>
                    <textarea id="ob-adesc" rows={3} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} placeholder="Describe your services, pricing, and policies..." className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ob-awel" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Welcome Message</label>
                    <input id="ob-awel" value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} placeholder="Hello! How can we assist you today?" className={inputClass} />
                  </div>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h1 className="font-display text-xl font-bold text-slate-950 dark:text-white">5. Your Workspace is Ready</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Review your organization summary and launch your 5-day free trial.
                </p>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  <div className="py-2 flex justify-between"><span className="text-slate-500 dark:text-slate-400">Organization</span><span className="font-medium text-slate-950 dark:text-white">{businessName}</span></div>
                  <div className="py-2 flex justify-between"><span className="text-slate-500 dark:text-slate-400">Industry</span><span className="font-medium text-slate-950 dark:text-white">{industry}</span></div>
                  <div className="py-2 flex justify-between"><span className="text-slate-500 dark:text-slate-400">Region & Timezone</span><span className="font-medium text-slate-950 dark:text-white">{country} · {timezone}</span></div>
                  <div className="py-2 flex justify-between"><span className="text-slate-500 dark:text-slate-400">AI Assistant</span><span className="font-medium text-slate-950 dark:text-white">{assistantName} ({assistantTone})</span></div>
                  <div className="py-2 flex justify-between"><span className="text-slate-500 dark:text-slate-400">Trial Status</span><span className="font-semibold text-emerald-600 dark:text-emerald-400">5-Day Free Trial Included</span></div>
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between pt-5 border-t border-slate-200/80 dark:border-slate-800">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold btn-gradient-primary rounded-xl"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleFinish}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold btn-gradient-primary rounded-xl"
                >
                  {saving ? 'Initializing Workspace...' : 'Launch Dashboard'} <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
