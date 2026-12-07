import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  FileSpreadsheet,
  PlayCircle,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { DeletedOperation, Operation } from '../types/operation';
import {
  formatDurationClock,
  formatExcelDate,
  formatExcelPauseDateTime,
  getActivePauseElapsedMs,
  getTotalPausedMs,
} from '../utils/operationLogic';
import { exportAndShareOcrimExcel } from '../utils/excelExport';
import { TblLogo } from './BrandLogos';
import { OperationDetailModal } from './OperationDetailModal';

interface HistoryScreenProps {
  operations: Operation[];
  trashOperations: DeletedOperation[];
  onBackHome: () => void;
  onResumeOperation: (operationId: string) => void;
  onContinueActiveOperation: (operationId: string) => void;
  onMoveToTrash: (operationId: string) => void;
  onRestoreFromTrash: (operationId: string) => void;
  onPermanentDelete: (operationId: string) => void;
  onEmptyTrash: () => void;
  onEditOperationStageTime: (
    operationId: string,
    stageIndex: number,
    newIso: string
  ) => void;
  onEditOperationPause: (
    operationId: string,
    pauseId: string,
    patch: { motivo: string; startTimestamp: string; endTimestamp: string | null }
  ) => void;
  onDeleteOperationPause: (operationId: string, pauseId: string) => void;
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  operations,
  trashOperations,
  onBackHome,
  onResumeOperation,
  onContinueActiveOperation,
  onMoveToTrash,
  onRestoreFromTrash,
  onPermanentDelete,
  onEmptyTrash,
  onEditOperationStageTime,
  onEditOperationPause,
  onDeleteOperationPause,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedCompletedId, setSelectedCompletedId] = useState<string | null>(null);
  const [viewTrash, setViewTrash] = useState(false);
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    undoId?: string;
  } | null>(null);

  const hasPaused = operations.some((op) => op.status === 'PARALISADA');

  useEffect(() => {
    if (!hasPaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasPaused]);

  // Keep modal synced with latest edited operation state
  const selectedCompleted = useMemo(
    () => operations.find((op) => op.id === selectedCompletedId) ?? null,
    [operations, selectedCompletedId]
  );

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

  const sortedTrash = useMemo(
    () =>
      [...trashOperations].sort(
        (a, b) => new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime()
      ),
    [trashOperations]
  );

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
      setStatusMessage({
        text: `Planilha consolidada do navio ${navio} (${chronological.length} balsas) gerada: ${res.filename}`,
      });
    } catch {
      setStatusMessage({ text: 'Não foi possível gerar a planilha consolidada.' });
    }
  };

  const handleDeleteClick = (op: Operation) => {
    onMoveToTrash(op.id);
    setStatusMessage({
      text: `"${op.code}" movida para a Lixeira.`,
      undoId: op.id,
    });
  };

  return (
    <div
      className="min-h-dvh w-full flex flex-col"
      style={{
        background:
          'linear-gradient(180deg, #e5f1fc 0%, #d4e6f8 60%, #c6dff6 100%)',
      }}
    >
      {/* Frosted Top App Bar with Signature Granel Crimson Lixeira Button */}
      <header className="sticky top-0 z-20 w-full bg-white/80 backdrop-blur-md border-b border-[#cde0f2]">
        <div className="max-w-md md:max-w-2xl mx-auto px-4 min-h-[58px] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (viewTrash) {
                setViewTrash(false);
                setConfirmEmptyTrash(false);
              } else {
                onBackHome();
              }
            }}
            aria-label={viewTrash ? 'Voltar para o histórico' : 'Voltar para tela inicial'}
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#17416b] hover:bg-[#e5f0fb] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2b65a3]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <TblLogo size="sm" className="h-7 sm:h-8 shrink-0" />
            <h1 className="text-sm sm:text-lg font-extrabold text-[#164069] tracking-tight truncate">
              {viewTrash ? (
                'Lixeira'
              ) : (
                <>
                  <span className="sm:hidden">Histórico</span>
                  <span className="hidden sm:inline">Histórico de Operações</span>
                </>
              )}
            </h1>
          </div>

          {!viewTrash ? (
            <button
              type="button"
              onClick={() => {
                setViewTrash(true);
                setStatusMessage(null);
              }}
              aria-label={`Abrir Lixeira (${trashOperations.length} itens)`}
              className="min-h-[40px] px-3.5 rounded-2xl bg-[#e11d48] hover:bg-[#be123c] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm shadow-sm inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Lixeira</span>
              {trashOperations.length > 0 && (
                <span className="font-mono-tabular bg-black/20 rounded-md px-1.5 py-0.5 text-[11px] leading-none">
                  {trashOperations.length}
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setViewTrash(false);
                setConfirmEmptyTrash(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-[#edf4fb] hover:bg-[#dcecfb] border border-[#cde0f2] text-[#164069] font-bold text-xs cursor-pointer shrink-0"
            >
              Histórico ({operations.length})
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-2xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
        {/* Status / Undo Toast */}
        {statusMessage && (
          <div
            role="status"
            className="rounded-2xl bg-white border border-[#cde0f2] text-[#164069] px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs"
          >
            <span className="min-w-0 [overflow-wrap:anywhere]">{statusMessage.text}</span>
            {statusMessage.undoId && (
              <button
                type="button"
                onClick={() => {
                  onRestoreFromTrash(statusMessage.undoId!);
                  setStatusMessage({ text: 'Operação restaurada para o Histórico.' });
                }}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-[#3a7dc1] text-white font-extrabold text-xs cursor-pointer"
              >
                Desfazer
              </button>
            )}
          </div>
        )}

        {/* VIEW 1: TRASH BIN (LIXEIRA) */}
        {viewTrash ? (
          <>
            {sortedTrash.length > 0 && (
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#3f678f]">
                  {sortedTrash.length}{' '}
                  {sortedTrash.length === 1 ? 'operação apagada' : 'operações apagadas'}
                </p>

                {!confirmEmptyTrash ? (
                  <button
                    type="button"
                    onClick={() => setConfirmEmptyTrash(true)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fca5a5] text-[#b91c1c] font-bold text-xs cursor-pointer"
                  >
                    Esvaziar lixeira
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmEmptyTrash(false)}
                      className="min-h-[36px] px-3 rounded-xl bg-white border border-[#cde0f2] text-[#164069] font-bold text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onEmptyTrash();
                        setConfirmEmptyTrash(false);
                        setStatusMessage({ text: 'Lixeira esvaziada.' });
                      }}
                      className="min-h-[36px] px-3 rounded-xl bg-[#e11d48] text-white font-extrabold text-xs cursor-pointer"
                    >
                      Confirmar exclusão
                    </button>
                  </div>
                )}
              </div>
            )}

            {sortedTrash.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-6 bg-white border border-[#d4e4f4] rounded-3xl shadow-[0_10px_28px_-8px_rgba(22,64,105,0.12)]">
                <Trash2 className="w-10 h-10 text-[#9bb8d6] mb-3" />
                <p className="text-base font-bold text-[#164069]">
                  A lixeira está vazia.
                </p>
                <p className="text-xs text-[#557494] mt-1">
                  Operações apagadas do Histórico aparecerão aqui caso você precise restaurá-las.
                </p>
              </div>
            ) : (
              <ul data-testid="trash-operations-list" className="flex flex-col gap-3 pb-6">
                {sortedTrash.map((op) => (
                  <li
                    key={op.id}
                    className="rounded-2xl bg-white border border-[#f5c2c7] p-4 shadow-xs flex flex-col gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-mono-tabular text-xs sm:text-sm font-extrabold text-[#164069] break-all">
                        {op.code}
                      </p>
                      <p className="text-xs font-medium text-[#557494] mt-1">
                        Navio: {op.navio} · PLF: {op.plf} · Balsa: {op.balsa}
                      </p>
                      <p className="font-mono-tabular text-[11px] text-[#7a94b0] mt-0.5">
                        Apagada em: {formatExcelPauseDateTime(op.deletedAt)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreFromTrash(op.id);
                          setStatusMessage({
                            text: `"${op.code}" restaurada para o Histórico.`,
                          });
                        }}
                        aria-label={`Restaurar operação ${op.code}`}
                        className="min-h-[44px] px-3 rounded-xl bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] border border-[#2c66a3] text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Restaurar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onPermanentDelete(op.id)}
                        aria-label={`Excluir definitivamente ${op.code}`}
                        className="min-h-[44px] px-3 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fca5a5] text-[#b91c1c] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Excluir de vez</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          /* VIEW 2: ACTIVE HISTORY LIST */
          <>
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
                      setSelectedCompletedId(op.id);
                    }
                  };

                  return (
                    <li
                      key={op.id}
                      className="w-full min-h-[86px] rounded-2xl overflow-hidden flex items-stretch border border-[#d2e3f4] bg-white shadow-[0_6px_18px_-6px_rgba(22,64,105,0.14)]"
                    >
                      {/* Main Clickable Card Area */}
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
                        className="flex-1 min-w-0 flex items-stretch text-left hover:bg-[#f7fbff] active:bg-[#edf5fd] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#164069]"
                      >
                        <div className="flex-1 min-w-0 px-3.5 sm:px-4 py-3.5 flex flex-col justify-center">
                          <p className="font-mono-tabular text-xs sm:text-sm font-extrabold text-[#164069] leading-snug break-all">
                            {op.code}
                          </p>
                          <p className="text-xs font-medium text-[#557494] mt-1 truncate">
                            PLF {op.plf} · {formatExcelDate(op.createdAt)}
                          </p>
                        </div>

                        {isPaused ? (
                          <div className="w-[112px] sm:w-[138px] shrink-0 bg-[#fef6dc] border-l-2 border-[#e3c05e] px-2 py-2.5 flex flex-col items-center justify-center text-center">
                            <span className="text-[11px] sm:text-xs font-extrabold text-[#9a6700] tracking-wide">
                              PARALISADA
                            </span>
                            <span
                              data-testid={`paused-timer-${op.id}`}
                              className="font-mono-tabular text-sm font-extrabold text-[#7a5000] mt-0.5"
                            >
                              {formatDurationClock(pausedMs)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9a6700] mt-0.5">
                              <PlayCircle className="w-3 h-3" />
                              Retomar
                            </span>
                          </div>
                        ) : isActive ? (
                          <div className="w-[112px] sm:w-[138px] shrink-0 bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] border-l border-[#2c66a3] px-2 py-2.5 flex flex-col items-center justify-center text-center text-white">
                            <span className="text-[11px] sm:text-xs font-extrabold tracking-wide">
                              EM ANDAMENTO
                            </span>
                            <span className="text-[10px] font-semibold text-white/90 mt-1">
                              Continuar
                            </span>
                          </div>
                        ) : (
                          <div className="w-[112px] sm:w-[138px] shrink-0 bg-[#e4f3dc] border-l-2 border-[#82b366] px-2 py-2.5 flex flex-col items-center justify-center text-center">
                            <span className="text-[11px] sm:text-xs font-extrabold text-[#24571f] tracking-wide">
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

                      {/* Sibling Delete-to-Trash Button (never nested inside card button) */}
                      <button
                        type="button"
                        onClick={() => handleDeleteClick(op)}
                        aria-label={`Apagar operação ${op.code}`}
                        title="Mover para a Lixeira"
                        className="w-[46px] sm:w-[52px] shrink-0 bg-[#fff5f6] hover:bg-[#ffe4e8] border-l border-[#f3d1d7] text-[#be123c] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#be123c]"
                      >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </main>

      {selectedCompleted && (
        <OperationDetailModal
          operation={selectedCompleted}
          onClose={() => setSelectedCompletedId(null)}
          onEditStageTime={(stageIndex, newIso) =>
            onEditOperationStageTime(selectedCompleted.id, stageIndex, newIso)
          }
          onEditPause={(pauseId, patch) =>
            onEditOperationPause(selectedCompleted.id, pauseId, patch)
          }
          onDeletePause={(pauseId) =>
            onDeleteOperationPause(selectedCompleted.id, pauseId)
          }
        />
      )}
    </div>
  );
};
