import { useState } from 'react';
import { Calendar as CalIcon, Copy, Plus } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { hasAppointmentConflict } from '../../lib/analytics';
import type { AppointmentStatus } from '../../types/saas';

const STATUSES: AppointmentStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'No Show'];
const TIME_SLOTS = ['09:30', '10:30', '11:00', '12:00', '14:00', '15:30', '17:00'];

export function AppointmentsPage() {
  const { appointments, addAppointment, updateAppointmentStatus, organization, notify } = useApp();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [showBookModal, setShowBookModal] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceName, setServiceName] = useState('AI Automation Discovery Call');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [notes, setNotes] = useState('');

  const timezone = organization?.timezone || 'Asia/Kolkata';
  const publicBookingUrl = organization?.id
    ? `${window.location.origin}/book/${organization.id}`
    : `${window.location.origin}/book/workspace`;

  const inputClass =
    'w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white';

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.includes('@')) {
      notify('Customer name and valid email required', 'error');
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
        durationMinutes,
        timezone,
        status: 'Confirmed',
        notes,
      });
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setNotes('');
      setShowBookModal(false);
    } catch {
      // Double booking error already surfaced via notify
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">Appointments & Scheduling</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Timezone: {timezone} · Working hours: {organization?.workingHours || 'Mon–Sat, 09:30 – 18:30'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap ${
                view === 'list' ? 'btn-gradient-primary shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Schedule List
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap ${
                view === 'calendar' ? 'btn-gradient-primary shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              Slot Matrix
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(publicBookingUrl);
              notify('Public booking link copied', 'success', publicBookingUrl);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold surface-luxury text-slate-800 dark:text-slate-100 rounded-xl hover:border-blue-500/40"
          >
            <Copy className="w-3.5 h-3.5" /> Share Booking Link
          </button>

          <button
            type="button"
            onClick={() => setShowBookModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl"
          >
            <Plus className="w-3.5 h-3.5" /> Book Appointment
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="surface-luxury rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300">
              <tr>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Service</th>
                <th className="py-3 px-4 font-semibold">Date & Time</th>
                <th className="py-3 px-4 font-semibold">Duration</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                    No appointments scheduled yet. Click <span className="font-semibold text-slate-950 dark:text-white">Book Appointment</span> or share your public booking link to start scheduling.
                  </td>
                </tr>
              ) : (
                appointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-950 dark:text-white">{appt.customerName}</p>
                      <p className="text-slate-500 dark:text-slate-400">{appt.customerEmail}</p>
                    </td>
                    <td className="py-3 px-4">{appt.serviceName}</td>
                    <td className="py-3 px-4 font-mono tabular-nums">
                      {appt.date} · {appt.timeSlot} ({appt.timezone})
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums">{appt.durationMinutes} min</td>
                    <td className="py-3 px-4">
                      <select
                        aria-label={`Status for ${appt.customerName}`}
                        value={appt.status}
                        onChange={(e) => updateAppointmentStatus(appt.id, e.target.value as AppointmentStatus)}
                        className="px-2 py-1 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      >
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="surface-luxury rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
              <CalIcon className="w-4 h-4 text-blue-700 dark:text-sky-300" />
              <span>Available Time Slots for {date}</span>
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Inspect slots for date"
              className="px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {TIME_SLOTS.map((slot) => {
              const booked = hasAppointmentConflict(appointments, date, slot);
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={booked}
                  onClick={() => {
                    setTimeSlot(slot);
                    setShowBookModal(true);
                  }}
                  className={`p-3 rounded-xl border text-center font-mono text-xs transition-all ${
                    booked
                      ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      : 'sidebar-active-gradient text-blue-800 dark:text-sky-100 hover:brightness-95'
                  }`}
                >
                  <p className="font-semibold">{slot}</p>
                  <p className="mt-1">{booked ? 'Booked' : 'Available'}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showBookModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="border-gradient-frame rounded-2xl max-w-md w-full">
            <div className="surface-luxury rounded-[15px] p-6">
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">Book New Appointment</h3>
              <form onSubmit={handleBook} className="mt-4 space-y-3">
                <div>
                  <label htmlFor="ap-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Customer Name</label>
                  <input id="ap-name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputClass} required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ap-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Customer Email</label>
                    <input id="ap-email" type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className={inputClass} required />
                  </div>
                  <div>
                    <label htmlFor="ap-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Phone</label>
                    <input id="ap-phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label htmlFor="ap-svc" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Service</label>
                  <input id="ap-svc" value={serviceName} onChange={(e) => setServiceName(e.target.value)} className={inputClass} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="ap-date" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Date</label>
                    <input id="ap-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
                  </div>
                  <div>
                    <label htmlFor="ap-slot" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Time Slot</label>
                    <select id="ap-slot" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      {TIME_SLOTS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ap-dur" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Minutes</label>
                    <select id="ap-dur" value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="w-full px-2.5 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                      <option value={15}>15</option>
                      <option value={30}>30</option>
                      <option value={45}>45</option>
                      <option value={60}>60</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="ap-notes" className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Notes</label>
                  <textarea id="ap-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
                </div>
                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowBookModal(false)} className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                  <button type="submit" className="px-4 py-2 text-xs font-semibold btn-gradient-primary rounded-xl">Confirm Booking</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
