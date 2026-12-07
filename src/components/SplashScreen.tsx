import React, { useEffect } from 'react';
import { TblLogo } from './BrandLogos';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 2100);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <main className="min-h-dvh w-full bg-[#1f4e79] flex flex-col items-center justify-between px-6 py-10 text-center select-none relative overflow-hidden">
      {/* Subtle radial depth lighting matching corporate maritime navy */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(91, 155, 213, 0.35), transparent 65%)',
        }}
      />

      <div className="h-6" aria-hidden="true" />

      <button
        type="button"
        onClick={onFinish}
        aria-label="Entrar no TBL APP Operação Trigo OCRIM"
        className="relative z-10 flex flex-col items-center justify-center gap-7 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#f4c430] rounded-2xl p-4 transition-transform active:scale-[0.98] cursor-pointer"
      >
        <TblLogo size="lg" onDark />

        <h1 className="text-[#f4c430] font-extrabold tracking-wide leading-snug text-2xl sm:text-3xl drop-shadow-sm text-balance">
          <span className="block">TBL APP</span>
          <span className="block">OPERAÇÃO TRIGO</span>
          <span className="block">OCRIM</span>
        </h1>
      </button>

      <footer className="relative z-10 w-full pb-2">
        <p className="font-mono-tabular text-xs sm:text-sm text-[#d9e8f6]/90 tracking-tight">
          Desenvolvido por:. Emmili O. Gonçalves
        </p>
      </footer>
    </main>
  );
};
