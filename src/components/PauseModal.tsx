import React, { useMemo, useState } from 'react';
import { AlertTriangle, Clock, X } from 'lucide-react';
import {
  COMMON_PAUSE_REASONS,
  STAGE_DEFINITIONS,
  formatExcelPauseDateTime,
} from '../utils/operationLogic';

interface PauseModalProps {
  stageIndex: number;
  operationCode: string;
  onCancel: () => void;
  onConfirm: (motivo: string) => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  stageIndex,
  operationCode,
  onCancel,
  onConfirm,
}) => {
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<string | null>(null);

  const stageDef = STAGE_DEFINITIONS[Math.min(Math.max(stageIndex, 0), 5)];
  const nowFormatted = useMemo(() => formatExcelPauseDateTime(new Date().toISOString()), []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!motivo.trim()) {
      setError('Informe o motivo da paralisação para continuar.');
      return;
    }
    setError(null);
    onConfirm(motivo.trim());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0f253b]/65 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full max-w-md bg-white border border-[#cde0f2] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#fef6dc] border border-[#e3c05e] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#c55a11]" />
            </div>
            <div>
              <h2
                id="pause-modal-title"
                className="text-base sm:text-lg font-extrabold text-[#164069] leading-tight"
              >
                Registrar Paralisação
              </h2>
              <p className="text-xs font-medium text-[#557494] truncate max-w-[240px]">
                {operationCode}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar janela de paralisação"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-xl text-[#557494] hover:bg-[#edf4fb] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Context metadata: Stage + Auto Date/Time */}
        <div className="bg-[#f2f7fc] border border-[#d4e4f4] rounded-2xl px-3.5 py-2.5 mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#164069]">
          <span className="font-bold">Etapa: {stageDef.label}</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#3a7dc1]" />
            Início: {nowFormatted}
          </span>
        </div>

        {/* Quick Reason Selectors */}
        <div className="mb-3.5">
          <p className="text-xs font-bold text-[#3f678f] mb-2">Motivos frequentes:</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_PAUSE_REASONS.map((preset) => {
              const selected = motivo.toLowerCase() === preset.toLowerCase();
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setMotivo(preset);
                    setError(null);
                  }}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#3a7dc1] text-white border-[#2c66a3]'
                      : 'bg-[#f4f8fd] text-[#164069] border-[#cde0f2] hover:bg-[#e7f1fb]'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="input-pause-motivo"
              className="block text-xs font-bold text-[#164069] mb-1.5"
            >
              Motivo da paralisação
            </label>
            <textarea
              id="input-pause-motivo"
              rows={3}
              value={motivo}
              onChange={(e) => {
                setMotivo(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Descreva o motivo (ex: sugador com problema)..."
              className="w-full rounded-2xl bg-[#f2f7fc] border border-[#cde0f2] focus:border-[#3a7dc1] focus:bg-white px-3.5 py-2.5 text-sm text-[#102e4d] font-medium placeholder:text-[#7a94b0] focus:outline-none resize-none"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-semibold text-[#b91c1c]">
                {error}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[48px] rounded-2xl bg-[#f2f7fc] hover:bg-[#e6f0fa] border border-[#cde0f2] text-[#164069] font-bold text-sm transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[48px] rounded-2xl bg-[#fef6dc] hover:bg-[#fceec2] border-2 border-[#e3c05e] text-[#143b63] font-extrabold text-sm transition-colors cursor-pointer"
            >
              Confirmar Paralisação
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
