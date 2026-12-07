/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppScreen, DeletedOperation, Operation } from './types/operation';
import {
  createOperation,
  deletePause,
  finalizeOperation,
  pauseOperation,
  registerNextStage,
  resumeOperation,
  undoLastStage,
  updatePause,
  updateStageTimestamp,
} from './utils/operationLogic';
import {
  getNextSequenceNumber,
  loadOperations,
  loadTrashOperations,
  saveOperations,
  saveTrashOperations,
} from './utils/storage';
import { SplashScreen } from './components/SplashScreen';
import { HomeScreen } from './components/HomeScreen';
import { SetupScreen } from './components/SetupScreen';
import { ActiveOperationScreen } from './components/ActiveOperationScreen';
import { FinalizeScreen } from './components/FinalizeScreen';
import { HistoryScreen } from './components/HistoryScreen';

function shouldSkipSplash(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(() =>
    shouldSkipSplash() ? 'HOME' : 'SPLASH'
  );
  const [operations, setOperations] = useState<Operation[]>(() => loadOperations());
  const [trashOperations, setTrashOperations] = useState<DeletedOperation[]>(() =>
    loadTrashOperations()
  );
  const [activeOperationId, setActiveOperationId] = useState<string | null>(null);

  useEffect(() => {
    saveOperations(operations);
  }, [operations]);

  useEffect(() => {
    saveTrashOperations(trashOperations);
  }, [trashOperations]);

  const activeOperation = useMemo(
    () => operations.find((op) => op.id === activeOperationId) ?? null,
    [operations, activeOperationId]
  );

  const pausedCount = useMemo(
    () => operations.filter((op) => op.status === 'PARALISADA').length,
    [operations]
  );

  const handleFinishSplash = useCallback(() => {
    setScreen((prev) => (prev === 'SPLASH' ? 'HOME' : prev));
  }, []);

  const handleCreateAndStart = useCallback(
    (data: { navio: string; plf: string; balsa: string }) => {
      const seq = getNextSequenceNumber(operations, trashOperations);
      const newOp = createOperation({
        navio: data.navio,
        plf: data.plf,
        balsa: data.balsa,
        sequenceNumber: seq,
      });
      setOperations((prev) => [newOp, ...prev]);
      setActiveOperationId(newOp.id);
      setScreen('ACTIVE');
    },
    [operations, trashOperations]
  );

  const handleRegisterStage = useCallback(() => {
    if (!activeOperationId) return;
    setOperations((prev) =>
      prev.map((op) =>
        op.id === activeOperationId ? registerNextStage(op, new Date()) : op
      )
    );
  }, [activeOperationId]);

  const handleUndoLastStage = useCallback(() => {
    if (!activeOperationId) return;
    setOperations((prev) =>
      prev.map((op) =>
        op.id === activeOperationId ? undoLastStage(op) : op
      )
    );
  }, [activeOperationId]);

  const handleEditOperationStageTime = useCallback(
    (operationId: string, stageIndex: number, newIso: string) => {
      setOperations((prev) =>
        prev.map((op) =>
          op.id === operationId
            ? updateStageTimestamp(op, stageIndex, newIso)
            : op
        )
      );
    },
    []
  );

  const handlePauseOperation = useCallback(
    (motivo: string) => {
      if (!activeOperationId) return;
      setOperations((prev) =>
        prev.map((op) =>
          op.id === activeOperationId ? pauseOperation(op, motivo, new Date()) : op
        )
      );
      setScreen('HISTORY');
    },
    [activeOperationId]
  );

  const handleEditOperationPause = useCallback(
    (
      operationId: string,
      pauseId: string,
      patch: { motivo: string; startTimestamp: string; endTimestamp: string | null }
    ) => {
      setOperations((prev) =>
        prev.map((op) =>
          op.id === operationId ? updatePause(op, pauseId, patch) : op
        )
      );
    },
    []
  );

  const handleDeleteOperationPause = useCallback(
    (operationId: string, pauseId: string) => {
      setOperations((prev) =>
        prev.map((op) =>
          op.id === operationId ? deletePause(op, pauseId) : op
        )
      );
    },
    []
  );

  const handleResumeFromHistory = useCallback((operationId: string) => {
    setOperations((prev) =>
      prev.map((op) =>
        op.id === operationId ? resumeOperation(op, new Date()) : op
      )
    );
    setActiveOperationId(operationId);
    setScreen('ACTIVE');
  }, []);

  const handleContinueActiveFromHistory = useCallback((operationId: string) => {
    setActiveOperationId(operationId);
    setScreen('ACTIVE');
  }, []);

  const handleFinalizeOperation = useCallback(() => {
    if (!activeOperationId) return;
    setOperations((prev) =>
      prev.map((op) =>
        op.id === activeOperationId ? finalizeOperation(op, new Date()) : op
      )
    );
    setScreen('FINALIZE');
  }, [activeOperationId]);

  const handleMoveToTrash = useCallback(
    (operationId: string) => {
      const target = operations.find((op) => op.id === operationId);
      if (!target) return;
      const deletedEntry: DeletedOperation = {
        ...target,
        deletedAt: new Date().toISOString(),
      };
      setOperations((prev) => prev.filter((op) => op.id !== operationId));
      setTrashOperations((prev) => [deletedEntry, ...prev]);
      if (activeOperationId === operationId) {
        setActiveOperationId(null);
      }
    },
    [operations, activeOperationId]
  );

  const handleRestoreFromTrash = useCallback(
    (operationId: string) => {
      const target = trashOperations.find((op) => op.id === operationId);
      if (!target) return;
      const { deletedAt: _ignored, ...restored } = target;
      void _ignored;
      setTrashOperations((prev) => prev.filter((op) => op.id !== operationId));
      setOperations((prev) => [restored, ...prev]);
    },
    [trashOperations]
  );

  const handlePermanentDelete = useCallback((operationId: string) => {
    setTrashOperations((prev) => prev.filter((op) => op.id !== operationId));
  }, []);

  const handleEmptyTrash = useCallback(() => {
    setTrashOperations([]);
  }, []);

  if (screen === 'SPLASH') {
    return <SplashScreen onFinish={handleFinishSplash} />;
  }

  if (screen === 'HOME') {
    return (
      <HomeScreen
        onStartOperation={() => setScreen('SETUP')}
        onOpenHistory={() => setScreen('HISTORY')}
        totalOperationsCount={operations.length}
        pausedCount={pausedCount}
      />
    );
  }

  if (screen === 'SETUP') {
    return (
      <SetupScreen
        onBack={() => setScreen('HOME')}
        onStart={handleCreateAndStart}
      />
    );
  }

  if (screen === 'ACTIVE' && activeOperation) {
    return (
      <ActiveOperationScreen
        operation={activeOperation}
        onBackHome={() => setScreen('HOME')}
        onRegisterStage={handleRegisterStage}
        onUndoLastStage={handleUndoLastStage}
        onEditStageTime={(stageIndex, newIso) =>
          handleEditOperationStageTime(activeOperation.id, stageIndex, newIso)
        }
        onPause={handlePauseOperation}
        onEditPause={(pauseId, patch) =>
          handleEditOperationPause(activeOperation.id, pauseId, patch)
        }
        onDeletePause={(pauseId) =>
          handleDeleteOperationPause(activeOperation.id, pauseId)
        }
        onFinalize={handleFinalizeOperation}
      />
    );
  }

  if (screen === 'FINALIZE' && activeOperation) {
    return (
      <FinalizeScreen
        operation={activeOperation}
        onSaveAndReturnHome={() => {
          setActiveOperationId(null);
          setScreen('HOME');
        }}
      />
    );
  }

  return (
    <HistoryScreen
      operations={operations}
      trashOperations={trashOperations}
      onBackHome={() => setScreen('HOME')}
      onResumeOperation={handleResumeFromHistory}
      onContinueActiveOperation={handleContinueActiveFromHistory}
      onMoveToTrash={handleMoveToTrash}
      onRestoreFromTrash={handleRestoreFromTrash}
      onPermanentDelete={handlePermanentDelete}
      onEmptyTrash={handleEmptyTrash}
      onEditOperationStageTime={handleEditOperationStageTime}
      onEditOperationPause={handleEditOperationPause}
      onDeleteOperationPause={handleDeleteOperationPause}
    />
  );
}
