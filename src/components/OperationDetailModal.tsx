import React, { useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Info,
  Pencil,
  X,
} from 'lucide-react';
import type { Operation, PauseRecord } from '../types/operation';
import {
  STAGE_DEFINITIONS,
  formatDurationClock,
  formatExcelDate,
  formatExcelPauseDateTime,
  formatExcelTime,
  getTotalPausedMs,
  mapPausesToStageRows,
} from '../utils/operationLogic';
import { exportAndShareOcrimExcel } from '../utils/excelExport';
import { EditStageModal } from './EditStageModal';
import { EditPauseModal } from './EditPauseModal';

interface OperationDetailModalProps {
  operation: Operation;
  onClose: () => void;
  onEditStageTime: (stageIndex: number, newIso: string) => void;
  onEditPause: (
    pauseId: string,
    patch: { motivo: string; startTimestamp: string; endTimestamp: string | null }
  ) => void;
  onDeletePause: (pauseId: string) => void;
}

export const OperationDetailModal: React.FC<OperationDetailModalProps> = ({
  operation,
  onClose,
  onEditStageTime,
  onEditPause,
  onDeletePause,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [editingStageIdx, setEditingStageIdx] = useState<number | null>(null);
  const [editingPause, setEditingPause] = useState<PauseRecord | null>(null);

  const mappedPauses = mapPausesToStageRows(operation.pauses);
  const totalPausedMs = getTotalPausedMs(operation);

  const handleExportExcel = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const res = await exportAndShareOcrimExcel([operation]);
      setNotice(`Planilha "${res.filename}" gerada com sucesso.`);
    } catch {
      setNotice('Erro ao gerar a planilha Excel.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0f253b]/65 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col bg-white border border-[#cde0f2] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 bg-[#f2f7fc] border-b border-[#d4e4f4]">
          <div className="min-w-0">
            <h2
              id="detail-modal-title"
              className="font-mono-tabular text-sm sm:text-base font-extrabold text-[#164069] break-all"
            >
              {operation.code}
            </h2>
            <p className="text-xs font-semibold text-[#557494] mt-1">
              Navio: {operation.navio} · PLF: {operation.plf} · Balsa: {operation.balsa}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes da operação"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 inline-flex items-center justify-center rounded-xl text-[#164069] hover:bg-[#e2eef9] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Exact OCRIM Belém Spreadsheet Preview with Inline Edit Triggers */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
          <p className="text-xs font-medium text-[#557494]">
            Toque no ícone de lápis em qualquer etapa ou paralisação para corrigir horários ou motivos antes de exportar o Excel.
          </p>

          <div className="overflow-x-auto rounded-xl border border-[#70ad47]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#70ad47] text-black font-bold">
                  <th className="px-2.5 py-2 border border-black/40 whitespace-nowrap">
                    NAVIO: {operation.navio}
                  </th>
                  <th className="px-2 py-2 border border-black/40 text-center">DATA</th>
                  <th className="px-2 py-2 border border-black/40 text-center">HORA</th>
                  <th className="px-2 py-2 border border-black/40 text-center">INÍCIO</th>
                  <th className="px-2 py-2 border border-black/40 text-center">FIM</th>
                  <th className="px-2.5 py-2 border border-black/40 text-center">MOTIVOS</th>
                </tr>
                <tr>
                  <th className="px-2.5 py-1.5 border border-black/30 bg-[#70ad47] text-black font-bold">
                    PLF: {operation.plf}
                  </th>
                  <td colSpan={5} className="border border-black/20 bg-white" />
                </tr>
                <tr>
                  <th className="px-2.5 py-1.5 border border-black/30 bg-[#70ad47] text-black font-bold">
                    BALSA: {operation.balsa}
                  </th>
                  <td colSpan={5} className="border border-black/20 bg-white" />
                </tr>
              </thead>
              <tbody className="bg-white text-black">
                {STAGE_DEFINITIONS.map((def, idx) => {
                  const stageRec = operation.stages[idx];
                  const pauseRec = mappedPauses[idx];
                  return (
                    <tr key={def.key}>
                      <td className="px-2.5 py-1.5 border border-black/25 font-bold whitespace-nowrap">
                        {def.excelLabel}
                      </td>
                      <td className="px-2 py-1.5 border border-black/25 text-center font-mono-tabular whitespace-nowrap">
                        {formatExcelDate(stageRec?.timestamp)}
                      </td>
                      <td className="px-2 py-1.5 border border-black/25 text-center font-mono-tabular whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <span>{formatExcelTime(stageRec?.timestamp)}</span>
                          {stageRec?.timestamp && (
                            <button
                              type="button"
                              onClick={() => setEditingStageIdx(idx)}
                              aria-label={`Editar horário de ${def.label}`}
                              className="p-1 rounded-md text-[#2c66a3] hover:bg-[#e6f1fb] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-2 py-1.5 border border-black/25 text-center font-mono-tabular whitespace-nowrap">
                        {pauseRec ? formatExcelPauseDateTime(pauseRec.startTimestamp) : ''}
                      </td>
                      <td className="px-2 py-1.5 border border-black/25 text-center font-mono-tabular whitespace-nowrap">
                        {pauseRec ? formatExcelPauseDateTime(pauseRec.endTimestamp) : ''}
                      </td>
                      <td className="px-2.5 py-1.5 border border-black/25 text-center">
                        {pauseRec ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span>{pauseRec.motivo}</span>
                            <button
                              type="button"
                              onClick={() => setEditingPause(pauseRec)}
                              aria-label={`Editar ou apagar paralisação ${pauseRec.motivo}`}
                              className="p-1 rounded-md text-[#9a6700] hover:bg-[#fef6dc] cursor-pointer shrink-0"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          ''
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold text-[#164069] bg-[#f2f7fc] rounded-2xl px-3.5 py-2.5 border border-[#d4e4f4]">
            <span>Tempo total paralisado:</span>
            <span className="font-mono-tabular font-extrabold">
              {totalPausedMs > 0 ? formatDurationClock(totalPausedMs) : '00:00 (sem paralisações)'}
            </span>
          </div>

          {notice && (
            <div
              role="status"
              className="rounded-2xl px-3.5 py-2.5 text-xs font-semibold bg-[#fef6dc] border border-[#e3c05e] text-[#5c4200] flex items-center gap-2 overflow-hidden"
            >
              {notice.includes('sucesso') ? (
                <CheckCircle2 className="w-4 h-4 text-[#4a782d] shrink-0" />
              ) : (
                <Info className="w-4 h-4 shrink-0" />
              )}
              <span className="min-w-0 [overflow-wrap:anywhere]">{notice}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#f2f7fc] border-t border-[#d4e4f4] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() =>
              setNotice(
                'Modelo de relatório PDF ainda não anexado. Botão pronto para futura ativação.'
              )
            }
            className="min-h-[48px] px-4 rounded-2xl bg-gradient-to-b from-[#d4671b] to-[#b8510d] border border-[#8f3f09] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>ENVIAR RELATÓRIO</span>
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={exporting}
            className="min-h-[48px] px-4 rounded-2xl bg-gradient-to-b from-[#5d923c] to-[#4a782d] disabled:opacity-60 border border-[#395e22] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{exporting ? 'GERANDO...' : 'ENVIAR EXCEL'}</span>
          </button>
        </div>
      </div>

      {editingStageIdx !== null && operation.stages[editingStageIdx]?.timestamp && (
        <EditStageModal
          stageIndex={editingStageIdx}
          currentTimestamp={operation.stages[editingStageIdx].timestamp!}
          canUndoStage={false}
          onCancel={() => setEditingStageIdx(null)}
          onSave={(newIso) => {
            onEditStageTime(editingStageIdx, newIso);
            setEditingStageIdx(null);
            setNotice('Horário da etapa atualizado.');
          }}
        />
      )}

      {editingPause && (
        <EditPauseModal
          pause={editingPause}
          onCancel={() => setEditingPause(null)}
          onSave={(patch) => {
            onEditPause(editingPause.id, patch);
            setEditingPause(null);
            setNotice('Paralisação atualizada.');
          }}
          onDelete={() => {
            onDeletePause(editingPause.id);
            setEditingPause(null);
            setNotice('Paralisação removida.');
          }}
        />
      )}
    </div>
  );
};
