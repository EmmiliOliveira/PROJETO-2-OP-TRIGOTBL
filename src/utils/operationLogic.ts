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
 * Deterministic initial seed operations modeled directly from the attached OCRIM Belém PDF
 * (NAVIO: APOGEE SPIRIT, PLF: JOAQUIM TBL 88, Balsas 715 and 431 with "sugador com problema").
 */
export function createSeedOperations(): Operation[] {
  return [
    {
      id: 'seed_op_431',
      sequenceNumber: 2,
      code: 'OP_OCRIM_26102026_431_APOGEE SPIRIT',
      navio: 'APOGEE SPIRIT',
      plf: 'JOAQUIM TBL 88',
      balsa: '431',
      createdAt: '2026-10-26T05:05:00.000',
      completedAt: '2026-10-28T14:34:00.000',
      status: 'CONCLUIDA',
      stages: [
        { key: 'SAIDA_DA_BOIA', timestamp: '2026-10-26T05:05:00.000' },
        { key: 'ATRACACAO_NA_OCRIM', timestamp: '2026-10-26T06:55:00.000' },
        { key: 'INICIO', timestamp: '2026-10-26T09:04:00.000' },
        { key: 'TERMINO', timestamp: '2026-10-28T12:27:00.000' },
        { key: 'DESATRACACAO_NA_OCRIM', timestamp: '2026-10-28T13:28:00.000' },
        { key: 'CHEGADA_NA_BOIA', timestamp: '2026-10-28T14:34:00.000' },
      ],
      pauses: [
        {
          id: 'seed_pause_431',
          stageIndex: 0,
          startTimestamp: '2026-10-27T04:50:00.000',
          endTimestamp: '2026-10-27T19:47:00.000',
          motivo: 'sugador com problema',
        },
      ],
    },
    {
      id: 'seed_op_715',
      sequenceNumber: 1,
      code: 'OP_OCRIM_20102026_715_APOGEE SPIRIT',
      navio: 'APOGEE SPIRIT',
      plf: 'JOAQUIM TBL 88',
      balsa: '715',
      createdAt: '2026-10-20T03:30:00.000',
      completedAt: '2026-10-21T18:35:00.000',
      status: 'CONCLUIDA',
      stages: [
        { key: 'SAIDA_DA_BOIA', timestamp: '2026-10-20T03:30:00.000' },
        { key: 'ATRACACAO_NA_OCRIM', timestamp: '2026-10-20T05:10:00.000' },
        { key: 'INICIO', timestamp: '2026-10-20T08:26:00.000' },
        { key: 'TERMINO', timestamp: '2026-10-21T16:56:00.000' },
        { key: 'DESATRACACAO_NA_OCRIM', timestamp: '2026-10-21T17:28:00.000' },
        { key: 'CHEGADA_NA_BOIA', timestamp: '2026-10-21T18:35:00.000' },
      ],
      pauses: [],
    },
  ];
}
