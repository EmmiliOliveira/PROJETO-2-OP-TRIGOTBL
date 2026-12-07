import React, { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  Check,
  Flag,
  Navigation,
  Pause,
  PauseCircle,
  Pencil,
  Play,
  RotateCcw,
  Ship,
  Trash2,
} from 'lucide-react';
import type { Operation, PauseRecord, StageKey } from '../types/operation';
import {
  STAGE_DEFINITIONS,
  buildTimelineNodes,
  formatDurationClock,
  formatExcelPauseDateTime,
  formatTimeShort,
  getDisplayStageIndex,
  getLatestPause,
  getNextStageIndex,
  getOperationElapsedMs,
  isAllStagesCompleted,
} from '../utils/operationLogic';
import { TblLogo } from './BrandLogos';
import { PauseModal } from './PauseModal';
import { EditStageModal } from './EditStageModal';
import { EditPauseModal } from './EditPauseModal';

interface ActiveOperationScreenProps {
  operation: Operation;
  onBackHome: () => void;
  onRegisterStage: () => void;
  onUndoLastStage: () => void;
  onEditStageTime: (stageIndex: number, newIso: string) => void;
  onPause: (motivo: string) => void;
  onEditPause: (
    pauseId: string,
    patch: { motivo: string; startTimestamp: string; endTimestamp: string | null }
  ) => void;
  onDeletePause: (pauseId: string) => void;
  onFinalize: () => void;
}

const STAGE_ICONS: Record<StageKey, React.FC<{ className?: string }>> = {
  SAIDA_DA_BOIA: Anchor,
  ATRACACAO_NA_OCRIM: Ship,
  INICIO: Play,
  TERMINO: Check,
  DESATRACACAO_NA_OCRIM: Navigation,
  CHEGADA_NA_BOIA: Flag,
};

export const ActiveOperationScreen: React.FC<ActiveOperationScreenProps> = ({
  operation,
  onBackHome,
  onRegisterStage,
  onUndoLastStage,
  onEditStageTime,
  onPause,
  onEditPause,
  onDeletePause,
  onFinalize,
}) => {
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [selectedPauseId, setSelectedPauseId] = useState<string | null>(null);
  const [editingStageIdx, setEditingStageIdx] = useState<number | null>(null);
  const [editingPause, setEditingPause] = useState<PauseRecord | null>(null);
  const [imgFailed, setImgFailed] = useState<Record<number, boolean>>({});
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (operation.status === 'CONCLUIDA') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [operation.status]);

  const nextStageIdx = getNextStageIndex(operation);
  const lastRegisteredIdx = nextStageIdx - 1;
  const canUndoStage = lastRegisteredIdx >= 0 && operation.status !== 'PARALISADA';
  const allCompleted = isAllStagesCompleted(operation);
  const displayStageIdx = getDisplayStageIndex(operation);
  const currentSimStage = STAGE_DEFINITIONS[displayStageIdx];
  const nextStageDef = !allCompleted ? STAGE_DEFINITIONS[nextStageIdx] : null;
  const latestPause = getLatestPause(operation);
  const timelineNodes = useMemo(() => buildTimelineNodes(operation), [operation]);
  const hasAnyPauseNodes = operation.pauses.length > 0;
  const elapsedMs = getOperationElapsedMs(operation, nowMs);

  const inspectedPause: PauseRecord | null = useMemo(() => {
    if (!selectedPauseId) return null;
    return operation.pauses.find((p) => p.id === selectedPauseId) ?? null;
  }, [operation.pauses, selectedPauseId]);

  const currentStageForPause =
    nextStageIdx === 0 ? 0 : Math.min(nextStageIdx - 1, STAGE_DEFINITIONS.length - 1);

  return (
    <div
      className="min-h-dvh w-full flex flex-col"
      style={{
        background:
          'linear-gradient(180deg, #e5f1fc 0%, #d4e6f8 60%, #c6dff6 100%)',
      }}
    >
      {/* Frosted Top App Bar matching Granel Screenshot 1 */}
      <header className="sticky top-0 z-20 w-full bg-white/80 backdrop-blur-md border-b border-[#cde0f2]">
        <div className="max-w-md md:max-w-3xl mx-auto px-4 min-h-[54px] flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Voltar para tela inicial"
            className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#17416b] hover:bg-[#e5f0fb] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2b65a3]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <TblLogo size="sm" className="h-9" />

          <span className="font-mono-tabular text-xs font-extrabold text-[#164069] bg-[#e6f1fb] border border-[#c5ddf4] rounded-lg px-2.5 py-1">
            {Math.min(nextStageIdx, 6)}/6
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md md:max-w-3xl mx-auto px-3.5 sm:px-6 py-4 flex flex-col gap-3.5 sm:gap-4">
        {/* Top Hero Gradient Blue Summary Card with 3 White Metric Tiles */}
        <section
          aria-label="Resumo da operação ativa"
          className="w-full rounded-3xl bg-gradient-to-b from-[#4e90d2] to-[#3a7dc1] border border-[#2c66a3] p-3.5 sm:p-4 shadow-[0_10px_24px_-8px_rgba(26,75,130,0.42)] flex flex-col gap-3"
        >
          <h1
            data-testid="active-operation-code"
            className="font-mono-tabular text-xs sm:text-sm font-extrabold text-white text-center tracking-wide truncate"
            title={operation.code}
          >
            {operation.code}
          </h1>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="bg-white rounded-2xl px-2 py-2.5 text-center shadow-xs">
              <p className="text-[10px] sm:text-xs font-semibold text-[#3f678f] leading-tight">
                OPERAÇÃO
              </p>
              <p
                data-testid="operation-sequence-badge"
                className="font-mono-tabular text-lg sm:text-xl font-extrabold text-[#143b63] mt-0.5 leading-tight"
              >
                #{operation.sequenceNumber}
              </p>
            </div>

            <div className="bg-white rounded-2xl px-2 py-2.5 text-center shadow-xs">
              <p className="text-[10px] sm:text-xs font-semibold text-[#3f678f] leading-tight">
                BALSA
              </p>
              <p className="font-mono-tabular text-lg sm:text-xl font-extrabold text-[#143b63] mt-0.5 leading-tight truncate">
                {operation.balsa}
              </p>
            </div>

            <div className="bg-white rounded-2xl px-2 py-2.5 text-center shadow-xs">
              <p className="text-[10px] sm:text-xs font-semibold text-[#3f678f] leading-tight">
                Tempo de OP
              </p>
              <p className="font-mono-tabular text-lg sm:text-xl font-extrabold text-[#143b63] mt-0.5 leading-tight">
                {formatDurationClock(elapsedMs)}
              </p>
            </div>
          </div>
        </section>

        {/* Elevated White Frame for Living 3D Cartoon Stage Simulation */}
        <section
          aria-label="Simulação 3D da etapa atual"
          className="w-full rounded-3xl bg-white border border-[#d4e4f4] p-2 shadow-[0_8px_24px_-8px_rgba(22,64,105,0.14)]"
        >
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] min-h-[205px] max-h-[310px] rounded-2xl overflow-hidden bg-[#6f8ba6]">
            {!imgFailed[displayStageIdx] ? (
              <img
                key={currentSimStage.imagePath}
                src={currentSimStage.imagePath}
                alt={`Simulação 3D da etapa ${currentSimStage.label}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgFailed((prev) => ({ ...prev, [displayStageIdx]: true }))
                }
                className="w-full h-full object-cover animate-diorama-live select-none"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#2f5597] via-[#5b9bd5] to-[#8db8e2] flex flex-col items-center justify-center p-6 text-white text-center">
                <Ship className="w-12 h-12 mb-2 opacity-90" />
                <p className="text-base font-extrabold">{currentSimStage.simulationTitle}</p>
                <p className="text-xs text-white/85 max-w-xs mt-1">
                  {currentSimStage.simulationSubtitle}
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
              <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent animate-water-shimmer" />
            </div>

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1f33]/85 via-[#0b1f33]/45 to-transparent px-4 pt-8 pb-3 text-white">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm sm:text-base font-extrabold tracking-tight leading-tight">
                  {allCompleted
                    ? 'Operação Pronta para Finalizar'
                    : nextStageIdx === 0
                      ? `Próxima etapa: ${currentSimStage.simulationTitle}`
                      : currentSimStage.simulationTitle}
                </p>
                <span className="font-mono-tabular text-xs font-bold text-[#ffe699] shrink-0">
                  {Math.min(nextStageIdx, 6)}/6
                </span>
              </div>
              <p className="text-xs text-white/90 mt-0.5 line-clamp-1">
                {currentSimStage.simulationSubtitle}
              </p>
            </div>

            {operation.status === 'PARALISADA' && (
              <div className="absolute inset-0 bg-[#dc2626]/35 backdrop-blur-[1px] flex items-center justify-center">
                <div className="bg-[#991b1b]/90 border-2 border-[#fecaca] text-white px-4 py-2 rounded-xl flex items-center gap-2 font-extrabold text-sm shadow-lg">
                  <PauseCircle className="w-5 h-5" />
                  <span>OPERAÇÃO PARALISADA</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Elevated White Card: Dynamic Timeline + Edit/Undo Controls + Action Buttons */}
        <section
          aria-label="Linha do tempo e registro de etapas"
          className="w-full rounded-3xl bg-white border border-[#d4e4f4] px-3 sm:px-5 py-4 sm:py-5 shadow-[0_10px_28px_-8px_rgba(22,64,105,0.14)] flex flex-col gap-4"
        >
          {/* Timeline Flow: 6 Stage Nodes (tappable to edit time) + Yellow Pause Nodes (tappable to edit/delete) */}
          <div className={hasAnyPauseNodes ? 'overflow-x-auto pb-1 -mx-1 px-1' : ''}>
            <ol
              data-testid="stages-timeline"
              className={
                hasAnyPauseNodes
                  ? 'flex items-start justify-between gap-1 sm:gap-1.5 min-w-max sm:min-w-0 w-full'
                  : 'grid grid-cols-6 items-start gap-1 sm:gap-2 w-full'
              }
            >
              {timelineNodes.map((node, nodePosition) => {
                const isLastNode = nodePosition === timelineNodes.length - 1;

                if (node.kind === 'pause') {
                  const { pause, pauseNumber } = node;
                  const isSelected = selectedPauseId === pause.id;
                  const isStillOpen = pause.endTimestamp === null;

                  return (
                    <li
                      key={pause.id}
                      data-testid={`pause-node-${pauseNumber}`}
                      className="flex items-start shrink-0"
                    >
                      <div className="flex flex-col items-center w-[66px] sm:w-[82px]">
                        <div className="min-h-[28px] mb-1.5 flex flex-col items-center justify-end">
                          <span
                            data-testid={`pause-node-times-${pauseNumber}`}
                            className="font-mono-tabular text-[9px] sm:text-[10px] font-extrabold text-[#6b4d00] bg-[#fef6dc] border border-[#e3c05e] rounded px-1.5 py-0.5 leading-tight whitespace-nowrap"
                          >
                            {formatTimeShort(pause.startTimestamp)}–
                            {isStillOpen ? '...' : formatTimeShort(pause.endTimestamp)}
                          </span>
                        </div>

                        <div className="h-10 sm:h-13 flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPauseId((prev) =>
                                prev === pause.id ? null : pause.id
                              )
                            }
                            aria-label={`Paralisação ${pauseNumber}: ${pause.motivo}, das ${formatTimeShort(pause.startTimestamp)} às ${formatTimeShort(pause.endTimestamp)}. Toque para editar ou apagar.`}
                            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c59b00] ${
                              isSelected
                                ? 'bg-[#ffd24c] border-[#9a6700] text-[#4a3100] ring-2 ring-[#ffd966]/70 scale-105'
                                : 'bg-[#ffdf70] border-[#d49a00] text-[#5c3d00] hover:bg-[#ffd54f]'
                            } shadow-xs`}
                          >
                            <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                          </button>
                        </div>

                        <span className="mt-1.5 text-center text-[8px] sm:text-[10px] font-extrabold text-[#9a6700] leading-tight">
                          PARALISAÇÃO
                        </span>
                        <span
                          data-testid={`pause-node-reason-${pauseNumber}`}
                          className="mt-0.5 text-center text-[8px] sm:text-[9.5px] font-semibold text-[#6b4d00] leading-tight line-clamp-2 px-0.5"
                          title={pause.motivo}
                        >
                          {pause.motivo}
                        </span>
                      </div>

                      {!isLastNode && (
                        <div
                          aria-hidden="true"
                          className="mt-[44px] sm:mt-[50px] px-0.5 text-[#c59b00] shrink-0"
                        >
                          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                        </div>
                      )}
                    </li>
                  );
                }

                // Regular Stage Node (0..5)
                const { stageIndex: idx, definition: stage, record } = node;
                const isCompleted = record.timestamp !== null;
                const isNextTarget = idx === nextStageIdx;
                const isActivePausedStage =
                  operation.status === 'PARALISADA' &&
                  latestPause?.stageIndex === idx;
                const IconComponent = STAGE_ICONS[stage.key];

                let circleClasses =
                  'bg-[#e9f3fc] border-[#b7d3ee] text-[#6d93b8]';
                if (isActivePausedStage) {
                  circleClasses =
                    'bg-[#e06666]/55 border-[#b91c1c] text-[#7f1d1d] shadow-xs';
                } else if (isCompleted) {
                  circleClasses =
                    'bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] border-[#1f4e79] text-white shadow-sm hover:brightness-105 cursor-pointer';
                } else if (isNextTarget) {
                  circleClasses =
                    'bg-[#dcecfb] border-[#3a7dc1] text-[#164069] ring-2 ring-[#4f8fd0]/30';
                }

                const arrowIsMoving = isCompleted && idx + 1 === nextStageIdx;
                const mobileCompactLabel =
                  stage.key === 'DESATRACACAO_NA_OCRIM'
                    ? 'DESATRAC.'
                    : stage.shortLabel;

                return (
                  <li
                    key={stage.key}
                    data-testid={`stage-node-${idx}`}
                    data-completed={isCompleted ? 'true' : 'false'}
                    data-paused={isActivePausedStage ? 'true' : 'false'}
                    className={
                      hasAnyPauseNodes
                        ? 'flex items-start shrink-0'
                        : 'flex flex-col items-center relative min-w-0'
                    }
                  >
                    <div
                      className={
                        hasAnyPauseNodes
                          ? 'flex flex-col items-center w-[56px] sm:w-[74px]'
                          : 'flex flex-col items-center w-full'
                      }
                    >
                      {/* Fixed Registration Time Badge Above Circle (clickable to edit when registered) */}
                      <div className="min-h-[28px] mb-1.5 flex items-end justify-center w-full">
                        {isCompleted ? (
                          <button
                            type="button"
                            onClick={() => setEditingStageIdx(idx)}
                            data-testid={`stage-time-${idx}`}
                            aria-label={`Editar horário da etapa ${stage.label}, registrado às ${formatTimeShort(record.timestamp)}`}
                            className="font-mono-tabular text-[10px] sm:text-xs font-bold text-[#143b63] bg-[#edf4fb] hover:bg-[#dcecfb] border border-[#c6dcf2] rounded px-1 sm:px-1.5 py-0.5 leading-none cursor-pointer transition-colors"
                          >
                            {formatTimeShort(record.timestamp)}
                          </button>
                        ) : (
                          <span className="h-4" aria-hidden="true" />
                        )}
                      </div>

                      {/* Stage Circle (button when completed so user can tap to edit timestamp) */}
                      <div className="relative flex items-center justify-center w-full h-10 sm:h-13">
                        {isCompleted ? (
                          <button
                            type="button"
                            onClick={() => setEditingStageIdx(idx)}
                            className={`w-10 h-10 sm:w-13 sm:h-13 rounded-full border-2 flex items-center justify-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069] ${circleClasses}`}
                            aria-label={`Editar etapa ${stage.label} (${formatTimeShort(record.timestamp)})`}
                          >
                            <IconComponent className="w-4 h-4 sm:w-5.5 sm:h-5.5" />
                          </button>
                        ) : (
                          <div
                            className={`w-10 h-10 sm:w-13 sm:h-13 rounded-full border-2 flex items-center justify-center transition-colors duration-150 ${circleClasses}`}
                            aria-label={`${stage.label}: pendente`}
                          >
                            <IconComponent className="w-4 h-4 sm:w-5.5 sm:h-5.5" />
                          </div>
                        )}

                        {!hasAnyPauseNodes && !isLastNode && (
                          <div
                            aria-hidden="true"
                            className={`absolute -right-2.5 sm:-right-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none ${
                              arrowIsMoving
                                ? 'text-[#2b65a3] animate-arrow-flow'
                                : isCompleted
                                  ? 'text-[#3a7dc1]'
                                  : 'text-[#a5c5e4]'
                            }`}
                          >
                            <ArrowRight className="w-3.5 h-3.5 sm:w-5 sm:h-5 stroke-[2.5]" />
                          </div>
                        )}
                      </div>

                      {/* Stage Label */}
                      <span
                        className={`mt-1.5 text-center text-[8px] sm:text-[10.5px] font-bold leading-tight tracking-tight px-0.5 ${
                          isCompleted || isNextTarget
                            ? 'text-[#143b63]'
                            : 'text-[#6c8aa8]'
                        }`}
                      >
                        <span className="sm:hidden">{mobileCompactLabel}</span>
                        <span className="hidden sm:inline">{stage.shortLabel}</span>
                      </span>
                    </div>

                    {hasAnyPauseNodes && !isLastNode && (
                      <div
                        aria-hidden="true"
                        className={`mt-[44px] sm:mt-[50px] px-0.5 shrink-0 ${
                          arrowIsMoving
                            ? 'text-[#2b65a3] animate-arrow-flow'
                            : isCompleted
                              ? 'text-[#3a7dc1]'
                              : 'text-[#a5c5e4]'
                        }`}
                      >
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Expandable Pause Detail Callout with Edit & Delete Actions */}
          {inspectedPause && (
            <div
              role="region"
              aria-label="Detalhes da paralisação selecionada"
              className="rounded-2xl bg-[#fef6dc] border border-[#e3c05e] px-3.5 py-3 text-xs text-[#5c3d00] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            >
              <div className="min-w-0">
                <p className="font-extrabold">Paralisação: {inspectedPause.motivo}</p>
                <p className="font-mono-tabular text-[11px] font-semibold text-[#7a5000] mt-0.5">
                  Início: {formatExcelPauseDateTime(inspectedPause.startTimestamp)} · Fim:{' '}
                  {inspectedPause.endTimestamp
                    ? formatExcelPauseDateTime(inspectedPause.endTimestamp)
                    : 'Em aberto'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingPause(inspectedPause)}
                  className="min-h-[36px] px-3 rounded-xl bg-white hover:bg-[#fff9e8] border border-[#d49a00] text-[#5c3d00] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeletePause(inspectedPause.id);
                    setSelectedPauseId(null);
                  }}
                  aria-label="Apagar paralisação selecionada"
                  className="min-h-[36px] px-3 rounded-xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fca5a5] text-[#b91c1c] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Apagar</span>
                </button>
              </div>
            </div>
          )}

          {/* Primary & Pause Action Row */}
          <div className="flex items-end justify-center gap-2.5 sm:gap-3.5 pt-1">
            {!allCompleted ? (
              <button
                type="button"
                onClick={onRegisterStage}
                disabled={operation.status === 'PARALISADA'}
                className="flex-1 min-h-[60px] px-3.5 sm:px-5 py-2 rounded-2xl bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] hover:from-[#4586c9] hover:to-[#3273b5] active:scale-[0.985] disabled:opacity-50 border border-[#2c66a3] text-white shadow-[0_8px_18px_-6px_rgba(26,75,130,0.45)] transition-all cursor-pointer flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
              >
                <span className="font-extrabold text-sm sm:text-base tracking-wide leading-tight whitespace-nowrap">
                  REGISTRAR ETAPA
                </span>
                {nextStageDef && (
                  <span className="text-[11px] sm:text-xs font-semibold text-[#e6f3ff] mt-0.5 truncate max-w-full">
                    ({nextStageDef.label})
                  </span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={onFinalize}
                className="flex-1 min-h-[60px] px-4 sm:px-6 py-2 rounded-2xl bg-[#fef6dc] hover:bg-[#fceec2] active:scale-[0.985] border-2 border-[#e3c05e] text-[#143b63] font-extrabold text-sm sm:text-base tracking-wide leading-tight shadow-[0_8px_18px_-6px_rgba(180,138,30,0.3)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
              >
                FINALIZAR OPERAÇÃO
              </button>
            )}

            <div className="flex flex-col items-center gap-1.5 shrink-0">
              {latestPause && (
                <div
                  data-testid="pause-times-summary"
                  className="flex items-center gap-1.5"
                >
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] font-extrabold text-[#3f678f] tracking-wide">
                      INÍCIO
                    </span>
                    <span className="font-mono-tabular text-[11px] font-bold text-[#143b63] bg-[#edf4fb] border border-[#c6dcf2] rounded px-1.5 py-0.5 leading-none">
                      {formatTimeShort(latestPause.startTimestamp)}
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] font-extrabold text-[#3f678f] tracking-wide">
                      FIM
                    </span>
                    <span className="font-mono-tabular text-[11px] font-bold text-[#143b63] bg-[#edf4fb] border border-[#c6dcf2] rounded px-1.5 py-0.5 leading-none">
                      {formatTimeShort(latestPause.endTimestamp)}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowPauseModal(true)}
                disabled={allCompleted || operation.status === 'PARALISADA'}
                className="min-w-[122px] sm:min-w-[144px] min-h-[60px] px-3.5 rounded-2xl bg-[#fef6dc] hover:bg-[#fceec2] active:scale-[0.985] disabled:opacity-50 border-2 border-[#e3c05e] text-[#143b63] font-extrabold text-sm sm:text-base tracking-wide shadow-[0_6px_14px_-5px_rgba(180,138,30,0.28)] transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164069]"
              >
                <PauseCircle className="w-5 h-5 text-[#c55a11] shrink-0" />
                <span>PARALISAR</span>
              </button>
            </div>
          </div>

          {/* Undo Last Stage Button + Helpful Hint */}
          {canUndoStage && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onUndoLastStage}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#f2f7fc] hover:bg-[#e5f0fb] border border-[#cde0f2] text-[#164069] font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#3a7dc1]" />
                <span>Voltar etapa ({STAGE_DEFINITIONS[lastRegisteredIdx].shortLabel})</span>
              </button>

              <p className="text-[11px] font-medium text-[#557494]">
                Toque em uma etapa ou paralisação para editar horário
              </p>
            </div>
          )}

          {/* Quiet Unboxed Footer Metadata */}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-semibold text-[#557494] border-t border-[#e8f1fa] pt-2.5">
            <span>Navio: {operation.navio}</span>
            <span aria-hidden="true">·</span>
            <span>PLF: {operation.plf}</span>
            <span aria-hidden="true">·</span>
            <span>Balsa: {operation.balsa}</span>
          </div>
        </section>
      </main>

      {showPauseModal && (
        <PauseModal
          stageIndex={currentStageForPause}
          operationCode={operation.code}
          onCancel={() => setShowPauseModal(false)}
          onConfirm={(motivo) => {
            setShowPauseModal(false);
            onPause(motivo);
          }}
        />
      )}

      {editingStageIdx !== null && operation.stages[editingStageIdx]?.timestamp && (
        <EditStageModal
          stageIndex={editingStageIdx}
          currentTimestamp={operation.stages[editingStageIdx].timestamp!}
          canUndoStage={
            editingStageIdx === lastRegisteredIdx && operation.status !== 'PARALISADA'
          }
          onCancel={() => setEditingStageIdx(null)}
          onSave={(newIso) => {
            onEditStageTime(editingStageIdx, newIso);
            setEditingStageIdx(null);
          }}
          onUndoStage={() => {
            onUndoLastStage();
            setEditingStageIdx(null);
          }}
        />
      )}

      {editingPause && (
        <EditPauseModal
          pause={editingPause}
          onCancel={() => setEditingPause(null)}
          onSave={(patch) => {
            onEditPause(editingPause.id, patch);
            setEditingPause(null);
          }}
          onDelete={() => {
            onDeletePause(editingPause.id);
            setEditingPause(null);
            setSelectedPauseId(null);
          }}
        />
      )}
    </div>
  );
};
