import React, { useState } from 'react';
import { PauseCircle, Trash2, X } from 'lucide-react';
import type { PauseRecord } from '../types/operation';
import {
  COMMON_PAUSE_REASONS,
  combineLocalDateAndTimeToIso,
  toLocalDateInputValue,
  toLocalTimeInputValue,
} from '../utils/operationLogic';

interface EditPauseModalProps {
  pause: PauseRecord;
  onCancel: () => void;
  onSave: (patch: {
    motivo: string;
    startTimestamp: string;
    endTimestamp: string | null;
  }) => void;
  onDelete: () => void;
}

export const EditPauseModal: React.FC<EditPauseModalProps> = ({
  pause,
  onCancel,
  onSave,
  onDelete,
}) => {
  const [motivo, setMotivo] = useState(pause.motivo);
  const [startDate, setStartDate] = useState(() =>
    toLocalDateInputValue(pause.startTimestamp)
  );
  const [startTime, setStartTime] = useState(() =>
    toLocalTimeInputValue(pause.startTimestamp)
  );
  const [endDate, setEndDate] = useState(() =>
    toLocalDateInputValue(pause.endTimestamp)
  );
  const [endTime, setEndTime] = useState(() =>
    toLocalTimeInputValue(pause.endTimestamp)
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasEnd = pause.endTimestamp !== null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivo.trim()) {
      setError('Informe o motivo da paralisação.');
      return;
    }
    const startIso = combineLocalDateAndTimeToIso(startDate, startTime);
    if (!startIso) {
      setError('Informe data e hora de início válidas.');
      return;
    }

    let endIso: string | null = null;
    if (hasEnd || endDate || endTime) {
      endIso = combineLocalDateAndTimeToIso(endDate, endTime);
      if (!endIso) {
        setError('Informe data e hora de fim válidas.');
        return;
      }
      if (new Date(endIso).getTime() < new Date(startIso).getTime()) {
        setError('O horário de fim não pode ser anterior ao horário de início.');
        return;
      }
    }

    setError(null);
    onSave({
      motivo: motivo.trim(),
      startTimestamp: startIso,
      endTimestamp: endIso,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-pause-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0f253b]/65 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-white border border-[#cde0f2] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#fef6dc] border border-[#e3c05e] flex items-center justify-center shrink-0">
              <PauseCircle className="w-5 h-5 text-[#c55a11]" />
            </div>
            <div>
              <h2
                id="edit-pause-modal-title"
                className="text-base sm:text-lg font-extrabold text-[#164069] leading-tight"
              >
                Editar Paralisação
              </h2>
              <p className="text-xs font-medium text-[#557494]">
                Ajuste horários, motivo ou remova o registro
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar edição de paralisação"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-xl text-[#557494] hover:bg-[#edf4fb] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Início */}
          <div className="bg-[#f2f7fc] border border-[#d4e4f4] rounded-2xl p-3">
            <p className="text-xs font-extrabold text-[#164069] mb-2">
              Início da Paralisação
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="edit-pause-start-date" className="sr-only">
                  Data de início
                </label>
                <input
                  id="edit-pause-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl bg-white border border-[#cde0f2] px-2.5 text-xs sm:text-sm font-mono-tabular font-semibold text-[#102e4d] focus:border-[#3a7dc1] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="edit-pause-start-time" className="sr-only">
                  Hora de início
                </label>
                <input
                  id="edit-pause-start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl bg-white border border-[#cde0f2] px-2.5 text-xs sm:text-sm font-mono-tabular font-semibold text-[#102e4d] focus:border-[#3a7dc1] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Fim */}
          {hasEnd && (
            <div className="bg-[#f2f7fc] border border-[#d4e4f4] rounded-2xl p-3">
              <p className="text-xs font-extrabold text-[#164069] mb-2">
                Fim da Paralisação
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="edit-pause-end-date" className="sr-only">
                    Data de fim
                  </label>
                  <input
                    id="edit-pause-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-white border border-[#cde0f2] px-2.5 text-xs sm:text-sm font-mono-tabular font-semibold text-[#102e4d] focus:border-[#3a7dc1] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="edit-pause-end-time" className="sr-only">
                    Hora de fim
                  </label>
                  <input
                    id="edit-pause-end-time"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl bg-white border border-[#cde0f2] px-2.5 text-xs sm:text-sm font-mono-tabular font-semibold text-[#102e4d] focus:border-[#3a7dc1] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Motivo */}
          <div>
            <label
              htmlFor="edit-pause-motivo"
              className="block text-xs font-bold text-[#164069] mb-1.5"
            >
              Motivo da paralisação
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {COMMON_PAUSE_REASONS.slice(0, 4).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMotivo(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    motivo.toLowerCase() === preset.toLowerCase()
                      ? 'bg-[#3a7dc1] text-white border-[#2c66a3]'
                      : 'bg-[#f4f8fd] text-[#164069] border-[#cde0f2]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <textarea
              id="edit-pause-motivo"
              rows={2}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="w-full rounded-2xl bg-[#f2f7fc] border border-[#cde0f2] focus:border-[#3a7dc1] focus:bg-white px-3.5 py-2 text-sm text-[#102e4d] font-medium focus:outline-none resize-none"
            />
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
              Salvar Alterações
            </button>
          </div>

          {/* Delete Pause with Safe Inline Confirmation */}
          <div className="pt-1 border-t border-[#e8f1fa]">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full min-h-[44px] rounded-2xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-[#fca5a5] text-[#b91c1c] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Apagar esta paralisação</span>
              </button>
            ) : (
              <div className="rounded-2xl bg-[#fef2f2] border border-[#f87171] p-3 flex flex-col gap-2">
                <p className="text-xs font-bold text-[#991b1b] text-center">
                  Confirmar exclusão desta paralisação?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[40px] rounded-xl bg-white border border-[#fca5a5] text-[#991b1b] font-bold text-xs cursor-pointer"
                  >
                    Manter
                  </button>
                  <button
                    type="button"
                    onClick={onDelete}
                    className="min-h-[40px] rounded-xl bg-[#e11d48] hover:bg-[#be123c] text-white font-extrabold text-xs cursor-pointer"
                  >
                    Sim, Apagar
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
