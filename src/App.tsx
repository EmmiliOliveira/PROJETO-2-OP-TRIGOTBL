/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AppScreen, Operation } from './types/operation';
import {
  createOperation,
  finalizeOperation,
  pauseOperation,
  registerNextStage,
  resumeOperation,
} from './utils/operationLogic';
import {
  getNextSequenceNumber,
  loadOperations,
  saveOperations,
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
  const [activeOperationId, setActiveOperationId] = useState<string | null>(null);

  // Persist every operation update to localStorage immediately so no operational data is ever lost
  useEffect(() => {
    saveOperations(operations);
  }, [operations]);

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
      const seq = getNextSequenceNumber(operations);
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
    [operations]
  );

  const handleRegisterStage = useCallback(() => {
    if (!activeOperationId) return;
    setOperations((prev) =>
      prev.map((op) =>
        op.id === activeOperationId ? registerNextStage(op, new Date()) : op
      )
    );
  }, [activeOperationId]);

  const handlePauseOperation = useCallback(
    (motivo: string) => {
      if (!activeOperationId) return;
      setOperations((prev) =>
        prev.map((op) =>
          op.id === activeOperationId ? pauseOperation(op, motivo, new Date()) : op
        )
      );
      // Page 4 requirement: goes directly to Histórico where operation appears as PARALISADA
      setScreen('HISTORY');
    },
    [activeOperationId]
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
    // Page 5 requirement: clicking FINALIZAR immediately saves as CONCLUIDA in Histórico to prevent any loss
    setOperations((prev) =>
      prev.map((op) =>
        op.id === activeOperationId ? finalizeOperation(op, new Date()) : op
      )
    );
    setScreen('FINALIZE');
  }, [activeOperationId]);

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
        onPause={handlePauseOperation}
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
      onBackHome={() => setScreen('HOME')}
      onResumeOperation={handleResumeFromHistory}
      onContinueActiveOperation={handleContinueActiveFromHistory}
    />
  );
}
