import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { hasAppointmentConflict } from '../lib/analytics';
import { BrandMark } from '../components/BrandMark';

const PUBLIC_SLOTS = ['09:30', '10:30', '11:00', '12:00', '14:00', '15:30', '17:00'];

export function PublicBookingPage() {
  const { orgId } = useParams();
  const { organization, appointments, addAppointment, notify } = useApp();

  const todayIso = new Date().toISOString().slice(0, 10);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceName, setServiceName] = useState('AI Automation Discovery Call');
  const [date, setDate] = useState(todayIso);
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [notes, setNotes] = useState('');
  const [booked, setBooked] = useState(false);

  const timezone = organization?.timezone || 'Asia/Kolkata';
  const orgLabel = organization?.name || (orgId ? `Organization ${orgId}` : 'AutomateAI Workspace');
  const inputClass =
    'w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.includes('@')) {
      notify('Please enter your name and valid email', 'error');
      return;
    }
    if (!organization) {
      notify('Workspace session required', 'error', 'Sign in to an active workspace to persist bookings.');
      return;
    }
    if (hasAppointmentConflict(appointments, date, timeSlot)) {
      notify('That time slot is already booked', 'error', 'Please choose another available slot.');
      return;
    }

    try {
      await addAppointment({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        serviceName,
        date,
        timeSlot,
        durationMinutes: 30,
        timezone,
        status: 'Confirmed',
        notes,
      });
      setBooked(true);
    } catch {
      // Conflict handled by addAppointment
    }
  };

  return (
    <div className="min-h-screen bg-luxury-hero-wash text-slate-900 dark:text-slate-100 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="inline-flex items-center gap-2 font-display text-lg font-bold text-slate-950 dark:text-white">
            <BrandMark className="w-6 h-6" />
            <span>AutomateAI</span>
          </Link>
          <span className="text-xs text-blue-700 dark:text-sky-300 font-mono">{timezone}</span>
        </div>

        <div className="border-gradient-frame rounded-2xl">
          <div className="surface-luxury rounded-[15px] p-6 sm:p-8">
            {booked ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">Consultation Booked</h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Your 30-minute session with <span className="font-semibold text-slate-950 dark:text-white">{orgLabel}</span> is confirmed for{' '}
                  <span className="font-mono font-semibold text-blue-700 dark:text-sky-300">{date}</span> at{' '}
                  <span className="font-mono font-semibold text-blue-700 dark:text-sky-300">{timeSlot}</span> ({timezone}).
                </p>
                <div className="pt-4">
                  <Link
                    to="/"
                    className="inline-flex px-5 py-2.5 text-xs font-semibold btn-gradient-primary rounded-xl"
                  >
                    Return to AutomateAI
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-sky-300">
                  <CalendarCheck className="w-4 h-4" />
                  <span>Public Appointment Scheduling</span>
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white">Book with {orgLabel}</h1>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Select an open slot. Double-booked times are automatically blocked.
                </p>

                {!organization && (
                  <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-500/35 text-xs text-amber-800 dark:text-amber-200">
                    Sign in to an organization workspace to sync live slot availability and persist bookings.
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pb-date" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                        Preferred Date
                      </label>
                      <input
                        id="pb-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="pb-service" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                        Service
                      </label>
                      <select
                        id="pb-service"
                        value={serviceName}
                        onChange={(e) => setServiceName(e.target.value)}
                        className={inputClass}
                      >
                        <option>AI Automation Discovery Call</option>
                        <option>WhatsApp Workflow Architecture</option>
                        <option>CRM & Pipeline Onboarding</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-2">Available Time Slots ({timezone})</span>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {PUBLIC_SLOTS.map((slot) => {
                        const taken = hasAppointmentConflict(appointments, date, slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={taken}
                            onClick={() => setTimeSlot(slot)}
                            className={`py-2 px-3 rounded-xl border font-mono text-xs font-semibold transition-all ${
                              taken
                                ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                                : timeSlot === slot
                                ? 'btn-gradient-primary border-transparent text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500'
                            }`}
                          >
                            {slot} {taken ? '(Busy)' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pb-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                        Full Name
                      </label>
                      <input
                        id="pb-name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your name"
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="pb-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                        Work Email
                      </label>
                      <input
                        id="pb-email"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@company.com"
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pb-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      WhatsApp / Phone Number
                    </label>
                    <input
                      id="pb-phone"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 90000 00000"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="pb-notes" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">
                      Agenda Notes
                    </label>
                    <textarea
                      id="pb-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="What workflows would you like to automate?"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 text-sm font-semibold btn-gradient-primary rounded-xl"
                  >
                    Confirm {timeSlot} Slot
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
