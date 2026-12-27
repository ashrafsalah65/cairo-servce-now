import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  Plane,
  ArrowLeft,
  Eye,
  EyeOff,
  Briefcase,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { JOB_TITLES, WORK_LOCATIONS } from '../utils/helpers';
import type { JobTitle, WorkLocation } from '../types';

interface AuthScreensProps {
  onReplaySplash: () => void;
}

export const AuthScreens: React.FC<AuthScreensProps> = ({ onReplaySplash }) => {
  const { login, register, users, downloadCount } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPwd, setShowPwd] = useState(false);

  // Login fields
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [whoAreYou, setWhoAreYou] = useState('');
  const [securityStatement, setSecurityStatement] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Registration fields
  const [regName, setRegName] = useState('');
  const [regJobTitle, setRegJobTitle] = useState<JobTitle>('Employee');
  const [regLocation, setRegLocation] = useState<WorkLocation>('Terminal 3');
  const [regPrimaryPhone, setRegPrimaryPhone] = useState('');
  const [regSecondaryPhone, setRegSecondaryPhone] = useState('');
  const [regLandline, setRegLandline] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regSecurity, setRegSecurity] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !password) {
      setError('Please enter your name and password.');
      return;
    }
    const res = login(name, password, securityStatement, whoAreYou);
    if (!res.ok) setError(res.error || 'Login failed');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regName.trim() || !regPrimaryPhone.trim() || !regPassword || !regSecurity.trim()) {
      setError('Please complete all required fields including Security Statement.');
      return;
    }
    if (regPassword !== regConfirm) {
      setError('Password and confirmation do not match.');
      return;
    }
    const res = register({
      name: regName.trim(),
      jobTitle: regJobTitle,
      workLocation: regLocation,
      primaryPhone: regPrimaryPhone.trim(),
      secondaryPhone: regSecondaryPhone.trim(),
      landline: regLandline.trim(),
      password: regPassword,
      securityStatement: regSecurity.trim(),
    });
    if (!res.ok) {
      setError(res.error || 'Could not save registration.');
      return;
    }
    // Transfer back to login pre-filled cleanly
    setName(regName.trim());
    setWhoAreYou(regJobTitle);
    setPassword('');
    setSecurityStatement('');
    setSuccessMsg(`✅ تم حفظ بيانات "${regName.trim()}" بنجاح! أدخل كلمة المرور والعبارة الأمنية للدخول.`);
    setMode('login');
  };

  const fillDemo = (account: 'manager' | 'staff') => {
    const target = account === 'manager' ? users[0] : users[1];
    if (!target) return;
    setName(target.name);
    setPassword(target.password);
    setWhoAreYou(target.jobTitle);
    setSecurityStatement(target.securityStatement);
    setError('');
  };

  return (
    <div className="mobile-shell flex flex-col justify-between bg-white px-5 py-6 overflow-y-auto">
      {/* Top Bar */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={onReplaySplash}
            className="flex items-center gap-1.5 text-xs font-bold text-cairo-800 bg-cairo-50 px-3 py-1.5 rounded-full hover:bg-cairo-100 transition"
          >
            <Plane className="w-3.5 h-3.5" />
            <span>CairoServce Now</span>
          </button>
          {mode === 'register' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="flex items-center gap-1 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          )}
        </div>

        {/* Bold Arabic Welcome Header + Man in Suit Side */}
        {mode === 'login' ? (
          <div className="relative flex items-center justify-between bg-white rounded-3xl border border-slate-100 shadow-card p-4 mb-5 overflow-hidden">
            <div className="flex-1 pr-2">
              <h1
                className="text-3xl font-black text-cairo-900 leading-tight"
                dir="rtl"
                style={{ textAlign: 'left' }}
              >
                أهلاً وسهلاً
              </h1>
              <p className="text-xs font-bold text-cairo-600 mt-1">
                Welcome to CairoServce Now
              </p>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                Sign in with your authorized name, password & security statement.
              </p>
            </div>
            <div className="w-24 h-28 shrink-0 rounded-2xl overflow-hidden bg-white border border-slate-100 flex items-end justify-center">
              <img
                src="./images/login-host.jpg"
                alt="Welcoming staff in suit"
                className="w-full h-full object-cover object-top"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).replaceWith(
                    Object.assign(document.createElement('div'), {
                      textContent: '🤵',
                      className: 'text-5xl pb-2',
                    })
                  );
                }}
              />
            </div>
          </div>
        ) : (
          <div className="mb-4">
            <h1 className="text-2xl font-black text-cairo-900">First-Time Registration</h1>
            <p className="text-xs font-bold text-cairo-600" dir="rtl" style={{ textAlign: 'left' }}>
              تسجيل الدخول لأول مرة — البيانات الأساسية
            </p>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            ⚠️ {error}
          </div>
        )}

        {successMsg && mode === 'login' && (
          <div className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800" dir="rtl">
            {successMsg}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                User Name / الاسم
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ashraf Salah"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-cairo-500 focus:outline-none focus:ring-2 focus:ring-cairo-100 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password / كلمة المرور
              </label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm font-medium focus:bg-white focus:border-cairo-500 focus:outline-none focus:ring-2 focus:ring-cairo-100 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Who are you? / من أنت؟
              </label>
              <select
                value={whoAreYou}
                onChange={(e) => setWhoAreYou(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-cairo-500 focus:outline-none focus:ring-2 focus:ring-cairo-100 transition"
              >
                <option value="">Select role or identity...</option>
                {JOB_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cairo-600" />
                <span>Security Statement / العبارة الأمنية</span>
              </label>
              <input
                type="text"
                value={securityStatement}
                onChange={(e) => setSecurityStatement(e.target.value)}
                placeholder="Authorized access phrase"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium focus:bg-white focus:border-cairo-500 focus:outline-none focus:ring-2 focus:ring-cairo-100 transition"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-cairo-800 to-cairo-600 text-white py-3.5 text-sm font-extrabold shadow-btn hover:brightness-105 active:scale-[0.98] transition flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / دخول</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className="w-full rounded-2xl border-2 border-cairo-200 bg-cairo-50 text-cairo-800 py-3 text-sm font-extrabold hover:bg-cairo-100 active:scale-[0.98] transition flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>First-time login / تسجيل لأول مرة</span>
            </button>

            {/* Quick Demo Fillers */}
            <div className="pt-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Quick Demo Access
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('manager')}
                  className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 text-[11px] font-bold transition text-left"
                >
                  👨‍💼 Manager Demo
                  <div className="text-[10px] font-normal text-slate-500">Ashraf Salah</div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('staff')}
                  className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 text-[11px] font-bold transition text-left"
                >
                  👩‍💼 Staff Demo
                  <div className="text-[10px] font-normal text-slate-500">Nourhan Hassan</div>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3 pb-4">
            <input
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Full Name / الاسم بالكامل *"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-cairo-500 focus:outline-none"
            />

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                  <Briefcase className="w-3 h-3" /> Job Title / المسمى الوظيفي *
                </label>
                <select
                  value={regJobTitle}
                  onChange={(e) => setRegJobTitle(e.target.value as JobTitle)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cairo-500 focus:outline-none"
                >
                  {JOB_TITLES.map((j) => (
                    <option key={j} value={j}>
                      {j}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  📍 Work Location / موقع العمل *
                </label>
                <select
                  value={regLocation}
                  onChange={(e) => setRegLocation(e.target.value as WorkLocation)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cairo-500 focus:outline-none"
                >
                  {WORK_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <input
              type="tel"
              required
              value={regPrimaryPhone}
              onChange={(e) => setRegPrimaryPhone(e.target.value)}
              placeholder="Primary Phone Number *"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-cairo-500 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="tel"
                value={regSecondaryPhone}
                onChange={(e) => setRegSecondaryPhone(e.target.value)}
                placeholder="Secondary Phone"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:bg-white focus:border-cairo-500 focus:outline-none"
              />
              <input
                type="tel"
                value={regLandline}
                onChange={(e) => setRegLandline(e.target.value)}
                placeholder="Landline Number"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs focus:bg-white focus:border-cairo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Password *"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cairo-500 focus:outline-none"
              />
              <input
                type="password"
                required
                value={regConfirm}
                onChange={(e) => setRegConfirm(e.target.value)}
                placeholder="Confirm Password *"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-cairo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-cairo-800 mb-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Security Statement / العبارة الأمنية *
              </label>
              <input
                type="text"
                required
                value={regSecurity}
                onChange={(e) => setRegSecurity(e.target.value)}
                placeholder="Unique phrase to verify authorized access"
                className="w-full rounded-2xl border border-cairo-200 bg-cairo-50 px-4 py-2.5 text-sm focus:bg-white focus:border-cairo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-cairo-800 to-cairo-600 text-white py-3.5 text-sm font-extrabold shadow-btn hover:brightness-105 transition"
            >
              Save & Return to Login / حفظ وتسجيل
            </button>
          </form>
        )}
      </div>

      {/* Footer Credits */}
      <div className="pt-4 mt-4 border-t border-slate-100 text-center text-[11px] text-slate-500">
        Developed by <span className="font-extrabold text-cairo-800">Ashraf Salah</span>
        <span className="mx-2 text-slate-300">•</span>
        <span>Downloads: <strong className="text-cairo-700">{downloadCount.toLocaleString()}</strong></span>
      </div>
    </div>
  );
};
