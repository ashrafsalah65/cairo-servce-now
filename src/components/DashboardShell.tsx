import React, { useState } from 'react';
import {
  Plane,
  ClipboardList,
  MessageCircle,
  Users,
  Compass,
  Search,
  BellRing,
  X,
  Download,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import type { ActiveTab } from '../types';
import { ProfileModal } from './ProfileModal';
import { QuickModal } from './QuickModal';

interface DashboardShellProps {
  children: React.ReactNode;
  onReplaySplash: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; ar: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'trips', label: 'Trips', ar: 'الرحلات', icon: Plane },
  { id: 'tasks', label: 'Tasks', ar: 'المهام', icon: ClipboardList },
  { id: 'comms', label: 'Chat', ar: 'المحادثة', icon: MessageCircle },
  { id: 'people', label: 'Team', ar: 'الزملاء', icon: Users },
  { id: 'services', label: 'Services', ar: 'الخدمات', icon: Compass },
];

export const DashboardShell: React.FC<DashboardShellProps> = ({
  children,
  onReplaySplash,
}) => {
  const {
    currentUser,
    shiftNumber,
    setShiftNumber,
    language,
    setLanguage,
    activeTab,
    setActiveTab,
    globalSearch,
    setGlobalSearch,
    toasts,
    dismissToast,
    downloadCount,
    broadcastRapidAlert,
    isManager,
    postponements,
  } = useApp();

  const [profileOpen, setProfileOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [sosText, setSosText] = useState('');
  const [shiftDraft, setShiftDraft] = useState('');

  const pendingPostCount = postponements.filter((p) => p.status === 'Pending').length;

  const showShiftPrompt = Boolean(currentUser && !shiftNumber);

  const handleSendSos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sosText.trim()) return;
    broadcastRapidAlert(sosText.trim());
    setSosText('');
    setSosOpen(false);
    setActiveTab('comms');
  };

  return (
    <div className="mobile-shell flex flex-col bg-white">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100 px-4 pt-3 pb-3 no-print">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cairo-800 to-cairo-500 text-white flex items-center justify-center text-lg shadow-soft shrink-0">
              {currentUser?.avatarEmoji || '✈️'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-extrabold text-cairo-900 truncate">
                  {currentUser?.name}
                </span>
                {isManager && (
                  <span className="text-[9px] font-black bg-gold-400/25 text-amber-900 px-1.5 py-0.5 rounded-full">
                    MGR
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {currentUser?.workLocation} • Shift{' '}
                <strong className="text-cairo-700">{shiftNumber || '—'}</strong>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 px-2.5 py-2 text-[11px] font-extrabold text-cairo-900 transition"
              title="Toggle Arabic/English labels"
            >
              {language === 'en' ? 'عربي' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => setSosOpen(true)}
              className="rounded-xl bg-red-600 text-white p-2 shadow-soft animate-pulse-ring hover:bg-red-700 transition"
              title="Rapid Issue Alert"
            >
              <BellRing className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="relative mt-2.5">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder={
              language === 'ar'
                ? 'ابحث برقم الهاتف، الرحلة، العميل، أو الملاحظات...'
                : 'Search phone, trip #, client, delayed notes...'
            }
            className="w-full rounded-2xl bg-slate-50 border border-slate-200 pl-10 pr-9 py-2.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-cairo-500 focus:outline-none transition"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[92%] max-w-[440px] space-y-2 pointer-events-none no-print">
          {toasts.map((t) => {
            const cls =
              t.tone === 'success'
                ? 'bg-emerald-600 text-white'
                : t.tone === 'danger'
                ? 'bg-red-600 text-white'
                : t.tone === 'warning'
                ? 'bg-amber-500 text-white'
                : 'bg-cairo-900 text-white';
            return (
              <div
                key={t.id}
                className={`pointer-events-auto rounded-2xl px-4 py-2.5 text-xs font-bold shadow-xl flex items-center justify-between gap-2 ${cls}`}
              >
                <span>{t.text}</span>
                <button type="button" onClick={() => dismissToast(t.id)} className="opacity-80 hover:opacity-100">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 px-4 py-4 pb-28 overflow-y-auto">
        {children}

        {/* Developer Credit & Download Count Footer */}
        <footer className="mt-8 mb-2 rounded-2xl bg-cairo-50/70 border border-cairo-100 px-4 py-3 text-center no-print">
          <div className="text-xs font-extrabold text-cairo-900">
            ✈️ CairoServce Now
          </div>
          <div className="text-[11px] text-slate-600 mt-0.5">
            Developed by <span className="font-extrabold text-cairo-800">Ashraf Salah</span>
          </div>
          <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-bold text-cairo-700 bg-white px-3 py-1 rounded-full border border-cairo-100">
            <Download className="w-3 h-3" />
            <span>{downloadCount.toLocaleString()} Downloads</span>
          </div>
        </footer>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-2 pt-2 pb-3 flex items-center justify-around no-print">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center rounded-2xl px-3 py-1.5 transition ${
                active
                  ? 'bg-cairo-800 text-white shadow-soft'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-extrabold mt-0.5">
                {language === 'ar' ? item.ar : item.label}
              </span>
              {item.id === 'trips' && pendingPostCount > 0 && (
                <span className="absolute -top-1 -right-0.5 min-w-[16px] h-4 rounded-full bg-red-600 text-white text-[9px] font-black flex items-center justify-center px-1">
                  {pendingPostCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Shift / Assignment Number Launch Prompt */}
      <QuickModal
        open={showShiftPrompt}
        onClose={() => setShiftNumber('SH-101')}
        title="Enter Shift / Assignment Number"
        subtitle="أدخل رقم الوردية أو التكليف لبدء العمل"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setShiftNumber(shiftDraft.trim() || 'SH-101');
          }}
          className="space-y-3"
        >
          <input
            type="text"
            autoFocus
            value={shiftDraft}
            onChange={(e) => setShiftDraft(e.target.value)}
            placeholder="e.g., SH-204 or A-12"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold focus:bg-white focus:border-cairo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-cairo-800 text-white py-3 text-sm font-extrabold shadow-btn"
          >
            Start Shift / ابدأ الوردية
          </button>
        </form>
      </QuickModal>

      {/* Rapid SOS Issue Modal */}
      <QuickModal
        open={sosOpen}
        onClose={() => setSosOpen(false)}
        title="🚨 Rapid Issue Broadcast"
        subtitle="Alerts all active staff & managers immediately"
      >
        <form onSubmit={handleSendSos} className="space-y-3">
          <div className="rounded-2xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-800">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Use this for urgent gate changes, delays, passenger emergencies, or security coordination.</span>
          </div>
          <textarea
            rows={3}
            required
            value={sosText}
            onChange={(e) => setSosText(e.target.value)}
            placeholder="Describe the urgent issue, gate, flight #, or required help..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm focus:bg-white focus:border-red-500 focus:outline-none"
          />
          <button
            type="submit"
            className="w-full rounded-2xl bg-red-600 text-white py-3 text-sm font-extrabold shadow-btn hover:bg-red-700"
          >
            Broadcast Urgent Alert Now
          </button>
        </form>
      </QuickModal>

      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onReplaySplash={onReplaySplash}
      />
    </div>
  );
};
