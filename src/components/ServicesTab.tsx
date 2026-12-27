import React, { useState } from 'react';
import {
  Plane,
  Landmark,
  Ambulance,
  HeartHandshake,
  Building2,
  Database,
  Phone,
  MessageCircle,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { AIRPORT_FACILITIES, GOVERNMENT_BANKS } from '../data/seed';
import { buildWhatsAppUrl } from '../utils/helpers';
import type { MissingDataEntry, SpecialServiceRequest } from '../types';
import { QuickModal } from './QuickModal';

export const ServicesTab: React.FC = () => {
  const {
    trackedFlights,
    advanceFlightProgress,
    addTrackedFlight,
    services,
    addSpecialService,
    updateServiceStatus,
    missingData,
    addMissingData,
  } = useApp();

  const [section, setSection] = useState<'tracker' | 'banks' | 'assist' | 'facilities' | 'missing'>('tracker');
  const [selectedFacility, setSelectedFacility] = useState<string>(AIRPORT_FACILITIES[0].id);

  // Assistance modal
  const [assistOpen, setAssistOpen] = useState(false);
  const [srvType, setSrvType] = useState<SpecialServiceRequest['serviceType']>('Elderly Assistance');
  const [srvName, setSrvName] = useState('');
  const [srvFlight, setSrvFlight] = useState('');
  const [srvLoc, setSrvLoc] = useState('Terminal 3 Gate ');
  const [srvPhone, setSrvPhone] = useState('');
  const [srvDetails, setSrvDetails] = useState('');

  // Track flight modal
  const [fltOpen, setFltOpen] = useState(false);
  const [fNo, setFNo] = useState('');
  const [fAirline, setFAirline] = useState('EgyptAir');
  const [fDest, setFDest] = useState('CDG');
  const [fCity, setFCity] = useState('Paris');

  // Missing data form
  const [mCat, setMCat] = useState<MissingDataEntry['category']>('Flight');
  const [mTitle, setMTitle] = useState('');
  const [mRef, setMRef] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mDetails, setMDetails] = useState('');

  const handleRequestAssist = (e: React.FormEvent) => {
    e.preventDefault();
    addSpecialService({
      serviceType: srvType,
      passengerName: srvName.trim(),
      flightNumber: srvFlight.trim().toUpperCase(),
      location: srvLoc.trim(),
      phone: srvPhone.trim(),
      details: srvDetails.trim(),
      priority: srvType === 'Ambulance' ? 'Critical' : 'Urgent',
    });
    setSrvName('');
    setSrvFlight('');
    setSrvPhone('');
    setSrvDetails('');
    setAssistOpen(false);
  };

  const handleAddFlight = (e: React.FormEvent) => {
    e.preventDefault();
    addTrackedFlight({
      flightNumber: fNo.trim().toUpperCase(),
      airline: fAirline.trim(),
      originCode: 'CAI',
      originCity: 'Cairo',
      destCode: fDest.trim().toUpperCase(),
      destCity: fCity.trim(),
      progress: 10,
      altitudeFt: 12000,
      speedKts: 340,
      eta: 'Updating...',
      status: 'In Flight',
      gate: 'TBD',
      aircraft: 'Airbus A321neo',
    });
    setFNo('');
    setFltOpen(false);
  };

  const handleSaveMissingData = (e: React.FormEvent) => {
    e.preventDefault();
    addMissingData({
      category: mCat,
      title: mTitle.trim(),
      reference: mRef.trim(),
      phone: mPhone.trim(),
      details: mDetails.trim(),
    });
    setMTitle('');
    setMRef('');
    setMPhone('');
    setMDetails('');
  };

  const activeFac = AIRPORT_FACILITIES.find((f) => f.id === selectedFacility) || AIRPORT_FACILITIES[0];

  return (
    <div className="space-y-4">
      {/* Horizontal Section Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'tracker', label: '✈️ Tracker', icon: Plane },
          { id: 'banks', label: '🏦 Banks', icon: Landmark },
          { id: 'assist', label: '🚑 Elderly & Med', icon: Ambulance },
          { id: 'facilities', label: '🏛️ Facilities', icon: Building2 },
          { id: 'missing', label: '📝 Missing Data', icon: Database },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id as typeof section)}
            className={`shrink-0 rounded-2xl px-3.5 py-2 text-[11px] font-extrabold transition ${
              section === item.id
                ? 'bg-cairo-800 text-white shadow-soft'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* FLIGHT TRACKER */}
      {section === 'tracker' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-cairo-900">Live Flight Tracker</h2>
              <p className="text-[11px] text-slate-500">Monitor aircraft movement from CAI to destination</p>
            </div>
            <button
              type="button"
              onClick={() => setFltOpen(true)}
              className="rounded-xl bg-cairo-800 text-white px-3 py-2 text-[11px] font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Track
            </button>
          </div>

          {trackedFlights.map((flt) => {
            const t = flt.progress / 100;
            // Quadratic Bezier point from (30,78) via (160,12) to (290,78)
            const x = (1 - t) * (1 - t) * 30 + 2 * (1 - t) * t * 160 + t * t * 290;
            const y = (1 - t) * (1 - t) * 78 + 2 * (1 - t) * t * 12 + t * t * 78;
            return (
              <div key={flt.id} className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black text-cairo-900">{flt.flightNumber}</div>
                    <div className="text-[11px] text-slate-500">{flt.airline} • {flt.aircraft}</div>
                  </div>
                  <span className="rounded-full bg-cairo-50 text-cairo-800 px-2.5 py-1 text-[10px] font-extrabold">
                    {flt.status} • {flt.progress}%
                  </span>
                </div>

                {/* SVG Arc Flight Map */}
                <div className="rounded-2xl bg-gradient-to-b from-sky-50 to-white border border-sky-100 p-2">
                  <svg viewBox="0 0 320 96" className="w-full h-24">
                    <path
                      d="M 30 78 Q 160 12 290 78"
                      fill="none"
                      stroke="#cbd5e1"
                      strokeWidth="2.5"
                      strokeDasharray="6 6"
                    />
                    <path
                      d="M 30 78 Q 160 12 290 78"
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth="3"
                      strokeDasharray={`${t * 300} 320`}
                    />
                    <circle cx="30" cy="78" r="5" fill="#003B73" />
                    <circle cx="290" cy="78" r="5" fill="#0284c7" />
                    <text x="20" y="92" fontSize="10" fontWeight="800" fill="#003B73">{flt.originCode}</text>
                    <text x="275" y="92" fontSize="10" fontWeight="800" fill="#0284c7">{flt.destCode}</text>
                    <text x={x - 9} y={y + 6} fontSize="18">✈️</text>
                  </svg>
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 px-1">
                    <span>{flt.originCity}</span>
                    <span>ETA: {flt.eta}</span>
                    <span>{flt.destCity}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                  <div className="rounded-xl bg-slate-50 py-1.5"><strong>{flt.altitudeFt.toLocaleString()} ft</strong><div className="text-slate-400">Altitude</div></div>
                  <div className="rounded-xl bg-slate-50 py-1.5"><strong>{flt.speedKts} kts</strong><div className="text-slate-400">Speed</div></div>
                  <div className="rounded-xl bg-slate-50 py-1.5"><strong>Gate {flt.gate}</strong><div className="text-slate-400">Terminal</div></div>
                </div>

                <button
                  type="button"
                  onClick={() => advanceFlightProgress(flt.id)}
                  className="w-full rounded-xl bg-cairo-50 hover:bg-cairo-100 text-cairo-800 py-2 text-[11px] font-bold flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh Live Position
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* GOVERNMENT BANKS DIRECTORY */}
      {section === 'banks' && (
        <div className="space-y-3">
          <div className="rounded-3xl bg-cairo-900 text-white p-4">
            <h2 className="text-sm font-extrabold">🏦 Government-Affiliated Banks Directory</h2>
            <p className="text-[11px] text-sky-100 mt-0.5">
              Direct numbers, hotlines & Cairo Airport branch locations
            </p>
          </div>
          {GOVERNMENT_BANKS.map((bank) => (
            <div key={bank.id} className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-cairo-900">{bank.name}</div>
                  <div className="text-xs font-bold text-cairo-600" dir="rtl" style={{ textAlign: 'left' }}>
                    {bank.arabicName}
                  </div>
                </div>
                <span className="rounded-full bg-gold-400/20 text-amber-900 px-2.5 py-1 text-[11px] font-black">
                  ☎ {bank.hotline}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 space-y-0.5">
                <div>📍 {bank.airportBranch}</div>
                <div>🕒 {bank.hours}</div>
                <div>📞 Direct: <strong>{bank.phone}</strong></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${bank.hotline}`}
                  className="rounded-xl bg-cairo-800 text-white py-2 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" /> Call {bank.hotline}
                </a>
                {bank.whatsapp ? (
                  <a
                    href={buildWhatsAppUrl(bank.whatsapp, `Hello ${bank.name} Airport Desk, inquiry from CairoServce Now.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 py-2 text-[11px] font-bold flex items-center justify-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                ) : (
                  <a
                    href={`tel:${bank.phone}`}
                    className="rounded-xl bg-slate-100 text-slate-700 py-2 text-[11px] font-bold flex items-center justify-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" /> Direct Line
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ELDERLY ASSISTANCE & AMBULANCE */}
      {section === 'assist' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSrvType('Elderly Assistance');
                setAssistOpen(true);
              }}
              className="rounded-3xl bg-sky-50 border-2 border-cairo-200 p-4 text-center space-y-1.5 hover:bg-sky-100 transition"
            >
              <HeartHandshake className="w-7 h-7 text-cairo-800 mx-auto" />
              <div className="text-xs font-extrabold text-cairo-900">Elderly Assistance</div>
              <div className="text-[10px] text-slate-500">Wheelchair, escort, buggy</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setSrvType('Ambulance');
                setAssistOpen(true);
              }}
              className="rounded-3xl bg-red-50 border-2 border-red-200 p-4 text-center space-y-1.5 hover:bg-red-100 transition"
            >
              <Ambulance className="w-7 h-7 text-red-600 mx-auto" />
              <div className="text-xs font-extrabold text-red-800">Request Ambulance</div>
              <div className="text-[10px] text-red-600">Immediate medical dispatch</div>
            </button>
          </div>

          <a
            href="tel:123"
            className="w-full rounded-2xl bg-red-600 text-white py-3 text-xs font-extrabold flex items-center justify-center gap-2 shadow-btn"
          >
            <Phone className="w-4 h-4" /> Emergency Ambulance Hotline: 123
          </a>

          <div className="space-y-2.5">
            {services.map((s) => (
              <div key={s.id} className="rounded-3xl bg-white border border-slate-100 shadow-soft p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div className="text-xs font-extrabold text-cairo-900">
                    {s.serviceType === 'Ambulance' ? '🚑' : '♿'} {s.serviceType}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      s.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : s.status === 'Dispatched'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-800">
                  {s.passengerName} • {s.flightNumber}
                </div>
                <div className="text-[11px] text-slate-500">📍 {s.location} • 📞 {s.phone}</div>
                <div className="text-[11px] text-slate-600">{s.details}</div>
                {s.status !== 'Completed' && (
                  <button
                    type="button"
                    onClick={() => updateServiceStatus(s.id, 'Completed')}
                    className="rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 text-[11px] font-bold"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SPECIALIZED AIRPORT FACILITIES */}
      {section === 'facilities' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {AIRPORT_FACILITIES.map((fac) => (
              <button
                key={fac.id}
                type="button"
                onClick={() => setSelectedFacility(fac.id)}
                className={`rounded-2xl p-3 text-left border transition ${
                  selectedFacility === fac.id
                    ? 'bg-cairo-800 text-white border-cairo-800 shadow-soft'
                    : 'bg-white text-slate-800 border-slate-200'
                }`}
              >
                <div className="text-xl mb-1">{fac.emoji}</div>
                <div className="text-[11px] font-extrabold leading-tight">{fac.name}</div>
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-white border border-slate-100 shadow-card overflow-hidden">
            <div className={`bg-gradient-to-r ${activeFac.color} text-white p-4`}>
              <div className="text-2xl">{activeFac.emoji}</div>
              <h3 className="text-base font-black mt-1">{activeFac.name}</h3>
              <p className="text-xs font-bold opacity-90" dir="rtl" style={{ textAlign: 'left' }}>
                {activeFac.arabicName}
              </p>
            </div>
            <div className="p-4 space-y-3">
              <div className="text-xs text-slate-600 space-y-1">
                <div>📍 {activeFac.location}</div>
                <div>🕒 {activeFac.hours}</div>
                <div>☎️ Hotline: <strong>{activeFac.hotline}</strong> • Direct: <strong>{activeFac.phone}</strong></div>
              </div>
              <div className="space-y-2">
                {activeFac.sections.map((sec, idx) => (
                  <div key={idx} className="rounded-2xl bg-slate-50 border border-slate-100 p-3">
                    <div className="text-xs font-extrabold text-cairo-900">{sec.title}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">{sec.detail}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a href={`tel:${activeFac.phone}`} className="rounded-xl bg-cairo-800 text-white py-2.5 text-xs font-bold text-center">
                  📞 Call Desk
                </a>
                <a href={`tel:${activeFac.hotline}`} className="rounded-xl bg-slate-100 text-slate-800 py-2.5 text-xs font-bold text-center">
                  ☎ Hotline {activeFac.hotline}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MISSING / UNAVAILABLE DATA ENTRY */}
      {section === 'missing' && (
        <div className="space-y-4">
          <form onSubmit={handleSaveMissingData} className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-3">
            <div>
              <h2 className="text-sm font-extrabold text-cairo-900">📝 Missing / Unavailable Data Entry</h2>
              <p className="text-[11px] text-slate-500">
                Save essential details directly to the database when standard records are unavailable. Searchable from the main screen!
              </p>
            </div>
            <select
              value={mCat}
              onChange={(e) => setMCat(e.target.value as MissingDataEntry['category'])}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold"
            >
              <option value="Flight">Flight Record</option>
              <option value="Client">Client Info</option>
              <option value="Facility">Airport Facility</option>
              <option value="Bank">Bank Contact</option>
              <option value="Staff">Staff / Colleague</option>
              <option value="Other">Other Essential Info</option>
            </select>
            <input required value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="Title / Record Name *" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input value={mRef} onChange={(e) => setMRef(e.target.value)} placeholder="Ref / Flight #" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <input value={mPhone} onChange={(e) => setMPhone(e.target.value)} placeholder="Contact Phone" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            </div>
            <textarea rows={3} required value={mDetails} onChange={(e) => setMDetails(e.target.value)} placeholder="Essential information to save..." className="w-full rounded-xl border border-slate-200 p-3 text-xs" />
            <button type="submit" className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-xs font-extrabold shadow-btn">
              Save Essential Data to Database
            </button>
          </form>

          <div className="space-y-2">
            {missingData.map((d) => (
              <div key={d.id} className="rounded-2xl bg-white border border-slate-100 shadow-soft p-3.5 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-cairo-900">{d.title}</span>
                  <span className="text-[10px] font-bold bg-cairo-50 text-cairo-700 px-2 py-0.5 rounded-full">{d.category}</span>
                </div>
                <div className="text-[11px] text-slate-500">Ref: {d.reference || '—'} • 📞 {d.phone || '—'}</div>
                <p className="text-[11px] text-slate-700">{d.details}</p>
                <div className="text-[10px] text-slate-400">Saved by {d.createdBy} • {d.createdAt}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assistance Modal */}
      <QuickModal
        open={assistOpen}
        onClose={() => setAssistOpen(false)}
        title={srvType === 'Ambulance' ? '🚑 Dispatch Ambulance' : '♿ Elderly Assistance Request'}
        subtitle="Logs immediately and notifies operations team"
      >
        <form onSubmit={handleRequestAssist} className="space-y-3">
          <input required value={srvName} onChange={(e) => setSrvName(e.target.value)} placeholder="Passenger Name *" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input required value={srvFlight} onChange={(e) => setSrvFlight(e.target.value)} placeholder="Flight # *" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input required value={srvPhone} onChange={(e) => setSrvPhone(e.target.value)} placeholder="Phone *" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <input required value={srvLoc} onChange={(e) => setSrvLoc(e.target.value)} placeholder="Exact Location / Gate *" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <textarea rows={3} required value={srvDetails} onChange={(e) => setSrvDetails(e.target.value)} placeholder="Wheelchair, stretcher, oxygen, escort details..." className="w-full rounded-xl border border-slate-200 p-3 text-xs" />
          <button
            type="submit"
            className={`w-full rounded-2xl text-white py-3 text-sm font-extrabold ${
              srvType === 'Ambulance' ? 'bg-red-600' : 'bg-cairo-800'
            }`}
          >
            {srvType === 'Ambulance' ? 'Dispatch Ambulance Now' : 'Request Elderly Assistance'}
          </button>
        </form>
      </QuickModal>

      {/* Add Tracked Flight Modal */}
      <QuickModal open={fltOpen} onClose={() => setFltOpen(false)} title="Track Another Flight" subtitle="Origin: Cairo International Airport (CAI)">
        <form onSubmit={handleAddFlight} className="space-y-3">
          <input required value={fNo} onChange={(e) => setFNo(e.target.value)} placeholder="Flight # (e.g., MS 799) *" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <input required value={fAirline} onChange={(e) => setFAirline(e.target.value)} placeholder="Airline *" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input required value={fDest} onChange={(e) => setFDest(e.target.value)} placeholder="Dest Code (CDG)" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input required value={fCity} onChange={(e) => setFCity(e.target.value)} placeholder="City (Paris)" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold">Add to Tracker</button>
        </form>
      </QuickModal>
    </div>
  );
};
