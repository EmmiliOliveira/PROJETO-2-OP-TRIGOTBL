import type { Operation } from '../types/operation';
import { createSeedOperations } from './operationLogic';

const STORAGE_KEY = 'tbl_ocrim_trigo_operations_v1';

export function loadOperations(): Operation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedOperations();
      saveOperations(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seed = createSeedOperations();
      saveOperations(seed);
      return seed;
    }
    return parsed as Operation[];
  } catch {
    return createSeedOperations();
  }
}

export function saveOperations(operations: Operation[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(operations));
  } catch {
    // Ignore quota errors in restricted sandboxes
  }
}

export function getNextSequenceNumber(operations: Operation[]): number {
  if (operations.length === 0) return 1;
  const maxSeq = operations.reduce(
    (max, op) => (op.sequenceNumber > max ? op.sequenceNumber : max),
    0
  );
  return maxSeq + 1;
}
