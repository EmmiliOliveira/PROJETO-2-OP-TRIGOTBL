import type { DeletedOperation, Operation } from '../types/operation';

const STORAGE_KEY = 'tbl_ocrim_trigo_operations_v1';
const TRASH_STORAGE_KEY = 'tbl_ocrim_trigo_trash_v1';

/**
 * Loads user operations cleanly with zero simulated/mock seed records.
 * Automatically removes any legacy seed_op_* entries from previous versions.
 */
export function loadOperations(): Operation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cleaned = (parsed as Operation[]).filter(
      (op) => typeof op?.id === 'string' && !op.id.startsWith('seed_op_')
    );
    if (cleaned.length !== parsed.length) {
      saveOperations(cleaned);
    }
    return cleaned;
  } catch {
    return [];
  }
}

export function saveOperations(operations: Operation[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(operations));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTrashOperations(): DeletedOperation[] {
  try {
    const raw = window.localStorage.getItem(TRASH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as DeletedOperation[]).filter(
      (op) => typeof op?.id === 'string' && !op.id.startsWith('seed_op_')
    );
  } catch {
    return [];
  }
}

export function saveTrashOperations(trash: DeletedOperation[]): void {
  try {
    window.localStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(trash));
  } catch {
    // Ignore storage quota errors
  }
}

export function getNextSequenceNumber(
  operations: Operation[],
  trash: DeletedOperation[] = []
): number {
  const all = [...operations, ...trash];
  if (all.length === 0) return 1;
  const maxSeq = all.reduce(
    (max, op) => (op.sequenceNumber > max ? op.sequenceNumber : max),
    0
  );
  return maxSeq + 1;
}
