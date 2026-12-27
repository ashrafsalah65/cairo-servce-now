import React, { useState } from 'react';
import {
  Phone,
  MessageCircle,
  Edit3,
  CalendarOff,
  PartyPopper,
  Plus,
  Check,
  X,
  Trash2,
  UserRoundCog,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { EMOJI_QUICK_SET } from '../data/seed';
import { JOB_TITLES, WORK_LOCATIONS, buildWhatsAppUrl, todayISO } from '../utils/helpers';
import type { Greeting, JobTitle, UserAccount, VacationRequest, WorkLocation } from '../types';
import { QuickModal } from './QuickModal';

export const PeopleTab: React.FC = () => {
  const {
    users,
    currentUser,
    isManager,
    globalSearch,
    colleagueUpdates,
    vacations,
    greetings,
    updateColleague,
    deleteColleague,
    replaceColleague,
    addColleagueUpdateRequest,
    applyColleagueUpdateRequest,
    register,
    addVacationRequest,
    reviewVacation,
    addGreeting,
  } = useApp();

  const [sub, setSub] = useState<'colleagues' | 'vacations' | 'greetings'>('colleagues');

  // Edit colleague modal
  const [editUser, setEditUser] = useState<UserAccount | null>(null);
  const [eName, setEName] = useState('');
  const [eJobTitle, setEJobTitle] = useState<JobTitle>('Employee');
  const [ePhone, setEPhone] = useState('');
  const [eSecondaryPhone, setESecondaryPhone] = useState('');
  const [eLandline, setELandline] = useState('');
  const [eLoc, setELoc] = useState<WorkLocation>('Terminal 3');
  const [eShift, setEShift] = useState('');
  const [eDutyDate, setEDutyDate] = useState(todayISO());
  const [ePassword, setEPassword] = useState('');
  const [eSecurity, setESecurity] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [replaceMode, setReplaceMode] = useState(false);

  // Add new colleague modal (for managers)
  const [addOpen, setAddOpen] = useState(false);
  const [nName, setNName] = useState('');
  const [nJobTitle, setNJobTitle] = useState<JobTitle>('Employee');
  const [nLoc, setNLoc] = useState<WorkLocation>('Terminal 3');
  const [nPhone, setNPhone] = useState('');
  const [nAltPhone, setNAltPhone] = useState('');
  const [nLandline, setNLandline] = useState('');
  const [nSecurity, setNSecurity] = useState('');

  // Vacation modal
  const [vacOpen, setVacOpen] = useState(false);
  const [vStart, setVStart] = useState('2027-01-10');
  const [vEnd, setVEnd] = useState('2027-01-12');
  const [vDays, setVDays] = useState(3);
  const [vType, setVType] = useState<VacationRequest['type']>('Annual');
  const [vReason, setVReason] = useState('');

  // Greeting modal
  const [grtOpen, setGrtOpen] = useState(false);
  const [gTo, setGTo] = useState('All Team');
  const [gOccasion, setGOccasion] = useState<Greeting['occasion']>('Birthday');
  const [gMsg, setGMsg] = useState('');
  const [gEmojis, setGEmojis] = useState('🎂🎉✈️❤️');

  const q = globalSearch.trim().toLowerCase();
  const filteredUsers = users.filter(
    (u) =>
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.primaryPhone.includes(q) ||
      u.workLocation.toLowerCase().includes(q) ||
      u.shiftSchedule.toLowerCase().includes(q)
  );

  const openEdit = (u: UserAccount) => {
    setEditUser(u);
    setEName(u.name);
    setEJobTitle(u.jobTitle);
    setEPhone(u.primaryPhone);
    setESecondaryPhone(u.secondaryPhone || '');
    setELandline(u.landline || '');
    setELoc(u.workLocation);
    setEShift(u.shiftSchedule);
    setEDutyDate(u.dutyDate || todayISO());
    setEPassword(u.password);
    setESecurity(u.securityStatement);
    setConfirmDelete(false);
    setReplaceMode(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    if (isManager) {
      const payload: Partial<UserAccount> = {
        name: eName.trim() || editUser.name,
        jobTitle: eJobTitle,
        primaryPhone: ePhone.trim(),
        secondaryPhone: eSecondaryPhone.trim(),
        landline: eLandline.trim(),
        workLocation: eLoc,
        shiftSchedule: eShift.trim(),
        dutyDate: eDutyDate,
        password: ePassword || editUser.password,
        securityStatement: eSecurity.trim() || editUser.securityStatement,
      };
      if (replaceMode) {
        replaceColleague(editUser.id, payload);
      } else {
        updateColleague(editUser.id, payload);
      }
    } else {
      addColleagueUpdateRequest({
        colleagueId: editUser.id,
        colleagueName: editUser.name,
        requestedBy: currentUser?.name || 'Employee',
        field: 'shiftSchedule',
        newValue: eShift.trim(),
      });
    }
    setEditUser(null);
  };

  const handleDeleteUser = () => {
    if (!editUser) return;
    const res = deleteColleague(editUser.id);
    if (res.ok) setEditUser(null);
  };

  const handleAddColleague = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nName.trim() || !nPhone.trim()) return;
    const res = register({
      name: nName.trim(),
      jobTitle: nJobTitle,
      workLocation: nLoc,
      primaryPhone: nPhone.trim(),
      secondaryPhone: nAltPhone.trim(),
      landline: nLandline.trim(),
      password: '123',
      securityStatement: nSecurity.trim() || 'CAI-STAFF',
    });
    if (res.ok) {
      setNName('');
      setNPhone('');
      setNAltPhone('');
      setNLandline('');
      setNSecurity('');
      setAddOpen(false);
    }
  };

  const handleAddVacation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    addVacationRequest({
      userId: currentUser.id,
      userName: currentUser.name,
      startDate: vStart,
      endDate: vEnd,
      days: Number(vDays) || 1,
      type: vType,
      reason: vReason.trim(),
    });
    setVReason('');
    setVacOpen(false);
  };

  const handleSendGreeting = (e: React.FormEvent) => {
    e.preventDefault();
    addGreeting({
      toName: gTo,
      occasion: gOccasion,
      message: gMsg.trim(),
      emojis: gEmojis,
    });
    setGMsg('');
    setGrtOpen(false);
  };

  const myBalance = currentUser
    ? Math.max(0, currentUser.vacationTotal - currentUser.vacationUsed)
    : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setSub('colleagues')}
          className={`rounded-xl py-2 text-[11px] font-extrabold ${
            sub === 'colleagues' ? 'bg-white text-cairo-900 shadow-soft' : 'text-slate-500'
          }`}
        >
          👥 Colleagues
        </button>
        <button
          type="button"
          onClick={() => setSub('vacations')}
          className={`rounded-xl py-2 text-[11px] font-extrabold ${
            sub === 'vacations' ? 'bg-white text-cairo-900 shadow-soft' : 'text-slate-500'
          }`}
        >
          🏖️ Vacations
        </button>
        <button
          type="button"
          onClick={() => setSub('greetings')}
          className={`rounded-xl py-2 text-[11px] font-extrabold ${
            sub === 'greetings' ? 'bg-white text-cairo-900 shadow-soft' : 'text-slate-500'
          }`}
        >
          🎉 Greetings
        </button>
      </div>

      {sub === 'colleagues' && (
        <div className="space-y-3">
          {isManager && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-soft hover:bg-cairo-700 transition"
            >
              <Plus className="w-4 h-4" />
              Add New Colleague / إضافة زميل جديد
            </button>
          )}

          {colleagueUpdates.filter((r) => r.status === 'Pending').length > 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 space-y-2">
              <div className="text-[11px] font-extrabold text-amber-900">
                Pending Colleague Info Update Requests
              </div>
              {colleagueUpdates
                .filter((r) => r.status === 'Pending')
                .map((r) => (
                  <div key={r.id} className="bg-white rounded-xl p-2.5 text-[11px] flex items-center justify-between gap-2">
                    <div>
                      <strong>{r.colleagueName}</strong> • {r.field} → {r.newValue}
                      <div className="text-[10px] text-slate-400">By {r.requestedBy}</div>
                    </div>
                    {isManager && (
                      <button
                        type="button"
                        onClick={() => applyColleagueUpdateRequest(r.id)}
                        className="rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-[10px] font-bold"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                ))}
            </div>
          )}

          {filteredUsers.map((u) => (
            <div key={u.id} className="rounded-3xl bg-white border border-slate-100 shadow-card p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="relative w-11 h-11 rounded-2xl bg-cairo-50 flex items-center justify-center text-2xl">
                    {u.avatarEmoji}
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${
                        u.online ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-cairo-900">{u.name}</div>
                    <div className="text-[11px] font-semibold text-cairo-600">{u.jobTitle}</div>
                    <div className="text-[10px] text-slate-500">
                      📍 {u.workLocation} • 🕒 {u.shiftSchedule}
                      {u.dutyDate && ` • 📅 ${u.dutyDate}`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEdit(u)}
                  className="rounded-xl bg-slate-100 hover:bg-slate-200 p-2 text-slate-600"
                  title={isManager ? 'Edit colleague info' : 'Request update'}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-600 bg-slate-50 rounded-xl p-2">
                <div><strong>Main:</strong> {u.primaryPhone}</div>
                <div><strong>Alt:</strong> {u.secondaryPhone || '—'}</div>
                <div><strong>Land:</strong> {u.landline || '—'}</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${u.primaryPhone}`}
                  className="rounded-xl bg-cairo-50 text-cairo-800 py-2 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
                <a
                  href={buildWhatsAppUrl(u.primaryPhone, `Hello ${u.name}, contacting you from CairoServce Now.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-emerald-50 text-emerald-800 py-2 text-[11px] font-bold flex items-center justify-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'vacations' && currentUser && (
        <div className="space-y-3">
          <div className="rounded-3xl bg-gradient-to-br from-cairo-800 to-sky-600 text-white p-4 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] text-sky-100 font-bold">Annual Leave Balance</div>
                <div className="text-2xl font-black">{myBalance} Days Left</div>
              </div>
              <CalendarOff className="w-8 h-8 text-sky-200" />
            </div>
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-gold-400 rounded-full"
                style={{
                  width: `${Math.min(100, (currentUser.vacationUsed / currentUser.vacationTotal) * 100)}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-sky-100">
              <span>Used: {currentUser.vacationUsed} days</span>
              <span>Total: {currentUser.vacationTotal} days</span>
            </div>
            <button
              type="button"
              onClick={() => setVacOpen(true)}
              className="w-full rounded-2xl bg-white text-cairo-900 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Request Vacation Leave
            </button>
          </div>

          {vacations.map((v) => (
            <div key={v.id} className="rounded-3xl bg-white border border-slate-100 shadow-soft p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-extrabold text-cairo-900">{v.userName}</div>
                  <div className="text-[11px] text-slate-500">
                    {v.type} • {v.startDate} → {v.endDate} ({v.days} days)
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    v.status === 'Approved'
                      ? 'bg-emerald-100 text-emerald-700'
                      : v.status === 'Rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {v.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">{v.reason}</p>
              {v.reviewedBy && (
                <div className="text-[10px] text-slate-500">Reviewed by {v.reviewedBy}</div>
              )}
              {isManager && v.status === 'Pending' && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => reviewVacation(v.id, 'Approved')}
                    className="flex-1 rounded-xl bg-emerald-600 text-white py-2 text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewVacation(v.id, 'Rejected')}
                    className="flex-1 rounded-xl bg-red-50 text-red-700 border border-red-200 py-2 text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {sub === 'greetings' && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setGrtOpen(true)}
            className="w-full rounded-2xl bg-gradient-to-r from-pink-500 via-amber-500 to-cairo-600 text-white py-3 text-xs font-extrabold flex items-center justify-center gap-2 shadow-btn"
          >
            <PartyPopper className="w-4 h-4" />
            Send Holiday or Birthday Greeting 🎉
          </button>

          {greetings.map((g) => (
            <div key={g.id} className="rounded-3xl bg-white border border-amber-100 shadow-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                  {g.occasion}
                </span>
                <span className="text-[10px] text-slate-400">{g.timestamp}</span>
              </div>
              <div className="text-sm font-extrabold text-cairo-900">
                To: {g.toName} <span className="text-xs font-normal text-slate-500">from {g.fromName}</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{g.message}</p>
              <div className="text-2xl tracking-wider">{g.emojis}</div>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Replace / Delete Colleague Modal */}
      <QuickModal
        open={Boolean(editUser)}
        onClose={() => setEditUser(null)}
        title={
          replaceMode
            ? `Replace Account: ${editUser?.name}`
            : isManager
            ? `Manage: ${editUser?.name}`
            : `Request Update for ${editUser?.name}`
        }
        subtitle={
          isManager
            ? 'Full edit, promote rank, replace colleague, or delete account'
            : 'Sent to manager for approval'
        }
      >
        <form onSubmit={handleSaveEdit} className="space-y-3">
          {isManager && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setReplaceMode(false)}
                  className={`rounded-xl py-2 text-[11px] font-extrabold border flex items-center justify-center gap-1 ${
                    !replaceMode
                      ? 'bg-cairo-800 text-white border-cairo-800'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit / Promote
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplaceMode(true);
                    setEName('');
                    setEPhone('');
                    setESecondaryPhone('');
                    setELandline('');
                  }}
                  className={`rounded-xl py-2 text-[11px] font-extrabold border flex items-center justify-center gap-1 ${
                    replaceMode
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  <UserRoundCog className="w-3.5 h-3.5" /> Replace / استبدال
                </button>
              </div>

              {replaceMode && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
                  Enter the <strong>new colleague&apos;s details</strong> below. Assigned trips &amp; slot will automatically transfer from <strong>{editUser?.name}</strong>.
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Full Name / الاسم</label>
                <input
                  required
                  value={eName}
                  onChange={(e) => setEName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Job Title / الدرجة الوظيفية</label>
                <select
                  value={eJobTitle}
                  onChange={(e) => setEJobTitle(e.target.value as JobTitle)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {JOB_TITLES.map((j) => (
                    <option key={j} value={j}>{j}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Primary Phone / الرقم الأساسي</label>
            <input
              required={replaceMode}
              value={ePhone}
              onChange={(e) => setEPhone(e.target.value)}
              placeholder="Primary Phone"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          {isManager && (
            <div className="grid grid-cols-2 gap-2">
              <input
                value={eSecondaryPhone}
                onChange={(e) => setESecondaryPhone(e.target.value)}
                placeholder="Secondary Phone"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                value={eLandline}
                onChange={(e) => setELandline(e.target.value)}
                placeholder="Landline"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Location / الموقع</label>
              <select
                value={eLoc}
                onChange={(e) => setELoc(e.target.value as WorkLocation)}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs font-bold"
              >
                {WORK_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Duty Date / تاريخ النوبة</label>
              <input
                type="date"
                value={eDutyDate}
                onChange={(e) => setEDutyDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs font-bold"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Shift Schedule / جدول الوردية</label>
            <input
              value={eShift}
              onChange={(e) => setEShift(e.target.value)}
              placeholder="Shift Schedule (e.g., Morning A 08:00-20:00)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>
          {isManager && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="password"
                value={ePassword}
                onChange={(e) => setEPassword(e.target.value)}
                placeholder="Password / كلمة المرور"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <input
                value={eSecurity}
                onChange={(e) => setESecurity(e.target.value)}
                placeholder="Security Statement"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          )}

          <button
            type="submit"
            className={`w-full rounded-2xl text-white py-3 text-sm font-extrabold ${
              replaceMode ? 'bg-amber-600 hover:bg-amber-700' : 'bg-cairo-800 hover:bg-cairo-700'
            }`}
          >
            {replaceMode
              ? 'Replace Account Now / تأكيد الاستبدال'
              : isManager
              ? 'Save All Changes / حفظ التعديل'
              : 'Submit Update Request'}
          </button>

          {/* Delete Account Section (Managers only, not self) */}
          {isManager && editUser && editUser.id !== currentUser?.id && (
            <div className="pt-2 border-t border-slate-200">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full rounded-2xl bg-red-50 border border-red-200 text-red-700 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-red-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Account / حذف حساب الزميل نهائياً
                </button>
              ) : (
                <div className="rounded-2xl bg-red-50 border border-red-300 p-3 space-y-2">
                  <p className="text-[11px] font-bold text-red-800 text-center">
                    هل أنت متأكد من حذف حساب <strong>{editUser.name}</strong> نهائياً؟
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDeleteUser}
                      className="rounded-xl bg-red-600 text-white py-2 text-xs font-extrabold"
                    >
                      Yes, Delete / نعم احذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-xl bg-white border border-slate-200 text-slate-700 py-2 text-xs font-bold"
                    >
                      Cancel / إلغاء
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      </QuickModal>

      {/* Add New Colleague Modal (Manager) */}
      <QuickModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Colleague / إضافة زميل جديد"
        subtitle="Default password: 123 (changeable later)"
      >
        <form onSubmit={handleAddColleague} className="space-y-3">
          <input
            required
            value={nName}
            onChange={(e) => setNName(e.target.value)}
            placeholder="Full Name / الاسم بالكامل *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <select
            value={nJobTitle}
            onChange={(e) => setNJobTitle(e.target.value as JobTitle)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            {JOB_TITLES.map((j) => (
              <option key={j} value={j}>{j}</option>
            ))}
          </select>
          <select
            value={nLoc}
            onChange={(e) => setNLoc(e.target.value as WorkLocation)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            {WORK_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
          <input
            required
            value={nPhone}
            onChange={(e) => setNPhone(e.target.value)}
            placeholder="Primary Phone / الرقم الأساسي *"
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={nAltPhone}
              onChange={(e) => setNAltPhone(e.target.value)}
              placeholder="Secondary Phone"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              value={nLandline}
              onChange={(e) => setNLandline(e.target.value)}
              placeholder="Landline"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <input
            value={nSecurity}
            onChange={(e) => setNSecurity(e.target.value)}
            placeholder="Security Statement (default: CAI-STAFF)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold"
          >
            Save Colleague / حفظ الزميل
          </button>
        </form>
      </QuickModal>

      {/* Request Vacation Modal */}
      <QuickModal
        open={vacOpen}
        onClose={() => setVacOpen(false)}
        title="New Vacation Request"
        subtitle="Tracked against your annual leave balance"
      >
        <form onSubmit={handleAddVacation} className="space-y-3">
          <select
            value={vType}
            onChange={(e) => setVType(e.target.value as VacationRequest['type'])}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          >
            <option value="Annual">Annual Leave</option>
            <option value="Sick">Sick Leave</option>
            <option value="Emergency">Emergency Leave</option>
            <option value="Official Holiday">Official Holiday</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={vStart} onChange={(e) => setVStart(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            <input type="date" value={vEnd} onChange={(e) => setVEnd(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
          </div>
          <input type="number" min={1} max={30} value={vDays} onChange={(e) => setVDays(Number(e.target.value))} placeholder="Days" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          <textarea rows={2} required value={vReason} onChange={(e) => setVReason(e.target.value)} placeholder="Reason..." className="w-full rounded-xl border border-slate-200 p-3 text-xs" />
          <button type="submit" className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold">Submit Leave Request</button>
        </form>
      </QuickModal>

      {/* Send Greeting Modal */}
      <QuickModal
        open={grtOpen}
        onClose={() => setGrtOpen(false)}
        title="🎉 Send Greeting to Colleague"
        subtitle="Celebrate birthdays & official holidays with emojis"
      >
        <form onSubmit={handleSendGreeting} className="space-y-3">
          <select value={gTo} onChange={(e) => setGTo(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
            <option value="All Team">All CairoServce Now Team</option>
            {users.map((u) => (
              <option key={u.id} value={u.name}>{u.name} {u.birthday ? `(B-day: ${u.birthday})` : ''}</option>
            ))}
          </select>
          <select value={gOccasion} onChange={(e) => setGOccasion(e.target.value as Greeting['occasion'])} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
            <option value="Birthday">Birthday 🎂</option>
            <option value="Eid Al-Fitr">Eid Al-Fitr 🌙</option>
            <option value="Eid Al-Adha">Eid Al-Adha 🐑</option>
            <option value="Ramadan">Ramadan Kareem 🕌</option>
            <option value="New Year">New Year 🎆</option>
            <option value="Official Holiday">Official Holiday 🇪🇬</option>
            <option value="Work Anniversary">Work Anniversary 🏆</option>
          </select>
          <textarea rows={3} required value={gMsg} onChange={(e) => setGMsg(e.target.value)} placeholder="Write your warm message..." className="w-full rounded-xl border border-slate-200 p-3 text-sm" />
          <div>
            <div className="text-[11px] font-bold text-slate-500 mb-1">Tap to add emojis:</div>
            <div className="flex flex-wrap gap-1.5">
              {EMOJI_QUICK_SET.map((em) => (
                <button key={em} type="button" onClick={() => setGEmojis((e) => e + em)} className="text-lg">
                  {em}
                </button>
              ))}
            </div>
            <input value={gEmojis} onChange={(e) => setGEmojis(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-lg" />
          </div>
          <button type="submit" className="w-full rounded-2xl bg-amber-500 text-white py-3 text-sm font-extrabold">
            Post Celebration Greeting
          </button>
        </form>
      </QuickModal>
    </div>
  );
};
