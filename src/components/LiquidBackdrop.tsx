import { useState } from 'react';

interface LiquidBackdropProps {
  theme: 'light' | 'dark';
}

const LIGHT_BG = '/src/assets/images/liquid_glass_light_bg_1798104274628.jpg';
const DARK_BG = '/src/assets/images/liquid_glass_dark_bg_1798104275952.jpg';

export function LiquidBackdrop({ theme }: LiquidBackdropProps) {
  const [lightErr, setLightErr] = useState(false);
  const [darkErr, setDarkErr] = useState(false);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Fallback luminous gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#eef6fb] via-[#f4f9fc] to-[#e4f2f4] dark:from-[#040912] dark:via-[#071222] dark:to-[#04141d]" />

      {/* Generated optical glass wallpapers cross-faded */}
      {!lightErr && (
        <img
          src={LIGHT_BG}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setLightErr(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            theme === 'light' ? 'opacity-90' : 'opacity-0'
          }`}
        />
      )}
      {!darkErr && (
        <img
          src={DARK_BG}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setDarkErr(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            theme === 'dark' ? 'opacity-95' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle slow-drifting caustic orbs for living liquid refraction */}
      <div className="animate-orb-a absolute -top-32 -right-24 h-[44vw] w-[44vw] max-h-[540px] max-w-[540px] rounded-full bg-sky-300/25 blur-[95px] dark:bg-sky-500/18" />
      <div className="animate-orb-b absolute -bottom-40 -left-24 h-[46vw] w-[46vw] max-h-[560px] max-w-[560px] rounded-full bg-teal-200/30 blur-[100px] dark:bg-teal-400/14" />

      {/* Measured contrast veil so text stays razor crisp */}
      <div className="absolute inset-0 bg-white/15 dark:bg-slate-950/25" />
    </div>
  );
}
