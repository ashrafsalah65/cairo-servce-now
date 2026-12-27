import React, { useEffect, useState } from 'react';
import { Plane, ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 4000;
    const tick = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / duration) * 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(tick);
        onComplete();
      }
    }, 50);
    return () => clearInterval(tick);
  }, [onComplete]);

  return (
    <div
      className="mobile-shell flex flex-col justify-between overflow-hidden cursor-pointer select-none bg-cairo-900 text-white"
      onClick={onComplete}
    >
      {/* Layer 1: Airport Lounge with welcoming man & woman */}
      <img
        src="./images/welcome-lounge.jpg"
        alt="Cairo Airport VIP Lounge Welcome"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />

      {/* Layer 2: Cairo Terminal Building backdrop band */}
      <div className="absolute inset-x-0 bottom-0 h-[52%] overflow-hidden pointer-events-none">
        <img
          src="./images/cairo-terminal.jpg"
          alt="Cairo International Airport Terminal"
          className="w-full h-full object-cover opacity-45 mix-blend-luminosity"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cairo-900 via-cairo-900/65 to-transparent" />
      </div>

      {/* Soft blue aviation overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-cairo-900/80 via-cairo-800/35 to-cairo-900/95 pointer-events-none" />

      {/* Top branding */}
      <div className="relative z-10 px-6 pt-10 flex items-center justify-between">
        <div className="flex items-center gap-2.5 bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-2 rounded-full">
          <Plane className="w-4 h-4 text-gold-400" />
          <span className="text-xs font-bold tracking-wider uppercase">Cairo International Airport</span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
          className="text-xs font-bold text-white/90 bg-white/15 hover:bg-white/25 backdrop-blur-md px-3.5 py-1.5 rounded-full transition"
        >
          Skip
        </button>
      </div>

      {/* Center hero: Large Airbus layered over terminal & lounge */}
      <div className="relative z-10 px-4 flex flex-col items-center text-center">
        <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-white/25 mb-5 animate-float-plane bg-gradient-to-b from-sky-400/30 to-cairo-900/60">
          <img
            src="./images/airbus-hero.jpg"
            alt="Airbus Aircraft"
            className="w-full h-48 object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cairo-900/70 via-transparent to-transparent" />
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-semibold">
            <span className="bg-cairo-900/65 backdrop-blur px-2.5 py-1 rounded-full">✈️ Airbus Fleet • CAI</span>
            <span className="bg-gold-500/90 text-cairo-900 px-2.5 py-1 rounded-full font-extrabold">24/7 Service</span>
          </div>
        </div>

        <h1 className="text-3xl font-black tracking-tight text-white drop-shadow-md">
          CairoServce <span className="text-gold-400">Now</span>
        </h1>
        <p className="text-xl font-bold text-sky-100 mt-1" dir="rtl">
          أهلاً بكم في خدمة عملاء مطار القاهرة
        </p>
        <p className="text-xs text-white/80 mt-2 max-w-[290px] leading-relaxed">
          Dedicated customer service, live trip coordination, rapid communication & shift intelligence.
        </p>
      </div>

      {/* Bottom progress & CTA */}
      <div className="relative z-10 px-6 pb-9">
        <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-gold-400 to-sky-300 rounded-full transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="w-full py-3.5 rounded-2xl bg-white text-cairo-900 font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl hover:bg-sky-50 active:scale-[0.98] transition"
        >
          <span>Enter CairoServce Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
        <p className="text-center text-[11px] text-white/70 mt-3 font-medium">
          Developed by <span className="text-gold-400 font-bold">Ashraf Salah</span>
        </p>
      </div>
    </div>
  );
};
