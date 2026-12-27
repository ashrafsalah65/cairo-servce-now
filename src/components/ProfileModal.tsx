import React, { useEffect, useState } from 'react';
import { Download, LogOut, Clock, Smartphone, RefreshCw, ShieldAlert, UserCog } from 'lucide-react';
import { QuickModal } from './QuickModal';
import { useApp } from '../store/AppContext';
import { JOB_TITLES, WORK_LOCATIONS, todayISO } from '../utils/helpers';
import type { JobTitle, WorkLocation } from '../types';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  onReplaySplash: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  onClose,
  onReplaySplash,
}) => {
  const {
    currentUser,
    shiftNumber,
    updateCurrentShift,
    updateColleague,
    logout,
    downloadCount,
    incrementDownloadCount,
  } = useApp();

  const [name, setName] = useState(currentUser?.name || '');
  const [jobTitle, setJobTitle] = useState<JobTitle>(currentUser?.jobTitle || 'Employee');
  const [location, setLocation] = useState<WorkLocation>(currentUser?.workLocation || 'Terminal 3');
  const [primaryPhone, setPrimaryPhone] = useState(currentUser?.primaryPhone || '');
  const [secondaryPhone, setSecondaryPhone] = useState(currentUser?.secondaryPhone || '');
  const [landline, setLandline] = useState(currentUser?.landline || '');
  const [dutyDate, setDutyDate] = useState(currentUser?.dutyDate || todayISO());
  const [password, setPassword] = useState(currentUser?.password || '');
  const [securityStatement, setSecurityStatement] = useState(currentUser?.securityStatement || '');
  const [start, setStart] = useState(currentUser?.shiftStart || '08:00');
  const [end, setEnd] = useState(currentUser?.shiftEnd || '20:00');
  const [shiftNum, setShiftNum] = useState(shiftNumber || '');

  useEffect(() => {
    if (!currentUser || !open) return;
    setName(currentUser.name);
    setJobTitle(currentUser.jobTitle);
    setLocation(currentUser.workLocation);
    setPrimaryPhone(currentUser.primaryPhone);
    setSecondaryPhone(currentUser.secondaryPhone || '');
    setLandline(currentUser.landline || '');
    setDutyDate(currentUser.dutyDate || todayISO());
    setPassword(currentUser.password);
    setSecurityStatement(currentUser.securityStatement);
    setStart(currentUser.shiftStart || '08:00');
    setEnd(currentUser.shiftEnd || '20:00');
    setShiftNum(shiftNumber || '');
  }, [currentUser, open, shiftNumber]);

  if (!currentUser) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateColleague(currentUser.id, {
      name: name.trim() || currentUser.name,
      jobTitle,
      workLocation: location,
      primaryPhone: primaryPhone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      landline: landline.trim(),
      dutyDate,
      password: password || currentUser.password,
      securityStatement: securityStatement.trim() || currentUser.securityStatement,
      shiftStart: start,
      shiftEnd: end,
      shiftSchedule: `Shift (${start} - ${end})`,
    });
    updateCurrentShift(start, end, shiftNum);
    onClose();
  };

  return (
    <QuickModal
      open={open}
      onClose={onClose}
      title={`${currentUser.avatarEmoji} ${currentUser.name}`}
      subtitle={`${currentUser.jobTitle} • ${currentUser.workLocation}`}
    >
      <div className="space-y-4">
        {/* Full Self / Manager Profile Edit */}
        <form onSubmit={handleSaveProfile} className="rounded-2xl border border-cairo-200 bg-cairo-50/40 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-cairo-900">
            <UserCog className="w-4 h-4 text-cairo-600" />
            Edit My Account / تعديل بياناتي والدرجة الوظيفية
          </div>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name / الاسم بالكامل"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500">Job Title / الدرجة</label>
              <select
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value as JobTitle)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold"
              >
                {JOB_TITLES.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500">Location / الموقع</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value as WorkLocation)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold"
              >
                {WORK_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>
          <input
            required
            value={primaryPhone}
            onChange={(e) => setPrimaryPhone(e.target.value)}
            placeholder="Primary Phone / الرقم الأساسي"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              value={secondaryPhone}
              onChange={(e) => setSecondaryPhone(e.target.value)}
              placeholder="Secondary Phone"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              value={landline}
              onChange={(e) => setLandline(e.target.value)}
              placeholder="Landline"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              value={securityStatement}
              onChange={(e) => setSecurityStatement(e.target.value)}
              placeholder="Security Statement"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="pt-1 border-t border-cairo-100 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-cairo-900">
              <Clock className="w-3.5 h-3.5 text-cairo-600" />
              Shift, Assignment # & Duty Date / تاريخ النوبة
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={shiftNum}
                onChange={(e) => setShiftNum(e.target.value)}
                placeholder="Shift # (SH-204)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={dutyDate}
                onChange={(e) => setDutyDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-500">Start Time</label>
                <input
                  type="time"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500">End Time</label>
                <input
                  type="time"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-cairo-800 text-white py-2.5 text-xs font-extrabold hover:bg-cairo-700 transition"
          >
            Save All Account Changes / حفظ كل التعديلات
          </button>
        </form>

        {/* Mobile Packaging / Install Info */}
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-cairo-900">
            <Smartphone className="w-4 h-4 text-cairo-600" />
            Install Mobile App (Android / iOS)
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            This app ships as an installable <strong>PWA</strong> (works on Android & iOS via <em>Add to Home Screen</em>) plus a <strong>Capacitor Android APK</strong> project with automated GitHub Actions build.
          </p>
          <div className="flex items-start gap-1.5 text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              <strong>Note:</strong> APK files are Android-only (iOS uses PWA or TestFlight/IPA). Sideloaded APKs show Android&apos;s standard &quot;unknown source&quot; prompt unless signed & distributed via Google Play Store.
            </span>
          </div>
          <button
            type="button"
            onClick={incrementDownloadCount}
            className="w-full rounded-xl bg-white border border-cairo-200 text-cairo-800 py-2 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-cairo-50"
          >
            <Download className="w-3.5 h-3.5" />
            Record Download ({downloadCount.toLocaleString()})
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplaySplash();
            }}
            className="rounded-xl bg-slate-100 text-slate-700 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Replay Splash
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              logout();
            }}
            className="rounded-xl bg-red-50 text-red-700 border border-red-200 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </QuickModal>
  );
};
