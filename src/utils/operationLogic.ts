import type {
  Operation,
  PauseRecord,
  StageDefinition,
  StageRecord,
} from '../types/operation';

export const STAGE_DEFINITIONS: readonly StageDefinition[] = [
  {
    index: 0,
    key: 'SAIDA_DA_BOIA',
    label: 'SAÍDA DA BOIA',
    shortLabel: 'SAÍDA DA BOIA',
    excelLabel: 'SAÍDA DA BOIA :',
    simulationTitle: 'Saída da Boia',
    simulationSubtitle: 'Rebocador e balsa iniciam o deslocamento rumo ao terminal OCRIM',
    imagePath: '/src/assets/images/stage_saida_boia_1796668119791.jpg',
  },
  {
    index: 1,
    key: 'ATRACACAO_NA_OCRIM',
    label: 'ATRACAÇÃO NA OCRIM',
    shortLabel: 'ATRACAÇÃO NA OCRIM',
    excelLabel: 'ATRACAÇÃO NA OCRIM',
    simulationTitle: 'Atracação na OCRIM',
    simulationSubtitle: 'Manobra de encosto e amarração da balsa no píer da OCRIM Belém',
    imagePath: '/src/assets/images/stage_atracacao_ocrim_1796668121099.jpg',
  },
  {
    index: 2,
    key: 'INICIO',
    label: 'INÍCIO',
    shortLabel: 'INÍCIO',
    excelLabel: 'INICIO',
    simulationTitle: 'Início da Descarga',
    simulationSubtitle: 'Sugador pneumático acoplado iniciando a sucção do trigo para os silos',
    imagePath: '/src/assets/images/stage_inicio_descarga_1796668121161.jpg',
  },
  {
    index: 3,
    key: 'TERMINO',
    label: 'TÉRMINO',
    shortLabel: 'TÉRMINO',
    excelLabel: 'TERMINO',
    simulationTitle: 'Término da Descarga',
    simulationSubtitle: 'Descarga do trigo concluída com porão limpo e braço recolhido',
    imagePath: '/src/assets/images/stage_termino_descarga_1796668123573.jpg',
  },
  {
    index: 4,
    key: 'DESATRACACAO_NA_OCRIM',
    label: 'DESATRACAÇÃO NA OCRIM',
    shortLabel: 'DESATRACAÇÃO',
    excelLabel: 'DESATRACAÇÃO NA OCRIM',
    simulationTitle: 'Desatracação na OCRIM',
    simulationSubtitle: 'Soltura dos cabos e afastamento da balsa vazia do terminal',
    imagePath: '/src/assets/images/stage_desatracacao_ocrim_1796668124123.jpg',
  },
  {
    index: 5,
    key: 'CHEGADA_NA_BOIA',
    label: 'CHEGADA NA BOIA',
    shortLabel: 'CHEGADA NA BOIA',
    excelLabel: 'CHEGADA NA BOIA',
    simulationTitle: 'Chegada na Boia',
    simulationSubtitle: 'Balsa posicionada e amarrada com segurança na boia de espera',
    imagePath: '/src/assets/images/stage_chegada_boia_1796668123269.jpg',
  },
] as const;

export const COMMON_PAUSE_REASONS: readonly string[] = [
  'Sugador com problema',
  'Chuva forte',
  'Manutenção mecânica',
  'Aguardando rebocador / PLF',
  'Troca de turno / equipe',
  'Falta de energia no terminal',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Formats a Date as DDMMYYYY for the operation code (e.g., 18112026).
 */
export function formatCodeDate(date: Date): string {
  return `${pad2(date.getDate())}${pad2(date.getMonth() + 1)}${date.getFullYear()}`;
}

/**
 * Builds the standardized operation code:
 * OP_OCRIM_DDMMYYYY_[BALSA]_NAVIO
 */
export function buildOperationCode(
  date: Date,
  balsa: string,
  navio: string
): string {
  const datePart = formatCodeDate(date);
  const cleanBalsa = balsa.trim().toUpperCase();
  const cleanNavio = navio.trim().toUpperCase();
  const balsaPart = cleanBalsa ? cleanBalsa : '[BALSA]';
  const navioPart = cleanNavio ? cleanNavio : 'NAVIO';
  return `OP_OCRIM_${datePart}_${balsaPart}_${navioPart}`;
}

/**
 * Formats an ISO timestamp as HH:MM (for timeline badges).
 */
export function formatTimeShort(iso: string | null | undefined): string {
  if (!iso) return '--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Formats an ISO timestamp as DD/MM/AA (exact Excel DATA column format).
 */
export function formatExcelDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const yy = String(d.getFullYear()).slice(-2);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${yy}`;
}

/**
 * Formats an ISO timestamp as HH:MM:SS (exact Excel HORA column format).
 */
export function formatExcelTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

/**
 * Formats an ISO timestamp as DD/MM/AA HH:MM (exact Excel PARALISAÇÕES INÍCIO/FIM format).
 */
export function formatExcelPauseDateTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const yy = String(d.getFullYear()).slice(-2);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${yy} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Formats a millisecond duration as MM:SS when < 1 hour, or HH:MM:SS when >= 1 hour.
 */
export function formatDurationClock(ms: number): string {
  const safeMs = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${pad2(minutes)}:${pad2(seconds)}`;
}

/**
 * Validates operation setup form inputs. Returns error messages keyed by field.
 */
export function validateOperationSetup(input: {
  navio: string;
  plf: string;
  balsa: string;
}): { valid: boolean; errors: Partial<Record<'navio' | 'plf' | 'balsa', string>> } {
  const errors: Partial<Record<'navio' | 'plf' | 'balsa', string>> = {};
  if (!input.navio.trim()) {
    errors.navio = 'Informe o nome do Navio.';
  }
  if (!input.plf.trim()) {
    errors.plf = 'Informe o PLF / Rebocador.';
  }
  if (!input.balsa.trim()) {
    errors.balsa = 'Informe o número ou código da Balsa.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a brand-new operation in EM_ANDAMENTO state with 6 empty stages.
 */
export function createOperation(params: {
  navio: string;
  plf: string;
  balsa: string;
  sequenceNumber: number;
  now?: Date;
}): Operation {
  const now = params.now ?? new Date();
  const navio = params.navio.trim().toUpperCase();
  const plf = params.plf.trim().toUpperCase();
  const balsa = params.balsa.trim().toUpperCase();
  const stages: StageRecord[] = STAGE_DEFINITIONS.map((def) => ({
    key: def.key,
    timestamp: null,
  }));

  return {
    id: `op_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
    sequenceNumber: params.sequenceNumber,
    code: buildOperationCode(now, balsa, navio),
    navio,
    plf,
    balsa,
    createdAt: now.toISOString(),
    completedAt: null,
    status: 'EM_ANDAMENTO',
    stages,
    pauses: [],
  };
}

/**
 * Returns the index (0..5) of the next unregistered stage, or 6 if all stages are done.
 */
export function getNextStageIndex(operation: Operation): number {
  const idx = operation.stages.findIndex((s) => s.timestamp === null);
  return idx === -1 ? operation.stages.length : idx;
}

/**
 * Returns the stage index currently being displayed in the 3D simulation window.
 * Before stage 0 is registered -> 0 (preparing Saída da Boia).
 * After stage k is registered -> k (showing the stage just entered), or paused stage when paused.
 */
export function getDisplayStageIndex(operation: Operation): number {
  const activePause = getActivePause(operation);
  if (activePause) {
    return Math.min(Math.max(activePause.stageIndex, 0), STAGE_DEFINITIONS.length - 1);
  }
  const nextIdx = getNextStageIndex(operation);
  if (nextIdx === 0) return 0;
  return Math.min(nextIdx - 1, STAGE_DEFINITIONS.length - 1);
}

/**
 * Returns true when all 6 operational stages have recorded timestamps.
 */
export function isAllStagesCompleted(operation: Operation): boolean {
  return operation.stages.every((s) => s.timestamp !== null);
}

/**
 * Registers the next pending stage with the current timestamp.
 */
export function registerNextStage(operation: Operation, now: Date = new Date()): Operation {
  if (operation.status !== 'EM_ANDAMENTO') {
    return operation;
  }
  const nextIdx = getNextStageIndex(operation);
  if (nextIdx >= operation.stages.length) {
    return operation;
  }
  const updatedStages = operation.stages.map((stage, i) =>
    i === nextIdx ? { ...stage, timestamp: now.toISOString() } : stage
  );
  return {
    ...operation,
    stages: updatedStages,
  };
}

/**
 * Returns the active (unclosed) pause record, if any.
 */
export function getActivePause(operation: Operation): PauseRecord | null {
  for (let i = operation.pauses.length - 1; i >= 0; i -= 1) {
    if (operation.pauses[i].endTimestamp === null) {
      return operation.pauses[i];
    }
  }
  return null;
}

/**
 * Returns the most recent pause record (active or completed), if any.
 */
export function getLatestPause(operation: Operation): PauseRecord | null {
  if (operation.pauses.length === 0) return null;
  return operation.pauses[operation.pauses.length - 1];
}

/**
 * Pauses an operation at the current operational stage and logs the reason + start timestamp.
 */
export function pauseOperation(
  operation: Operation,
  motivo: string,
  now: Date = new Date()
): Operation {
  const cleanMotivo = motivo.trim();
  if (!cleanMotivo || operation.status === 'CONCLUIDA') {
    return operation;
  }
  // If already paused, do not duplicate an open pause
  if (getActivePause(operation)) {
    return operation;
  }
  const nextIdx = getNextStageIndex(operation);
  // Associate pause with the last registered stage (or 0 if none registered yet)
  const stageIndex = nextIdx === 0 ? 0 : Math.min(nextIdx - 1, STAGE_DEFINITIONS.length - 1);
  const newPause: PauseRecord = {
    id: `pause_${now.getTime()}_${Math.random().toString(36).slice(2, 6)}`,
    stageIndex,
    startTimestamp: now.toISOString(),
    endTimestamp: null,
    motivo: cleanMotivo,
  };
  return {
    ...operation,
    status: 'PARALISADA',
    pauses: [...operation.pauses, newPause],
  };
}

/**
 * Resumes a paused operation, recording the exact end timestamp of the open pause.
 */
export function resumeOperation(operation: Operation, now: Date = new Date()): Operation {
  if (operation.status !== 'PARALISADA') {
    return operation;
  }
  const updatedPauses = operation.pauses.map((p) =>
    p.endTimestamp === null ? { ...p, endTimestamp: now.toISOString() } : p
  );
  return {
    ...operation,
    status: 'EM_ANDAMENTO',
    pauses: updatedPauses,
  };
}

/**
 * Marks an operation as CONCLUIDA (closing any open pause safely) and records completedAt.
 */
export function finalizeOperation(operation: Operation, now: Date = new Date()): Operation {
  if (!isAllStagesCompleted(operation)) {
    return operation;
  }
  const closedPauses = operation.pauses.map((p) =>
    p.endTimestamp === null ? { ...p, endTimestamp: now.toISOString() } : p
  );
  return {
    ...operation,
    status: 'CONCLUIDA',
    completedAt: now.toISOString(),
    pauses: closedPauses,
  };
}

/**
 * Calculates total paused duration in milliseconds across all pauses (including any ongoing pause).
 */
export function getTotalPausedMs(operation: Operation, nowMs: number = Date.now()): number {
  return operation.pauses.reduce((acc, pause) => {
    const start = new Date(pause.startTimestamp).getTime();
    const end = pause.endTimestamp ? new Date(pause.endTimestamp).getTime() : nowMs;
    if (Number.isNaN(start) || Number.isNaN(end)) return acc;
    return acc + Math.max(0, end - start);
  }, 0);
}

/**
 * Calculates elapsed milliseconds for only the currently active pause.
 */
export function getActivePauseElapsedMs(operation: Operation, nowMs: number = Date.now()): number {
  const active = getActivePause(operation);
  if (!active) return 0;
  const start = new Date(active.startTimestamp).getTime();
  if (Number.isNaN(start)) return 0;
  return Math.max(0, nowMs - start);
}

/**
 * Maps pauses into the 6 stage rows (0..5) of an Excel barge block so pauses never overwrite each other.
 * Follows the OCRIM Belém sheet layout: pauses are placed on their stage row if free,
 * or on the first available row (starting from row 0) if multiple pauses occur.
 */
export function mapPausesToStageRows(pauses: PauseRecord[]): Array<PauseRecord | null> {
  const rows: Array<PauseRecord | null> = [null, null, null, null, null, null];
  const overflow: PauseRecord[] = [];

  for (const pause of pauses) {
    const preferred = Math.min(Math.max(pause.stageIndex, 0), 5);
    if (rows[preferred] === null) {
      rows[preferred] = pause;
    } else {
      overflow.push(pause);
    }
  }

  for (const pause of overflow) {
    const freeIdx = rows.findIndex((slot) => slot === null);
    if (freeIdx !== -1) {
      rows[freeIdx] = pause;
    }
  }

  return rows;
}

export type TimelineNode =
  | {
      kind: 'stage';
      stageIndex: number;
      definition: StageDefinition;
      record: StageRecord;
    }
  | {
      kind: 'pause';
      pause: PauseRecord;
      pauseNumber: number;
    };

/**
 * Builds the chronological sequence of timeline nodes, inserting a dedicated
 * yellow pause node directly after the stage where each pause occurred.
 */
export function buildTimelineNodes(operation: Operation): TimelineNode[] {
  const nodes: TimelineNode[] = [];
  let pauseCounter = 0;

  for (let i = 0; i < STAGE_DEFINITIONS.length; i += 1) {
    nodes.push({
      kind: 'stage',
      stageIndex: i,
      definition: STAGE_DEFINITIONS[i],
      record: operation.stages[i],
    });

    for (const pause of operation.pauses) {
      const clampedStage = Math.min(Math.max(pause.stageIndex, 0), STAGE_DEFINITIONS.length - 1);
      if (clampedStage === i) {
        pauseCounter += 1;
        nodes.push({
          kind: 'pause',
          pause,
          pauseNumber: pauseCounter,
        });
      }
    }
  }

  return nodes;
}

/**
 * Computes total elapsed operation duration in milliseconds (from createdAt to completedAt or now).
 */
export function getOperationElapsedMs(operation: Operation, nowMs: number = Date.now()): number {
  const start = new Date(operation.createdAt).getTime();
  const end = operation.completedAt ? new Date(operation.completedAt).getTime() : nowMs;
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, end - start);
}

/**
 * Undoes the most recently registered stage so the operator can re-register it
 * if tapped accidentally.
 */
export function undoLastStage(operation: Operation): Operation {
  let lastRegisteredIdx = -1;
  for (let i = operation.stages.length - 1; i >= 0; i -= 1) {
    if (operation.stages[i].timestamp !== null) {
      lastRegisteredIdx = i;
      break;
    }
  }
  if (lastRegisteredIdx === -1) {
    return operation;
  }
  const updatedStages = operation.stages.map((stage, i) =>
    i === lastRegisteredIdx ? { ...stage, timestamp: null } : stage
  );
  return {
    ...operation,
    stages: updatedStages,
  };
}

/**
 * Updates the recorded timestamp of a specific registered stage.
 */
export function updateStageTimestamp(
  operation: Operation,
  stageIndex: number,
  newTimestampIso: string
): Operation {
  if (stageIndex < 0 || stageIndex >= operation.stages.length) {
    return operation;
  }
  const parsed = new Date(newTimestampIso);
  if (Number.isNaN(parsed.getTime())) {
    return operation;
  }
  const updatedStages = operation.stages.map((stage, i) =>
    i === stageIndex ? { ...stage, timestamp: parsed.toISOString() } : stage
  );
  return {
    ...operation,
    stages: updatedStages,
  };
}

/**
 * Edits an existing pause's reason and/or start/end timestamps.
 */
export function updatePause(
  operation: Operation,
  pauseId: string,
  patch: {
    motivo?: string;
    startTimestamp?: string;
    endTimestamp?: string | null;
  }
): Operation {
  const exists = operation.pauses.some((p) => p.id === pauseId);
  if (!exists) return operation;

  const updatedPauses = operation.pauses.map((p) => {
    if (p.id !== pauseId) return p;
    const nextMotivo =
      patch.motivo !== undefined && patch.motivo.trim()
        ? patch.motivo.trim()
        : p.motivo;
    let nextStart = p.startTimestamp;
    if (patch.startTimestamp !== undefined) {
      const d = new Date(patch.startTimestamp);
      if (!Number.isNaN(d.getTime())) {
        nextStart = d.toISOString();
      }
    }
    let nextEnd = p.endTimestamp;
    if (patch.endTimestamp !== undefined) {
      if (patch.endTimestamp === null) {
        nextEnd = null;
      } else {
        const d = new Date(patch.endTimestamp);
        if (!Number.isNaN(d.getTime())) {
          nextEnd = d.toISOString();
        }
      }
    }
    return {
      ...p,
      motivo: nextMotivo,
      startTimestamp: nextStart,
      endTimestamp: nextEnd,
    };
  });

  return {
    ...operation,
    pauses: updatedPauses,
  };
}

/**
 * Deletes a specific pause from an operation. If the deleted pause was the only
 * open pause on a PARALISADA operation, automatically returns status to EM_ANDAMENTO.
 */
export function deletePause(operation: Operation, pauseId: string): Operation {
  const remaining = operation.pauses.filter((p) => p.id !== pauseId);
  if (remaining.length === operation.pauses.length) {
    return operation;
  }
  const stillHasOpenPause = remaining.some((p) => p.endTimestamp === null);
  const nextStatus =
    operation.status === 'PARALISADA' && !stillHasOpenPause
      ? 'EM_ANDAMENTO'
      : operation.status;

  return {
    ...operation,
    status: nextStatus,
    pauses: remaining,
  };
}

/**
 * Converts an ISO timestamp to local YYYY-MM-DD string for HTML date inputs.
 */
export function toLocalDateInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/**
 * Converts an ISO timestamp to local HH:MM string for HTML time inputs.
 */
export function toLocalTimeInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Combines local YYYY-MM-DD and HH:MM strings into a valid ISO timestamp.
 */
export function combineLocalDateAndTimeToIso(
  dateStr: string,
  timeStr: string
): string | null {
  if (!dateStr || !timeStr) return null;
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  const timeMatch = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(timeStr.trim());
  if (!dateMatch || !timeMatch) return null;
  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]) - 1;
  const day = Number(dateMatch[3]);
  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  const seconds = timeMatch[3] ? Number(timeMatch[3]) : 0;
  const constructed = new Date(year, month, day, hours, minutes, seconds, 0);
  if (Number.isNaN(constructed.getTime())) return null;
  return constructed.toISOString();
}

