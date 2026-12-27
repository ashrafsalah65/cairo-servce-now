import React, { useState } from 'react';
import { Download, LogOut, Clock, Smartphone, RefreshCw, ShieldAlert } from 'lucide-react';
import { QuickModal } from './QuickModal';
import { useApp } from '../store/AppContext';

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
    logout,
    downloadCount,
    incrementDownloadCount,
  } = useApp();

  const [start, setStart] = useState(currentUser?.shiftStart || '08:00');
  const [end, setEnd] = useState(currentUser?.shiftEnd || '20:00');
  const [shiftNum, setShiftNum] = useState(shiftNumber || '');

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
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
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-2xl bg-cairo-50 p-3">
            <div className="text-slate-500">Primary Phone</div>
            <div className="font-bold text-cairo-900 mt-0.5">{currentUser.primaryPhone}</div>
          </div>
          <div className="rounded-2xl bg-cairo-50 p-3">
            <div className="text-slate-500">Landline</div>
            <div className="font-bold text-cairo-900 mt-0.5">{currentUser.landline || '—'}</div>
          </div>
        </div>

        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 p-3.5 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-cairo-900">
            <Clock className="w-4 h-4 text-cairo-600" />
            12-Hour Shift & Assignment Number
          </div>
          <input
            type="text"
            value={shiftNum}
            onChange={(e) => setShiftNum(e.target.value)}
            placeholder="Shift / Assignment # (e.g., SH-204)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-slate-500">Start Time</label>
              <input
                type="time"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500">End Time</label>
              <input
                type="time"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-cairo-800 text-white py-2.5 text-xs font-bold hover:bg-cairo-700 transition"
          >
            Save Shift Settings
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
