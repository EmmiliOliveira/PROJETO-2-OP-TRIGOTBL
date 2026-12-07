import React, { useState } from 'react';
import { CheckCircle2, FileSpreadsheet, FileText, Info, Share2 } from 'lucide-react';
import type { Operation } from '../types/operation';
import { exportAndShareOcrimExcel } from '../utils/excelExport';
import { TblLogo } from './BrandLogos';

interface FinalizeScreenProps {
  operation: Operation;
  onSaveAndReturnHome: () => void;
}

export const FinalizeScreen: React.FC<FinalizeScreenProps> = ({
  operation,
  onSaveAndReturnHome,
}) => {
  const [feedback, setFeedback] = useState<{
    type: 'info' | 'success' | 'error';
    message: string;
  } | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleReportPending = () => {
    setFeedback({
      type: 'info',
      message:
        'Botão reservado para o relatório PDF: o modelo do relatório ainda não foi anexado.',
    });
  };

  const handleSendExcel = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setFeedback(null);
    try {
      const result = await exportAndShareOcrimExcel([operation]);
      setFeedback({
        type: 'success',
        message:
          result.method === 'web-share'
            ? `Planilha "${result.filename}" pronta para compartilhar no WhatsApp.`
            : `Planilha Excel "${result.filename}" baixada com sucesso.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Não foi possível gerar a planilha Excel. Tente novamente.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleSendReportAndExcel = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setFeedback(null);
    try {
      const result = await exportAndShareOcrimExcel([operation]);
      setFeedback({
        type: 'info',
        message: `Excel "${result.filename}" exportado. O envio conjunto do relatório PDF será ativado assim que o modelo for cadastrado.`,
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Não foi possível gerar a planilha Excel. Tente novamente.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main
      className="min-h-dvh w-full flex flex-col items-center justify-between px-5 py-8"
      style={{
        background:
          'linear-gradient(180deg, #e5f1fc 0%, #d4e6f8 60%, #c6dff6 100%)',
      }}
    >
      <div className="w-full max-w-md flex-1 flex flex-col items-center justify-center gap-5">
        <header className="flex flex-col items-center">
          <TblLogo size="md" />
        </header>

        {/* Hero Summary Banner matching Granel visual system */}
        <section className="w-full rounded-3xl bg-gradient-to-b from-[#4e90d2] to-[#3a7dc1] border border-[#2c66a3] px-5 py-4 shadow-[0_10px_24px_-8px_rgba(26,75,130,0.42)] text-center">
          <p className="font-mono-tabular text-xs sm:text-sm font-extrabold text-white tracking-wide break-all">
            {operation.code}
          </p>
          <p className="text-xs font-medium text-white/90 mt-1.5">
            Operação concluída e salva automaticamente no Histórico
          </p>
        </section>

        {/* Elevated White Action Card containing the exact 4 buttons */}
        <section className="w-full rounded-3xl bg-white border border-[#d4e4f4] p-5 shadow-[0_10px_28px_-8px_rgba(22,64,105,0.14)] flex flex-col gap-3.5">
          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold border flex items-start gap-2.5 overflow-hidden ${
                feedback.type === 'success'
                  ? 'bg-[#ecf8ef] border-[#4b8a3f] text-[#1c4b22]'
                  : feedback.type === 'error'
                    ? 'bg-[#fef2f2] border-[#dc2626] text-[#991b1b]'
                    : 'bg-[#fef6dc] border-[#e3c05e] text-[#6b4d00]'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="min-w-0 [overflow-wrap:anywhere]">{feedback.message}</span>
            </div>
          )}

          {/* 1. ENVIAR RELATÓRIO (Burnt Orange - reserved button per user request) */}
          <button
            type="button"
            onClick={handleReportPending}
            className="w-full min-h-[56px] px-5 rounded-2xl bg-gradient-to-b from-[#d4671b] to-[#b8510d] hover:from-[#c55d16] hover:to-[#a5470a] active:scale-[0.985] border border-[#8f3f09] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-[0_6px_16px_-5px_rgba(165,71,10,0.45)] transition-all cursor-pointer flex items-center justify-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
          >
            <FileText className="w-5 h-5 shrink-0" />
            <span>ENVIAR RELATÓRIO</span>
          </button>

          {/* 2. ENVIAR EXCEL (Forest Green) */}
          <button
            type="button"
            onClick={handleSendExcel}
            disabled={isExporting}
            className="w-full min-h-[56px] px-5 rounded-2xl bg-gradient-to-b from-[#5d923c] to-[#4a782d] hover:from-[#538534] hover:to-[#3f6a25] active:scale-[0.985] disabled:opacity-60 border border-[#395e22] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-[0_6px_16px_-5px_rgba(57,94,34,0.45)] transition-all cursor-pointer flex items-center justify-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
          >
            <FileSpreadsheet className="w-5 h-5 shrink-0" />
            <span>{isExporting ? 'GERANDO EXCEL...' : 'ENVIAR EXCEL'}</span>
          </button>

          {/* 3. ENVIAR RELATÓRIO E EXCEL (Deep Cobalt Blue) */}
          <button
            type="button"
            onClick={handleSendReportAndExcel}
            disabled={isExporting}
            className="w-full min-h-[56px] px-5 rounded-2xl bg-gradient-to-b from-[#3662ab] to-[#264b8a] hover:from-[#2e579b] hover:to-[#1f4078] active:scale-[0.985] disabled:opacity-60 border border-[#1d3969] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-[0_6px_16px_-5px_rgba(29,57,105,0.45)] transition-all cursor-pointer flex items-center justify-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
          >
            <Share2 className="w-5 h-5 shrink-0" />
            <span>ENVIAR RELATÓRIO E EXCEL</span>
          </button>

          {/* 4. SALVAR OPERAÇÃO (Signature Gradient Steel Blue) */}
          <button
            type="button"
            onClick={onSaveAndReturnHome}
            className="w-full min-h-[56px] px-5 rounded-2xl bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] hover:from-[#4586c9] hover:to-[#3273b5] active:scale-[0.985] border border-[#2c66a3] text-white font-extrabold text-sm sm:text-base tracking-wide shadow-[0_6px_16px_-5px_rgba(26,75,130,0.42)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
          >
            SALVAR OPERAÇÃO
          </button>
        </section>
      </div>

      <footer className="w-full text-center pt-5 pb-1">
        <p className="font-mono-tabular text-xs text-[#184169]">
          Desenvolvido por: Emmili O. Gonçalves
        </p>
      </footer>
    </main>
  );
};
