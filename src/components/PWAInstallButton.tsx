import React, { useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Suppress button when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="min-h-[42px] px-4 py-2 rounded-2xl bg-white/95 hover:bg-white active:scale-[0.98] border border-[#cde0f2] text-[#143b63] text-xs sm:text-sm font-bold shadow-[0_6px_16px_-6px_rgba(22,64,105,0.2)] inline-flex items-center gap-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
      >
        <Smartphone className="w-4 h-4 text-[#2c66a3] shrink-0" />
        <span>Instalar App</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0f253b]/60 backdrop-blur-xs p-0 sm:p-4"
        >
          <div className="w-full max-w-sm bg-white border border-[#cde0f2] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/apple-touch-icon.png"
                  alt="Ícone TBL OCRIM"
                  className="w-12 h-12 rounded-xl border border-[#cde0f2] shadow-xs object-contain bg-white"
                />
                <div>
                  <h2
                    id="pwa-guide-title"
                    className="text-base font-extrabold text-[#164069] leading-tight"
                  >
                    Adicionar à Tela Inicial
                  </h2>
                  <p className="text-xs font-medium text-[#557494]">
                    TBL OCRIM · Ícone oficial configurado
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fechar instruções de instalação"
                className="min-h-[40px] min-w-[40px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-xl text-[#557494] hover:bg-[#edf4fb] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-[#164069] bg-[#f2f7fc] border border-[#d4e4f4] rounded-2xl p-4">
                <li>
                  <strong>1.</strong> Toque no botão <strong>Compartilhar</strong> na barra inferior do Safari.
                </li>
                <li>
                  <strong>2.</strong> Role para baixo e toque em{' '}
                  <strong>Adicionar à Tela de Início</strong>.
                </li>
                <li>
                  <strong>3.</strong> Toque em <strong>Adicionar</strong> para salvar o app com o ícone da TBL.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-[#164069] bg-[#f2f7fc] border border-[#d4e4f4] rounded-2xl p-4">
                <li>
                  <strong>1.</strong> Abra o menu do navegador (<strong>⋮</strong> no Chrome ou <strong>Compartilhar</strong> no Safari).
                </li>
                <li>
                  <strong>2.</strong> Toque em <strong>Instalar aplicativo</strong> ou{' '}
                  <strong>Adicionar à tela inicial</strong>.
                </li>
                <li>
                  <strong>3.</strong> Confirme para fixar o atalho com o ícone oficial da TBL.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] border border-[#2c66a3] text-white font-bold text-sm cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
