import React, { useMemo, useState } from 'react';
import {
  Plane,
  Plus,
  Printer,
  FileSpreadsheet,
  Phone,
  MessageCircle,
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  UserCheck,
  CalendarClock,
  Ban,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import {
  FLIGHT_TYPES,
  buildWhatsAppUrl,
  exportTripsToExcel,
  printHtmlDocument,
  todayISO,
} from '../utils/helpers';
import type { FlightType, TripRecord } from '../types';
import { QuickModal } from './QuickModal';

const STATUS_STYLES: Record<TripRecord['status'], string> = {
  Scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
  'In Progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Delayed: 'bg-amber-50 text-amber-800 border-amber-300',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 border-red-200',
};

export const TripsTab: React.FC = () => {
  const {
    trips,
    users,
    currentUser,
    isManager,
    globalSearch,
    language,
    postponements,
    missingData,
    addTrip,
    updateTrip,
    completeTrip,
    assignTripStaff,
    addPostponementRequest,
    approvePostponement,
    rejectPostponement,
    notify,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [subView, setSubView] = useState<'schedule' | 'postponements'>('schedule');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // Modals
  const [newTripOpen, setNewTripOpen] = useState(false);
  const [summaryTrip, setSummaryTrip] = useState<TripRecord | null>(null);
  const [summaryText, setSummaryText] = useState('');
  const [postModalTrip, setPostModalTrip] = useState<TripRecord | null>(null);
  const [postOpenStandalone, setPostOpenStandalone] = useState(false);

  // New trip form
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [airline, setAirline] = useState('EgyptAir');
  const [origin, setOrigin] = useState('CAI');
  const [destination, setDestination] = useState('DXB');
  const [flightType, setFlightType] = useState<FlightType>('International');
  const [departureTime, setDepartureTime] = useState('18:00');
  const [gate, setGate] = useState('G10');
  const [notes, setNotes] = useState('');
  const [assignedStaffId, setAssignedStaffId] = useState(currentUser?.id || 'u2');

  // Postponement form
  const [pFlight, setPFlight] = useState('');
  const [pAirline, setPAirline] = useState('EgyptAir');
  const [pName, setPName] = useState('');
  const [pPhone, setPPhone] = useState('');
  const [pReason, setPReason] = useState('');
  const [pBy, setPBy] = useState<'Client' | 'Airline'>('Client');

  const query = globalSearch.trim().toLowerCase();

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => {
      if (!query && t.date !== selectedDate) return false;
      if (filterStatus !== 'All' && t.status !== filterStatus) return false;
      if (!query) return true;
      return (
        t.customerName.toLowerCase().includes(query) ||
        t.customerPhone.toLowerCase().includes(query) ||
        t.flightNumber.toLowerCase().includes(query) ||
        t.airline.toLowerCase().includes(query) ||
        t.staffName.toLowerCase().includes(query) ||
        t.flightType.toLowerCase().includes(query) ||
        t.notes.toLowerCase().includes(query) ||
        t.serviceSummary.toLowerCase().includes(query) ||
        (t.delayReason || '').toLowerCase().includes(query)
      );
    });
  }, [trips, selectedDate, filterStatus, query]);

  const matchedMissingData = useMemo(() => {
    if (!query) return [];
    return missingData.filter(
      (d) =>
        d.title.toLowerCase().includes(query) ||
        d.phone.toLowerCase().includes(query) ||
        d.reference.toLowerCase().includes(query) ||
        d.details.toLowerCase().includes(query)
    );
  }, [missingData, query]);

  const dayStats = useMemo(() => {
    const list = trips.filter((t) => t.date === selectedDate);
    return {
      total: list.length,
      active: list.filter((t) => t.status === 'Scheduled' || t.status === 'In Progress').length,
      delayed: list.filter((t) => t.status === 'Delayed').length,
      done: list.filter((t) => t.status === 'Completed').length,
      cancelled: list.filter((t) => t.status === 'Cancelled').length,
    };
  }, [trips, selectedDate]);

  const pendingPostponements = postponements.filter((p) => p.status === 'Pending');

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    const staff = users.find((u) => u.id === assignedStaffId) || currentUser;
    addTrip({
      date: selectedDate,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      flightNumber: flightNumber.trim().toUpperCase(),
      airline: airline.trim(),
      origin: origin.trim().toUpperCase(),
      destination: destination.trim().toUpperCase(),
      flightType,
      staffId: staff?.id || 'u1',
      staffName: staff?.name || 'Staff',
      departureTime,
      gate: gate.trim().toUpperCase(),
      status: 'Scheduled',
      serviceSummary: '',
      notes: notes.trim(),
      reminderSent: false,
      whatsappNotified: false,
    });
    setCustomerName('');
    setCustomerPhone('');
    setFlightNumber('');
    setNotes('');
    setNewTripOpen(false);
  };

  const handlePrintClient = (trip: TripRecord) => {
    printHtmlDocument(
      `Trip Manifest — ${trip.flightNumber}`,
      `
      <div class="card">
        <div class="grid">
          <div><div class="label">Customer</div><div class="val">${trip.customerName}</div></div>
          <div><div class="label">Phone</div><div class="val">${trip.customerPhone}</div></div>
          <div><div class="label">Flight</div><div class="val">${trip.airline} ${trip.flightNumber}</div></div>
          <div><div class="label">Route</div><div class="val">${trip.origin} → ${trip.destination}</div></div>
          <div><div class="label">Flight Type</div><div class="val">${trip.flightType}</div></div>
          <div><div class="label">Departure / Gate</div><div class="val">${trip.departureTime} • Gate ${trip.gate}</div></div>
          <div><div class="label">Assigned Staff</div><div class="val">${trip.staffName}</div></div>
          <div><div class="label">Status</div><div class="val"><span class="badge">${trip.status}</span></div></div>
        </div>
        ${trip.cancelledBy ? `<p style="color:#b91c1c;margin-top:10px"><strong>Cancelled by:</strong> ${trip.cancelledBy} on ${trip.cancelledAt}</p>` : ''}
        <p style="margin-top:12px"><strong>Notes:</strong> ${trip.notes || '—'}</p>
        <p><strong>Service Summary:</strong> ${trip.serviceSummary || 'Pending completion'}</p>
      </div>`
    );
  };

  const handlePrintDay = () => {
    const rows = filteredTrips
      .map(
        (t) => `<tr>
          <td>${t.departureTime}</td>
          <td><strong>${t.flightNumber}</strong><br/>${t.airline}</td>
          <td>${t.customerName}<br/>${t.customerPhone}</td>
          <td>${t.flightType}</td>
          <td>${t.staffName}</td>
          <td>${t.status}${t.cancelledBy ? `<br/><small>${t.cancelledBy}</small>` : ''}</td>
          <td>${t.serviceSummary || t.notes || '—'}</td>
        </tr>`
      )
      .join('');
    printHtmlDocument(
      `Daily Schedule Summary — ${selectedDate}`,
      `<p>Total Trips: <strong>${filteredTrips.length}</strong> | Active: ${dayStats.active} | Delayed: ${dayStats.delayed} | Completed: ${dayStats.done} | Cancelled: ${dayStats.cancelled}</p>
      <table>
        <thead><tr><th>Time</th><th>Flight</th><th>Customer</th><th>Type</th><th>Staff</th><th>Status</th><th>Summary / Notes</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="7">No trips for this date.</td></tr>'}</tbody>
      </table>`
    );
  };

  const openPostponeForTrip = (trip: TripRecord, by: 'Airline' | 'Client') => {
    setPostModalTrip(trip);
    setPFlight(trip.flightNumber);
    setPAirline(trip.airline);
    setPName(trip.customerName);
    setPPhone(trip.customerPhone);
    setPBy(by);
    setPReason(
      by === 'Airline'
        ? 'Airline postponed flight — customer notified via WhatsApp'
        : ''
    );
  };

  const handleSubmitPostponement = (e: React.FormEvent) => {
    e.preventDefault();
    addPostponementRequest({
      tripId: postModalTrip?.id,
      flightNumber: pFlight.trim().toUpperCase(),
      airline: pAirline.trim(),
      customerName: pName.trim(),
      customerPhone: pPhone.trim(),
      reason: pReason.trim(),
      requestedBy: pBy,
    });
    if (pBy === 'Airline' && pPhone.trim()) {
      const msg = `Dear ${pName}, your ${pAirline} flight ${pFlight} has been postponed. Reason: ${pReason}. CairoServce Now will keep you updated.`;
      window.open(buildWhatsAppUrl(pPhone, msg), '_blank');
      if (postModalTrip) updateTrip(postModalTrip.id, { whatsappNotified: true });
    }
    setPostModalTrip(null);
    setPostOpenStandalone(false);
    setSubView('postponements');
  };

  const handleSendDepartureReminder = (trip: TripRecord) => {
    updateTrip(trip.id, { reminderSent: true });
    notify(`⏰ Alert sent to ${trip.staffName} & reminder prepared for ${trip.customerName}!`, 'info');
  };

  return (
    <div className="space-y-4">
      {/* Sub-view Toggle */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubView('schedule')}
          className={`flex-1 rounded-2xl py-2.5 text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
            subView === 'schedule'
              ? 'bg-cairo-800 text-white shadow-soft'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          <Plane className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'الجدول اليومي' : 'Daily Schedule'}</span>
        </button>
        <button
          type="button"
          onClick={() => setSubView('postponements')}
          className={`flex-1 rounded-2xl py-2.5 text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
            subView === 'postponements'
              ? 'bg-amber-500 text-white shadow-soft'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          <CalendarClock className="w-3.5 h-3.5" />
          <span>
            {language === 'ar' ? 'التأجيل والإلغاء' : 'Postpone / Cancel'}
            {pendingPostponements.length > 0 && ` (${pendingPostponements.length})`}
          </span>
        </button>
      </div>

      {subView === 'schedule' ? (
        <>
          {/* Date & Export Toolbar */}
          <div className="rounded-3xl bg-white border border-slate-100 shadow-card p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-cairo-900"
                />
                <span className="text-[11px] font-bold text-slate-400">
                  {filteredTrips.length} trip(s)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setNewTripOpen(true)}
                className="rounded-xl bg-cairo-800 text-white px-3 py-2 text-xs font-extrabold flex items-center gap-1 shadow-soft hover:bg-cairo-700"
              >
                <Plus className="w-3.5 h-3.5" /> New Trip
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="rounded-2xl bg-cairo-50 p-2">
                <div className="text-base font-black text-cairo-900">{dayStats.total}</div>
                <div className="text-[10px] font-bold text-slate-500">Trips</div>
              </div>
              <div className="rounded-2xl bg-indigo-50 p-2">
                <div className="text-base font-black text-indigo-700">{dayStats.active}</div>
                <div className="text-[10px] font-bold text-slate-500">Active</div>
              </div>
              <div className="rounded-2xl bg-amber-50 p-2">
                <div className="text-base font-black text-amber-700">{dayStats.delayed}</div>
                <div className="text-[10px] font-bold text-slate-500">Delayed</div>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-2">
                <div className="text-base font-black text-emerald-700">{dayStats.done}</div>
                <div className="text-[10px] font-bold text-slate-500">Done</div>
              </div>
            </div>

            {/* Day Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handlePrintDay}
                className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 py-2 text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-cairo-700" />
                Print Daily Summary
              </button>
              <button
                type="button"
                onClick={() => {
                  exportTripsToExcel(filteredTrips, `CairoServce_${selectedDate}.xlsx`);
                  notify('Excel sheet exported successfully!', 'success');
                }}
                className="rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 py-2 text-[11px] font-bold text-emerald-800 flex items-center justify-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Export Excel (.xlsx)
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {['All', 'Scheduled', 'In Progress', 'Delayed', 'Completed', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  filterStatus === st
                    ? 'bg-cairo-800 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Search hits in Missing Data entries */}
          {matchedMissingData.length > 0 && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 space-y-1.5">
              <div className="text-[11px] font-extrabold text-cairo-900">
                📌 Saved Essential Records Matching &quot;{globalSearch}&quot;
              </div>
              {matchedMissingData.map((d) => (
                <div key={d.id} className="text-xs bg-white rounded-xl p-2 border border-sky-100">
                  <strong>{d.title}</strong> ({d.reference}) • 📞 {d.phone}
                  <div className="text-[11px] text-slate-500">{d.details}</div>
                </div>
              ))}
            </div>
          )}

          {/* Trips List */}
          <div className="space-y-3">
            {filteredTrips.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <Plane className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <div className="text-sm font-bold text-slate-600">No trips found</div>
                <p className="text-xs text-slate-400 mt-1">
                  Try another search or add a new trip to this day&apos;s schedule.
                </p>
              </div>
            ) : (
              filteredTrips.map((trip) => (
                <article
                  key={trip.id}
                  className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-3"
                >
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-cairo-50 text-cairo-800 flex items-center justify-center shrink-0">
                        <Plane className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-black text-cairo-900">{trip.flightNumber}</span>
                          <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                            {trip.flightType}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {trip.airline} • {trip.origin} → {trip.destination} • Gate <strong>{trip.gate}</strong>
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${STATUS_STYLES[trip.status]}`}
                    >
                      {trip.status}
                    </span>
                  </div>

                  {/* Customer & Schedule Details */}
                  <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-3 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Customer</div>
                      <div className="font-bold text-slate-800 truncate">{trip.customerName}</div>
                      <div className="text-[11px] text-cairo-700 font-semibold">{trip.customerPhone}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Departure</div>
                      <div className="font-bold text-slate-800 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cairo-600" />
                        {trip.departureTime} ({trip.date})
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">
                        👤 {trip.staffName}
                      </div>
                    </div>
                  </div>

                  {/* Manager Assign Control */}
                  {isManager && trip.status !== 'Cancelled' && (
                    <div className="flex items-center gap-2 text-[11px]">
                      <UserCheck className="w-3.5 h-3.5 text-cairo-700 shrink-0" />
                      <span className="font-bold text-slate-500 shrink-0">Assign staff:</span>
                      <select
                        value={trip.staffId}
                        onChange={(e) => assignTripStaff(trip.id, e.target.value)}
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-cairo-900"
                      >
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} ({u.workLocation})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Notes / Delay / Cancelled banner */}
                  {trip.delayReason && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span><strong>Delay:</strong> {trip.delayReason}</span>
                    </div>
                  )}
                  {trip.cancelledBy && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-[11px] text-red-800 flex items-start gap-1.5">
                      <Ban className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>Cancelled</strong> by {trip.cancelledBy} on {trip.cancelledAt}
                      </span>
                    </div>
                  )}
                  {trip.notes && (
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      📝 {trip.notes}
                    </p>
                  )}
                  {trip.serviceSummary && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] text-emerald-900">
                      ✅ <strong>Summary:</strong> {trip.serviceSummary}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="grid grid-cols-4 gap-1.5">
                    <a
                      href={`tel:${trip.customerPhone}`}
                      className="rounded-xl bg-sky-50 hover:bg-sky-100 text-cairo-800 py-2 text-[10px] font-bold flex flex-col items-center gap-0.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call
                    </a>
                    <a
                      href={buildWhatsAppUrl(
                        trip.customerPhone,
                        `Hello ${trip.customerName}, regarding your ${trip.airline} flight ${trip.flightNumber} departing at ${trip.departureTime} (Gate ${trip.gate}). — CairoServce Now`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => updateTrip(trip.id, { whatsappNotified: true })}
                      className="rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 py-2 text-[10px] font-bold flex flex-col items-center gap-0.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => handleSendDepartureReminder(trip)}
                      className="rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 py-2 text-[10px] font-bold flex flex-col items-center gap-0.5"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      {trip.reminderSent ? 'Reminded' : 'Remind'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintClient(trip)}
                      className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 text-[10px] font-bold flex flex-col items-center gap-0.5"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Manifest
                    </button>
                  </div>

                  {/* Secondary Row */}
                  <div className="flex gap-1.5 pt-1">
                    {trip.status !== 'Completed' && trip.status !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSummaryTrip(trip);
                          setSummaryText(trip.serviceSummary || '');
                        }}
                        className="flex-1 rounded-xl bg-cairo-800 text-white py-2 text-[11px] font-bold flex items-center justify-center gap-1 hover:bg-cairo-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Complete & Summary
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openPostponeForTrip(trip, 'Airline')}
                      className="rounded-xl border border-amber-300 bg-amber-50 text-amber-900 px-2.5 py-2 text-[11px] font-bold"
                    >
                      Delay
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportTripsToExcel([trip], `Trip_${trip.flightNumber.replace(/\s+/g, '')}.xlsx`);
                        notify('Client trip exported to Excel!', 'success');
                      }}
                      className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-2.5 py-2 text-[11px] font-bold"
                      title="Export client Excel"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </>
      ) : (
        /* Postponement & Cancellation Workflow */
        <div className="space-y-3">
          <div className="rounded-3xl bg-amber-50 border border-amber-200 p-4 space-y-2">
            <h3 className="text-sm font-extrabold text-amber-950">
              Flight Postponement & Cancellation Center
            </h3>
            <p className="text-[11px] text-amber-900/80 leading-relaxed">
              • <strong>Airline delay:</strong> Notify the client automatically via WhatsApp with name & phone.<br />
              • <strong>Client personal request:</strong> Logged for General/Direct Manager approval. Approved entries are marked <strong>Cancelled</strong> with the manager&apos;s name & date.
            </p>
            <button
              type="button"
              onClick={() => {
                setPostModalTrip(null);
                setPFlight('');
                setPAirline('EgyptAir');
                setPName('');
                setPPhone('');
                setPReason('');
                setPBy('Client');
                setPostOpenStandalone(true);
              }}
              className="w-full rounded-2xl bg-amber-600 text-white py-2.5 text-xs font-extrabold shadow-soft"
            >
              + New Personal Postponement Request
            </button>
          </div>

          {postponements.map((p) => (
            <div
              key={p.id}
              className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-black text-cairo-900">
                    {p.airline} {p.flightNumber}
                  </div>
                  <div className="text-xs font-bold text-slate-700">{p.customerName}</div>
                  <div className="text-[11px] text-cairo-700">📞 {p.customerPhone}</div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    p.status === 'Cancelled'
                      ? 'bg-red-100 text-red-700'
                      : p.status === 'Rejected'
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 bg-slate-50 rounded-xl p-2.5">
                <strong>Requested by:</strong> {p.requestedBy} • {p.createdAt}
                <div className="mt-1">{p.reason}</div>
              </div>
              {p.resolvedByManager && (
                <div className="text-[11px] font-bold text-red-700">
                  {p.status} by {p.resolvedByManager} on {p.resolvedAt}
                </div>
              )}
              <div className="flex gap-2">
                <a
                  href={buildWhatsAppUrl(
                    p.customerPhone,
                    `Dear ${p.customerName}, update on your flight ${p.airline} ${p.flightNumber}: Status is ${p.status}. ${p.reason}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 py-2 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Client
                </a>
                {p.status === 'Pending' && isManager && (
                  <>
                    <button
                      type="button"
                      onClick={() => approvePostponement(p.id)}
                      className="rounded-xl bg-red-600 text-white px-3 py-2 text-[11px] font-bold"
                    >
                      Approve Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectPostponement(p.id)}
                      className="rounded-xl bg-slate-200 text-slate-700 px-3 py-2 text-[11px] font-bold"
                    >
                      Decline
                    </button>
                  </>
                )}
              </div>
              {p.status === 'Pending' && !isManager && (
                <p className="text-[10px] text-slate-400">
                  Waiting for General / Direct Manager approval to mark Cancelled.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New Trip Modal */}
      <QuickModal
        open={newTripOpen}
        onClose={() => setNewTripOpen(false)}
        title="✈️ Add New Trip"
        subtitle={`Daily Schedule • ${selectedDate}`}
      >
        <form onSubmit={handleAddTrip} className="space-y-3">
          <input
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer Name *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <input
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="Customer Phone Number *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              value={flightNumber}
              onChange={(e) => setFlightNumber(e.target.value)}
              placeholder="Flight # (MS 777) *"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
            <input
              required
              value={airline}
              onChange={(e) => setAirline(e.target.value)}
              placeholder="Airline *"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="From (CAI)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="To (DXB)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              value={gate}
              onChange={(e) => setGate(e.target.value)}
              placeholder="Gate"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={flightType}
              onChange={(e) => setFlightType(e.target.value as FlightType)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold"
            >
              {FLIGHT_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
            <input
              type="time"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
            />
          </div>
          <select
            value={assignedStaffId}
            onChange={(e) => setAssignedStaffId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                Staff: {u.name} — {u.workLocation}
              </option>
            ))}
          </select>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Special notes (wheelchair, VIP escort, customs...)"
            className="w-full rounded-xl border border-slate-200 p-3 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold shadow-btn"
          >
            Save Trip to Schedule
          </button>
        </form>
      </QuickModal>

      {/* Completion Summary Modal */}
      <QuickModal
        open={Boolean(summaryTrip)}
        onClose={() => setSummaryTrip(null)}
        title="Complete Service & Summary"
        subtitle={summaryTrip ? `${summaryTrip.flightNumber} • ${summaryTrip.customerName}` : ''}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (summaryTrip) completeTrip(summaryTrip.id, summaryText.trim());
            setSummaryTrip(null);
          }}
          className="space-y-3"
        >
          <textarea
            rows={4}
            required
            value={summaryText}
            onChange={(e) => setSummaryText(e.target.value)}
            placeholder="Enter a brief summary of the customer interaction, baggage, boarding, or follow-up notes..."
            className="w-full rounded-2xl border border-slate-200 p-3 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-emerald-600 text-white py-3 text-sm font-extrabold"
          >
            Save Summary & Mark Completed
          </button>
        </form>
      </QuickModal>

      {/* Postponement Modal (Airline delay OR Personal request) */}
      <QuickModal
        open={Boolean(postModalTrip) || postOpenStandalone}
        onClose={() => {
          setPostModalTrip(null);
          setPostOpenStandalone(false);
        }}
        title="Postponement / Delay Notification"
        subtitle="WhatsApp auto-prep for airline delay or manager review for personal request"
      >
        <form onSubmit={handleSubmitPostponement} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(['Airline', 'Client'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setPBy(opt)}
                className={`rounded-xl py-2 text-xs font-extrabold border ${
                  pBy === opt
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {opt === 'Airline' ? '✈️ Airline Delay' : '👤 Client Request'}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              value={pFlight}
              onChange={(e) => setPFlight(e.target.value)}
              placeholder="Flight # *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              value={pAirline}
              onChange={(e) => setPAirline(e.target.value)}
              placeholder="Airline *"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <input
            required
            value={pName}
            onChange={(e) => setPName(e.target.value)}
            placeholder="Client Name *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            required
            value={pPhone}
            onChange={(e) => setPPhone(e.target.value)}
            placeholder="Client Phone (for WhatsApp) *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            required
            value={pReason}
            onChange={(e) => setPReason(e.target.value)}
            placeholder="Reason for postponement / delay..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-amber-600 text-white py-3 text-sm font-extrabold"
          >
            {pBy === 'Airline'
              ? 'Save & Notify Client via WhatsApp'
              : 'Send Request to Manager'}
          </button>
        </form>
      </QuickModal>
    </div>
  );
};
