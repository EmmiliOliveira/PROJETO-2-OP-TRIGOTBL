import React from 'react';
import { History, Ship } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { TblLogo } from './BrandLogos';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeScreenProps {
  onStartOperation: () => void;
  onOpenHistory: () => void;
  totalOperationsCount: number;
  pausedCount: number;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStartOperation,
  onOpenHistory,
  totalOperationsCount,
  pausedCount,
}) => {
  const isOnline = useOnlineStatus();

  return (
    <main
      className="min-h-dvh w-full flex flex-col items-center justify-between px-5 sm:px-6 py-6 sm:py-8"
      style={{
        background:
          'linear-gradient(180deg, #dcecfb 0%, #c8e0f7 52%, #b7d5f4 100%)',
      }}
    >
      {/* Top Row matching Granel Home Screenshot: Offline ready text + Instalar App button */}
      <div className="w-full max-w-md md:max-w-2xl flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-semibold text-[#164069]">
          {isOnline ? 'Offline pronto' : 'Modo offline ativo'}
        </span>
        <PWAInstallButton />
      </div>

      <div className="w-full max-w-md flex flex-col items-center justify-center gap-8">
        <header className="flex flex-col items-center text-center gap-4">
          <TblLogo size="lg" />
          <h1 className="text-[26px] sm:text-3xl font-extrabold text-[#164069] tracking-tight leading-tight">
            Operação Trigo OCRIM
          </h1>
        </header>

        <nav
          aria-label="Menu principal"
          className="w-full max-w-[340px] flex flex-col gap-4 mt-1"
        >
          {/* Primary Signature Gradient Blue Button matching Granel reference */}
          <button
            type="button"
            onClick={onStartOperation}
            className="w-full min-h-[64px] px-6 rounded-2xl bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] hover:from-[#4586c9] hover:to-[#3273b5] active:scale-[0.985] border border-[#2c66a3] text-white font-bold text-xl tracking-tight shadow-[0_8px_20px_-6px_rgba(26,75,130,0.48)] transition-all cursor-pointer flex items-center justify-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
          >
            <Ship className="w-6 h-6 text-[#ffd166] shrink-0 stroke-[2.2]" />
            <span>Operação</span>
          </button>

          {/* Secondary Signature Gradient Blue Button with Dark Navy Count Pill */}
          <button
            type="button"
            onClick={onOpenHistory}
            className="w-full min-h-[64px] px-6 rounded-2xl bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] hover:from-[#4586c9] hover:to-[#3273b5] active:scale-[0.985] border border-[#2c66a3] text-white font-bold text-xl tracking-tight shadow-[0_8px_20px_-6px_rgba(26,75,130,0.48)] transition-all cursor-pointer flex items-center justify-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
          >
            <History className="w-6 h-6 text-white/95 shrink-0 stroke-[2.2]" />
            <span>Histórico</span>
            <span className="font-mono-tabular text-sm font-extrabold text-white bg-[#1e4d7b]/75 rounded-lg px-2.5 py-0.5 leading-snug">
              {totalOperationsCount}
            </span>
          </button>

          {pausedCount > 0 && (
            <p className="text-center text-xs font-bold text-[#8a5d00] bg-[#fef6dc] border border-[#e4c368] rounded-xl py-2 px-3 shadow-xs">
              {pausedCount} {pausedCount === 1 ? 'operação paralisada aguardando retorno' : 'operações paralisadas aguardando retorno'}
            </p>
          )}
        </nav>
      </div>

      <footer className="w-full text-center pt-6 pb-2">
        <p className="font-mono-tabular text-xs sm:text-sm font-medium text-[#184169] tracking-tight">
          Desenvolvido por: Emmili O. Gonçalves
        </p>
      </footer>
    </main>
  );
};
