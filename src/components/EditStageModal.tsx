import React, { useState } from 'react';
import { Clock, RotateCcw, X } from 'lucide-react';
import {
  STAGE_DEFINITIONS,
  combineLocalDateAndTimeToIso,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from '../utils/operationLogic';

interface EditStageModalProps {
  stageIndex: number;
  currentTimestamp: string;
  canUndoStage: boolean;
  onCancel: () => void;
  onSave: (newIso: string) => void;
  onUndoStage?: () => void;
}

export const EditStageModal: React.FC<EditStageModalProps> = ({
  stageIndex,
  currentTimestamp,
  canUndoStage,
  onCancel,
  onSave,
  onUndoStage,
}) => {
  const stageDef = STAGE_DEFINITIONS[Math.min(Math.max(stageIndex, 0), 5)];
  const [dateVal, setDateVal] = useState(() =>
    toLocalDateInputValue(currentTimestamp)
  );
  const [timeVal, setTimeVal] = useState(() =>
    toLocalTimeInputValue(currentTimestamp)
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const combined = combineLocalDateAndTimeToIso(dateVal, timeVal);
    if (!combined) {
      setError('Informe uma data e horário válidos.');
      return;
    }
    setError(null);
    onSave(combined);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-stage-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0f253b]/65 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full max-w-md bg-white border border-[#cde0f2] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#edf4fb] border border-[#c6dcf2] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-[#2c66a3]" />
            </div>
            <div>
              <h2
                id="edit-stage-modal-title"
                className="text-base sm:text-lg font-extrabold text-[#164069] leading-tight"
              >
                Editar Horário da Etapa
              </h2>
              <p className="text-xs font-semibold text-[#557494]">
                {stageDef.label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar edição de etapa"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-xl text-[#557494] hover:bg-[#edf4fb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-stage-date"
                className="block text-xs font-bold text-[#164069] mb-1.5"
              >
                Data
              </label>
              <input
                id="edit-stage-date"
                type="date"
                value={dateVal}
                onChange={(e) => {
                  setDateVal(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#f2f7fc] border border-[#cde0f2] focus:border-[#3a7dc1] focus:bg-white px-3 text-sm font-mono-tabular font-semibold text-[#102e4d] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-stage-time"
                className="block text-xs font-bold text-[#164069] mb-1.5"
              >
                Horário
              </label>
              <input
                id="edit-stage-time"
                type="time"
                value={timeVal}
                onChange={(e) => {
                  setTimeVal(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#f2f7fc] border border-[#cde0f2] focus:border-[#3a7dc1] focus:bg-white px-3 text-sm font-mono-tabular font-semibold text-[#102e4d] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-[#b91c1c]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[48px] rounded-2xl bg-[#f2f7fc] hover:bg-[#e6f0fa] border border-[#cde0f2] text-[#164069] font-bold text-sm cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[48px] rounded-2xl bg-gradient-to-b from-[#4f8fd0] to-[#3a7dc1] border border-[#2c66a3] text-white font-extrabold text-sm cursor-pointer"
            >
              Salvar Horário
            </button>
          </div>

          {canUndoStage && onUndoStage && (
            <button
              type="button"
              onClick={onUndoStage}
              className="w-full min-h-[44px] rounded-2xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fca5a5] text-[#b91c1c] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Desfazer registro desta etapa</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
