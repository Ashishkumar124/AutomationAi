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
  const [date, setDate] = useState('2026-12-04');
  const [timeSlot, setTimeSlot] = useState('11:00');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [notes, setNotes] = useState('');

  const timezone = organization?.timezone || 'Asia/Kolkata';
  const publicBookingUrl = `${window.location.origin}/book/${organization?.id || 'demo'}`;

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
          <h2 className="font-display text-xl font-bold">Appointments & Scheduling</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Timezone: {timezone} · Working hours: {organization?.workingHours || 'Mon–Sat, 09:30 – 18:30'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                view === 'list' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Schedule List
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                view === 'calendar' ? 'bg-white dark:bg-slate-800 shadow-sm' : 'text-slate-500'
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
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
          >
            <Copy className="w-3.5 h-3.5" /> Share Booking Link
          </button>

          <button
            type="button"
            onClick={() => setShowBookModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" /> Book Appointment
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500">
              <tr>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Service</th>
                <th className="py-3 px-4 font-semibold">Date & Time</th>
                <th className="py-3 px-4 font-semibold">Duration</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td className="py-3 px-4">
                    <p className="font-semibold">{appt.customerName}</p>
                    <p className="text-slate-500">{appt.customerEmail}</p>
                  </td>
                  <td className="py-3 px-4">{appt.serviceName}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">
                    {appt.date} · {appt.timeSlot} ({appt.timezone})
                  </td>
                  <td className="py-3 px-4 font-mono">{appt.durationMinutes} min</td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for ${appt.customerName}`}
                      value={appt.status}
                      onChange={(e) => updateAppointmentStatus(appt.id, e.target.value as AppointmentStatus)}
                      className="px-2 py-1 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                    >
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CalIcon className="w-4 h-4 text-indigo-600" />
              <span>Available Time Slots for {date}</span>
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Inspect slots for date"
              className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950"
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
                  className={`p-3 rounded-lg border text-center font-mono text-xs ${
                    booked
                      ? 'bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6">
            <h3 className="font-display text-lg font-bold">Book New Appointment</h3>
            <form onSubmit={handleBook} className="mt-4 space-y-3">
              <div>
                <label htmlFor="ap-name" className="block text-xs font-medium mb-1">Customer Name</label>
                <input id="ap-name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ap-email" className="block text-xs font-medium mb-1">Customer Email</label>
                  <input id="ap-email" type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" required />
                </div>
                <div>
                  <label htmlFor="ap-phone" className="block text-xs font-medium mb-1">Phone</label>
                  <input id="ap-phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
              </div>
              <div>
                <label htmlFor="ap-svc" className="block text-xs font-medium mb-1">Service</label>
                <input id="ap-svc" value={serviceName} onChange={(e) => setServiceName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="ap-date" className="block text-xs font-medium mb-1">Date</label>
                  <input id="ap-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
                </div>
                <div>
                  <label htmlFor="ap-slot" className="block text-xs font-medium mb-1">Time Slot</label>
                  <select id="ap-slot" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="w-full px-2.5 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                    {TIME_SLOTS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="ap-dur" className="block text-xs font-medium mb-1">Minutes</label>
                  <select id="ap-dur" value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="w-full px-2.5 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950">
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                    <option value={45}>45</option>
                    <option value={60}>60</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="ap-notes" className="block text-xs font-medium mb-1">Notes</label>
                <textarea id="ap-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowBookModal(false)} className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800">Cancel</button>
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg">Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
