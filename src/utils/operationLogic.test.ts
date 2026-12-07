import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOperationCode,
  buildTimelineNodes,
  combineLocalDateAndTimeToIso,
  createOperation,
  deletePause,
  finalizeOperation,
  formatDurationClock,
  formatExcelDate,
  formatExcelPauseDateTime,
  formatExcelTime,
  getActivePauseElapsedMs,
  getDisplayStageIndex,
  getNextStageIndex,
  getOperationElapsedMs,
  getTotalPausedMs,
  isAllStagesCompleted,
  mapPausesToStageRows,
  pauseOperation,
  registerNextStage,
  resumeOperation,
  toLocalDateInputValue,
  toLocalTimeInputValue,
  undoLastStage,
  updatePause,
  updateStageTimestamp,
  validateOperationSetup,
} from './operationLogic';

test('buildOperationCode formats date DDMMYYYY and substitutes BALSA and NAVIO', () => {
  const d = new Date(2026, 10, 18, 9, 15, 0); // 18/11/2026
  assert.equal(
    buildOperationCode(d, '', ''),
    'OP_OCRIM_18112026_[BALSA]_NAVIO'
  );
  assert.equal(
    buildOperationCode(d, '715', 'apogee spirit'),
    'OP_OCRIM_18112026_715_APOGEE SPIRIT'
  );
});

test('validateOperationSetup enforces required fields without silent bypass', () => {
  const empty = validateOperationSetup({ navio: '  ', plf: '', balsa: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.navio);
  assert.ok(empty.errors.plf);
  assert.ok(empty.errors.balsa);

  const ok = validateOperationSetup({
    navio: 'APOGEE SPIRIT',
    plf: 'JOAQUIM TBL 88',
    balsa: '715',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('stage progression registers all 6 stages sequentially and enables finalization', () => {
  const start = new Date(2026, 9, 20, 3, 30, 0);
  let op = createOperation({
    navio: 'APOGEE SPIRIT',
    plf: 'JOAQUIM TBL 88',
    balsa: '715',
    sequenceNumber: 1,
    now: start,
  });

  assert.equal(getNextStageIndex(op), 0);
  assert.equal(isAllStagesCompleted(op), false);
  // Finalizing before all 6 stages are complete must be rejected
  assert.equal(finalizeOperation(op, start).status, 'EM_ANDAMENTO');

  for (let i = 0; i < 6; i += 1) {
    const t = new Date(start.getTime() + i * 3600_000);
    op = registerNextStage(op, t);
    assert.equal(getNextStageIndex(op), i + 1);
    assert.equal(getDisplayStageIndex(op), i);
  }

  assert.equal(isAllStagesCompleted(op), true);
  const done = finalizeOperation(op, new Date(start.getTime() + 7 * 3600_000));
  assert.equal(done.status, 'CONCLUIDA');
  assert.ok(done.completedAt);
});

test('pause and resume capture exact timestamps, reason, and downtime math', () => {
  const t0 = new Date(2026, 9, 26, 5, 5, 0);
  let op = createOperation({
    navio: 'APOGEE SPIRIT',
    plf: 'JOAQUIM TBL 88',
    balsa: '431',
    sequenceNumber: 3,
    now: t0,
  });

  op = registerNextStage(op, t0); // Stage 0 done
  const tPause = new Date(2026, 9, 27, 4, 50, 0);
  op = pauseOperation(op, 'sugador com problema', tPause);
  assert.equal(op.status, 'PARALISADA');
  assert.equal(op.pauses.length, 1);
  assert.equal(op.pauses[0].stageIndex, 0);
  assert.equal(op.pauses[0].endTimestamp, null);

  // Live stopwatch elapsed during pause (90 seconds later)
  const midMs = tPause.getTime() + 90_000;
  assert.equal(getActivePauseElapsedMs(op, midMs), 90_000);
  assert.equal(formatDurationClock(getActivePauseElapsedMs(op, midMs)), '01:30');

  // Cannot register stage while paused
  const unchanged = registerNextStage(op, new Date(midMs));
  assert.equal(getNextStageIndex(unchanged), 1);

  // Resume at 19:47
  const tResume = new Date(2026, 9, 27, 19, 47, 0);
  op = resumeOperation(op, tResume);
  assert.equal(op.status, 'EM_ANDAMENTO');
  assert.equal(op.pauses[0].endTimestamp, tResume.toISOString());
  assert.equal(getActivePauseElapsedMs(op, tResume.getTime() + 5000), 0);

  const expectedPausedMs = (14 * 60 + 57) * 60_000; // 14h 57m
  assert.equal(getTotalPausedMs(op), expectedPausedMs);
  assert.equal(formatDurationClock(expectedPausedMs), '14:57:00');
});

test('Excel date/time formatting and pause row mapping match OCRIM Belém sheet', () => {
  const iso = new Date(2026, 9, 20, 3, 30, 0).toISOString();
  assert.equal(formatExcelDate(iso), '20/10/26');
  assert.equal(formatExcelTime(iso), '03:30:00');
  assert.equal(formatExcelPauseDateTime(iso), '20/10/26 03:30');

  const mapped = mapPausesToStageRows([
    { id: 'p1', stageIndex: 2, startTimestamp: iso, endTimestamp: iso, motivo: 'Chuva' },
    { id: 'p2', stageIndex: 2, startTimestamp: iso, endTimestamp: iso, motivo: 'Sugador' },
  ]);
  assert.equal(mapped[2]?.motivo, 'Chuva');
  assert.equal(mapped[0]?.motivo, 'Sugador');
});

test('buildTimelineNodes inserts yellow pause nodes immediately after the paused stage', () => {
  const t0 = new Date(2026, 9, 26, 15, 40, 0);
  let op = createOperation({
    navio: 'APOGEE SPIRIT',
    plf: 'JOAQUIM TBL 88',
    balsa: '342',
    sequenceNumber: 1,
    now: t0,
  });

  // Register stages 0..3 (up to TÉRMINO)
  for (let i = 0; i < 4; i += 1) {
    op = registerNextStage(op, new Date(t0.getTime() + i * 60_000));
  }
  // Pause right after stage 3 (TÉRMINO) and resume 1 min later
  op = pauseOperation(op, 'Sugador com problema', new Date(t0.getTime() + 4 * 60_000));
  op = resumeOperation(op, new Date(t0.getTime() + 5 * 60_000));

  const nodes = buildTimelineNodes(op);
  assert.equal(nodes.length, 7);
  assert.equal(nodes[3].kind, 'stage');
  assert.equal(nodes[4].kind, 'pause');
  if (nodes[4].kind === 'pause') {
    assert.equal(nodes[4].pause.motivo, 'Sugador com problema');
    assert.equal(nodes[4].pauseNumber, 1);
  }
  assert.equal(nodes[5].kind, 'stage');
  if (nodes[5].kind === 'stage') {
    assert.equal(nodes[5].definition.key, 'DESATRACACAO_NA_OCRIM');
  }

  assert.equal(getOperationElapsedMs(op, t0.getTime() + 125_000), 125_000);
});

test('undoLastStage reverts the latest registered stage and allows re-registration', () => {
  const t0 = new Date(2026, 9, 26, 8, 0, 0);
  let op = createOperation({
    navio: 'APOGEE SPIRIT',
    plf: 'JOAQUIM TBL 88',
    balsa: '715',
    sequenceNumber: 1,
    now: t0,
  });

  // Undoing when 0 stages are registered is a safe no-op
  assert.equal(getNextStageIndex(undoLastStage(op)), 0);

  op = registerNextStage(op, t0);
  op = registerNextStage(op, new Date(t0.getTime() + 60_000));
  assert.equal(getNextStageIndex(op), 2);

  op = undoLastStage(op);
  assert.equal(getNextStageIndex(op), 1);
  assert.equal(op.stages[1].timestamp, null);
  assert.ok(op.stages[0].timestamp);

  // Re-register with a corrected timestamp
  const corrected = new Date(t0.getTime() + 120_000);
  op = registerNextStage(op, corrected);
  assert.equal(getNextStageIndex(op), 2);
  assert.equal(op.stages[1].timestamp, corrected.toISOString());
});

test('updateStageTimestamp, updatePause, and deletePause mutate cleanly', () => {
  const t0 = new Date(2026, 9, 26, 8, 0, 0);
  let op = createOperation({
    navio: 'APOGEE SPIRIT',
    plf: 'JOAQUIM TBL 88',
    balsa: '431',
    sequenceNumber: 1,
    now: t0,
  });

  op = registerNextStage(op, t0);
  const editedIso = combineLocalDateAndTimeToIso('2026-10-26', '09:45');
  assert.ok(editedIso);
  op = updateStageTimestamp(op, 0, editedIso);
  assert.equal(toLocalDateInputValue(op.stages[0].timestamp), '2026-10-26');
  assert.equal(toLocalTimeInputValue(op.stages[0].timestamp), '09:45');

  // Add a pause, edit its reason and timestamps, then delete it
  op = pauseOperation(op, 'Chuva', new Date(2026, 9, 26, 10, 0, 0));
  const pauseId = op.pauses[0].id;
  op = resumeOperation(op, new Date(2026, 9, 26, 11, 0, 0));

  const newStart = combineLocalDateAndTimeToIso('2026-10-26', '10:15')!;
  const newEnd = combineLocalDateAndTimeToIso('2026-10-26', '11:30')!;
  op = updatePause(op, pauseId, {
    motivo: 'Sugador com problema',
    startTimestamp: newStart,
    endTimestamp: newEnd,
  });
  assert.equal(op.pauses[0].motivo, 'Sugador com problema');
  assert.equal(toLocalTimeInputValue(op.pauses[0].startTimestamp), '10:15');
  assert.equal(toLocalTimeInputValue(op.pauses[0].endTimestamp), '11:30');

  op = deletePause(op, pauseId);
  assert.equal(op.pauses.length, 0);
});


