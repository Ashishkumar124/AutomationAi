import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { hasAppointmentConflict } from '../lib/analytics';

const PUBLIC_SLOTS = ['09:30', '10:30', '11:00', '12:00', '14:00', '15:30', '17:00'];

export function PublicBookingPage() {
  const { orgId } = useParams();
  const { organization, appointments, addAppointment, enterDemoMode, isDemoMode, user, notify } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceName, setServiceName] = useState('AI Automation Discovery Call');
  const [date, setDate] = useState('2026-12-05');
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [notes, setNotes] = useState('');
  const [booked, setBooked] = useState(false);

  const timezone = organization?.timezone || 'Asia/Kolkata';
  const orgLabel = organization?.name || (orgId === 'demo' ? 'Kiran Growth Studio' : 'AutomateAI Partner');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.includes('@')) {
      notify('Please enter your name and valid email', 'error');
      return;
    }
    if (hasAppointmentConflict(appointments, date, timeSlot)) {
      notify('That time slot is already booked', 'error', 'Please choose another available slot.');
      return;
    }

    if (!user && !isDemoMode && !organization) {
      enterDemoMode();
    }

    try {
      if (organization) {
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
      } else {
        notify('Consultation confirmed', 'success');
      }
      setBooked(true);
    } catch {
      // Conflict handled by addAppointment
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-12 px-6">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="font-display text-lg font-bold">
            AutomateAI
          </Link>
          <span className="text-xs text-slate-500">{timezone}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-sm">
          {booked ? (
            <div className="text-center py-6 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h1 className="font-display text-2xl font-bold">Consultation Booked</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Your 30-minute session with <span className="font-semibold">{orgLabel}</span> is confirmed for{' '}
                <span className="font-mono font-semibold">{date}</span> at{' '}
                <span className="font-mono font-semibold">{timeSlot}</span> ({timezone}).
              </p>
              <div className="pt-4">
                <Link
                  to="/"
                  className="inline-flex px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg"
                >
                  Return to AutomateAI
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <CalendarCheck className="w-4 h-4" />
                <span>Public Appointment Scheduling</span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold">Book with {orgLabel}</h1>
              <p className="mt-1 text-xs text-slate-500">
                Select an open slot. Double-booked times are automatically blocked.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pb-date" className="block text-xs font-medium mb-1">
                      Preferred Date
                    </label>
                    <input
                      id="pb-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="pb-service" className="block text-xs font-medium mb-1">
                      Service
                    </label>
                    <select
                      id="pb-service"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                    >
                      <option>AI Automation Discovery Call</option>
                      <option>WhatsApp Workflow Architecture</option>
                      <option>CRM & Pipeline Onboarding</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium mb-2">Available Time Slots ({timezone})</span>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {PUBLIC_SLOTS.map((slot) => {
                      const taken = hasAppointmentConflict(appointments, date, slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={taken}
                          onClick={() => setTimeSlot(slot)}
                          className={`py-2 px-3 rounded-lg border font-mono text-xs font-semibold ${
                            taken
                              ? 'bg-slate-100 dark:bg-slate-950 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                              : timeSlot === slot
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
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
                    <label htmlFor="pb-name" className="block text-xs font-medium mb-1">
                      Full Name
                    </label>
                    <input
                      id="pb-name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="pb-email" className="block text-xs font-medium mb-1">
                      Work Email
                    </label>
                    <input
                      id="pb-email"
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pb-phone" className="block text-xs font-medium mb-1">
                    WhatsApp / Phone Number
                  </label>
                  <input
                    id="pb-phone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98201 44510"
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                  />
                </div>

                <div>
                  <label htmlFor="pb-notes" className="block text-xs font-medium mb-1">
                    Agenda Notes
                  </label>
                  <textarea
                    id="pb-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What workflows would you like to automate?"
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Confirm {timeSlot} Slot
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
