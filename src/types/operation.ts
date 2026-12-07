export type StageKey =
  | 'SAIDA_DA_BOIA'
  | 'ATRACACAO_NA_OCRIM'
  | 'INICIO'
  | 'TERMINO'
  | 'DESATRACACAO_NA_OCRIM'
  | 'CHEGADA_NA_BOIA';

export interface StageDefinition {
  index: number;
  key: StageKey;
  label: string;
  shortLabel: string;
  excelLabel: string;
  simulationTitle: string;
  simulationSubtitle: string;
  imagePath: string;
}

export interface StageRecord {
  key: StageKey;
  timestamp: string | null; // ISO-8601 timestamp when registered
}

export interface PauseRecord {
  id: string;
  stageIndex: number; // Which stage index (0..5) was active or last registered when paused
  startTimestamp: string; // ISO-8601
  endTimestamp: string | null; // ISO-8601 once resumed
  motivo: string;
}

export type OperationStatus = 'EM_ANDAMENTO' | 'PARALISADA' | 'CONCLUIDA';

export interface Operation {
  id: string;
  sequenceNumber: number; // #1, #2, #3...
  code: string; // OP_OCRIM_DDMMYYYY_[BALSA]_NAVIO
  navio: string;
  plf: string;
  balsa: string;
  createdAt: string; // ISO-8601
  completedAt: string | null; // ISO-8601
  status: OperationStatus;
  stages: StageRecord[]; // Always length 6 in canonical stage order
  pauses: PauseRecord[];
}

export interface DeletedOperation extends Operation {
  deletedAt: string; // ISO-8601 timestamp when moved to Lixeira
}

export type AppScreen =
  | 'SPLASH'
  | 'HOME'
  | 'SETUP'
  | 'ACTIVE'
  | 'FINALIZE'
  | 'HISTORY';
