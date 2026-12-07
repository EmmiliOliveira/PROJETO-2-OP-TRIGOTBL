import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, FileSpreadsheet, PlayCircle } from 'lucide-react';
import type { Operation } from '../types/operation';
import {
  formatDurationClock,
  formatExcelDate,
  getActivePauseElapsedMs,
  getTotalPausedMs,
} from '../utils/operationLogic';
import { exportAndShareOcrimExcel } from '../utils/excelExport';
import { TblLogo } from './BrandLogos';
import { OperationDetailModal } from './OperationDetailModal';

interface HistoryScreenProps {
  operations: Operation[];
  onBackHome: () => void;
  onResumeOperation: (operationId: string) => void;
  onContinueActiveOperation: (operationId: string) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  operations,
  onBackHome,
  onResumeOperation,
  onContinueActiveOperation,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedCompleted, setSelectedCompleted] = useState<Operation | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const hasPaused = operations.some((op) => op.status === 'PARALISADA');

  // Tick every second while any operation is paused so the live stopwatch updates smoothly
  useEffect(() => {
    if (!hasPaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasPaused]);

  const sortedOperations = useMemo(() => {
    const rank = (status: Operation['status']) => {
      if (status === 'PARALISADA') return 0;
      if (status === 'EM_ANDAMENTO') return 1;
      return 2;
    };
    return [...operations].sort((a, b) => {
      const rDiff = rank(a.status) - rank(b.status);
      if (rDiff !== 0) return rDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [operations]);

  const completedByShip = useMemo(() => {
    const map = new Map<string, Operation[]>();
    for (const op of operations) {
      if (op.status !== 'CONCLUIDA') continue;
      const list = map.get(op.navio) ?? [];
      list.push(op);
      map.set(op.navio, list);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 1);
  }, [operations]);

  const handleConsolidatedExport = async (navio: string, ops: Operation[]) => {
    try {
      const chronological = [...ops].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const res = await exportAndShareOcrimExcel(chronological);
      setExportMessage(
        `Planilha consolidada do navio ${navio} (${chronological.length} balsas) gerada: ${res.filename}`
      );
    } catch {
      setExportMessage('Não foi possível gerar a planilha consolidada.');
    }
  };

  return (
    <div
      className="min-h-dvh w-full flex flex-col"
      style={{
        background:
          'linear-gradient(180deg, #e5f1fc 0%, #d4e6f8 60%, #c6dff6 100%)',
      }}
    >
      {/* Frosted Top App Bar matching Granel visual system */}
      <header className="sticky top-0 z-20 w-full bg-white/80 backdrop-blur-md border-b border-[#cde0f2]">
        <div className="max-w-md md:max-w-2xl mx-auto px-4 min-h-[56px] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Voltar para tela inicial"
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#17416b] hover:bg-[#e5f0fb] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2b65a3]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <TblLogo size="sm" className="h-8" />
            <h1 className="text-base sm:text-lg font-extrabold text-[#164069] tracking-tight whitespace-nowrap">
              Histórico de Operações
            </h1>
          </div>

          <span className="font-mono-tabular text-xs font-extrabold text-[#164069] bg-[#e6f1fb] border border-[#c5ddf4] rounded-lg px-2.5 py-1">
            {operations.length}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-2xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
        {/* Consolidated Ship Excel Action */}
        {completedByShip.length > 0 && (
          <section
            aria-label="Exportar planilha consolidada por navio"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {completedByShip.map(([navio, ops]) => (
              <button
                key={navio}
                type="button"
                onClick={() => handleConsolidatedExport(navio, ops)}
                className="min-h-[42px] px-4 py-2 rounded-2xl bg-gradient-to-b from-[#5d923c] to-[#4a782d] hover:from-[#538534] hover:to-[#3f6a25] border border-[#395e22] text-white text-xs font-bold inline-flex items-center gap-2 shadow-[0_6px_14px_-5px_rgba(57,94,34,0.42)] transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>
                  Excel Consolidado: {navio} ({ops.length} balsas)
                </span>
              </button>
            ))}
          </section>
        )}

        {exportMessage && (
          <div
            role="status"
            className="rounded-2xl bg-[#ecf8ef] border border-[#4b8a3f] text-[#1c4b22] px-4 py-3 text-xs font-semibold text-center [overflow-wrap:anywhere] shadow-xs"
          >
            {exportMessage}
          </div>
        )}

        {sortedOperations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-6 bg-white border border-[#d4e4f4] rounded-3xl shadow-[0_10px_28px_-8px_rgba(22,64,105,0.12)]">
            <p className="text-base font-bold text-[#164069]">
              Nenhuma operação registrada ainda.
            </p>
            <p className="text-xs text-[#557494] mt-1">
              Inicie uma nova operação na tela principal para acompanhar e gerar a planilha Excel.
            </p>
          </div>
        ) : (
          <ul
            data-testid="history-operations-list"
            className="flex flex-col gap-3.5 pb-6"
          >
            {sortedOperations.map((op) => {
              const isPaused = op.status === 'PARALISADA';
              const isActive = op.status === 'EM_ANDAMENTO';
              const pausedMs = isPaused
                ? getActivePauseElapsedMs(op, nowMs)
                : getTotalPausedMs(op, nowMs);

              const handleCardClick = () => {
                if (isPaused) {
                  onResumeOperation(op.id);
                } else if (isActive) {
                  onContinueActiveOperation(op.id);
                } else {
                  setSelectedCompleted(op);
                }
              };

              return (
                <li key={op.id}>
                  <button
                    type="button"
                    onClick={handleCardClick}
                    aria-label={`${op.code}, status ${
                      isPaused
                        ? 'Paralisada — tocar para retomar'
                        : isActive
                          ? 'Em andamento — tocar para continuar'
                          : 'Concluída — tocar para consultar'
                    }`}
                    className="w-full min-h-[86px] rounded-2xl overflow-hidden flex items-stretch text-left border border-[#d2e3f4] bg-white hover:border-[#8bb9e6] active:scale-[0.99] shadow-[0_6px_18px_-6px_rgba(22,64,105,0.14)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
                  >
                    {/* Left Content: Operation Code + Metadata */}
                    <div className="flex-1 min-w-0 px-4 py-3.5 flex flex-col justify-center">
                      <p className="font-mono-tabular text-xs sm:text-sm font-extrabold text-[#164069] leading-snug break-all">
                        {op.code}
                      </p>
                      <p className="text-xs font-medium text-[#557494] mt-1 truncate">
                        PLF {op.plf} · {formatExcelDate(op.createdAt)}
                      </p>
                    </div>

                    {/* Right Status Block */}
                    {isPaused ? (
                      <div className="w-[128px] sm:w-[152px] shrink-0 bg-[#fef6dc] border-l-2 border-[#e3c05e] px-2.5 py-2.5 flex flex-col items-center justify-center text-center">
                        <span className="text-xs font-extrabold text-[#9a6700] tracking-wide">
                          PARALISADA
                        </span>
                        <span
                          data-testid={`paused-timer-${op.id}`}
                          className="font-mono-tabular text-sm sm:text-base font-extrabold text-[#7a5000] mt-0.5"
                        >
                          {formatDurationClock(pausedMs)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9a6700] mt-0.5">
                          <PlayCircle className="w-3 h-3" />
                          Retomar
                        </span>
                      </div>
                    ) : isActive ? (
                      <div className="w-[128px] sm:w-[152px] shrink-0 bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] border-l border-[#2c66a3] px-2.5 py-2.5 flex flex-col items-center justify-center text-center text-white">
                        <span className="text-xs font-extrabold tracking-wide">
                          EM ANDAMENTO
                        </span>
                        <span className="text-[10px] font-semibold text-white/90 mt-1">
                          Continuar
                        </span>
                      </div>
                    ) : (
                      <div className="w-[128px] sm:w-[152px] shrink-0 bg-[#e4f3dc] border-l-2 border-[#82b366] px-2.5 py-2.5 flex flex-col items-center justify-center text-center">
                        <span className="text-xs sm:text-sm font-extrabold text-[#24571f] tracking-wide">
                          CONCLUÍDA
                        </span>
                        {pausedMs > 0 && (
                          <span className="font-mono-tabular text-[10px] font-bold text-[#376b30] mt-1">
                            Parado: {formatDurationClock(pausedMs)}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {selectedCompleted && (
        <OperationDetailModal
          operation={selectedCompleted}
          onClose={() => setSelectedCompleted(null)}
        />
      )}
    </div>
  );
};
