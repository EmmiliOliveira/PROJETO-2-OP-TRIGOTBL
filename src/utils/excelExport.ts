import ExcelJS from 'exceljs';
import type { Operation } from '../types/operation';
import {
  STAGE_DEFINITIONS,
  formatExcelDate,
  formatExcelPauseDateTime,
  formatExcelTime,
  mapPausesToStageRows,
} from './operationLogic';

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FF000000' } },
  left: { style: 'thin', color: { argb: 'FF000000' } },
  bottom: { style: 'thin', color: { argb: 'FF000000' } },
  right: { style: 'thin', color: { argb: 'FF000000' } },
};

const GREEN_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF70AD47' },
};

/**
 * Generates an Excel (.xlsx) workbook replicating the exact OCRIM Belém spreadsheet:
 * - Header block: OCRIM | OPERAÇÃO OCRIM BELÉM | PARALISAÇÕES
 * - Repeating barge blocks with green headers (#70AD47):
 *   NAVIO / DATA / HORA / INÍCIO / FIM / MOTIVOS
 *   PLF / BALSA / 6 canonical stages + pauses
 */
export async function buildOcrimExcelBuffer(operations: Operation[]): Promise<ArrayBuffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'TBL APP - Operação Trigo OCRIM';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('OPERAÇÃO OCRIM BELÉM', {
    pageSetup: {
      paperSize: 9, // A4
      orientation: 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });

  // Column widths closely matching NAVIO_APOGEE_SPIRIT_20-10-26_01_BEL_M.pdf
  sheet.columns = [
    { key: 'colA', width: 27 },
    { key: 'colB', width: 13 },
    { key: 'colC', width: 13 },
    { key: 'colD', width: 17 },
    { key: 'colE', width: 17 },
    { key: 'colF', width: 32 },
  ];

  // Top Header Box (Rows 1..4)
  sheet.mergeCells('A1:A4');
  const brandCell = sheet.getCell('A1');
  brandCell.value = 'OCRIM';
  brandCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FF8B5A2B' } };
  brandCell.alignment = { vertical: 'middle', horizontal: 'center' };

  sheet.mergeCells('B1:F2');
  const titleCell = sheet.getCell('B1');
  titleCell.value = 'OPERAÇÃO OCRIM BELÉM';
  titleCell.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FF4472C4' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };

  sheet.mergeCells('B3:C4');
  sheet.mergeCells('D3:F4');
  const pauseHeaderCell = sheet.getCell('D3');
  pauseHeaderCell.value = 'PARALISAÇÕES';
  pauseHeaderCell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF000000' } };
  pauseHeaderCell.alignment = { vertical: 'middle', horizontal: 'center' };

  // Medium outer border around the top header block (A1:F4)
  for (let r = 1; r <= 4; r += 1) {
    sheet.getRow(r).height = 18;
    for (let c = 1; c <= 6; c += 1) {
      const cell = sheet.getCell(r, c);
      cell.border = {
        top: r === 1 ? { style: 'medium', color: { argb: 'FF000000' } } : undefined,
        bottom: r === 4 ? { style: 'medium', color: { argb: 'FF000000' } } : undefined,
        left: c === 1 ? { style: 'medium', color: { argb: 'FF000000' } } : undefined,
        right: c === 6 ? { style: 'medium', color: { argb: 'FF000000' } } : undefined,
      };
    }
  }

  let currentRow = 5;

  operations.forEach((op, blockIndex) => {
    // Row 1 of block: NAVIO | DATA | HORA | INÍCIO | FIM | MOTIVOS (Green bar)
    const headerValues = [
      `NAVIO: ${op.navio}`,
      'DATA',
      'HORA',
      'INÍCIO',
      'FIM',
      'MOTIVOS',
    ];
    const headerRow = sheet.getRow(currentRow);
    headerRow.height = 19;
    headerValues.forEach((val, idx) => {
      const cell = headerRow.getCell(idx + 1);
      cell.value = val;
      cell.fill = GREEN_FILL;
      cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF000000' } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: idx === 0 ? 'left' : 'center',
      };
      cell.border = THIN_BORDER;
    });
    currentRow += 1;

    // Row 2 of block: PLF
    const plfRow = sheet.getRow(currentRow);
    plfRow.height = 18;
    for (let c = 1; c <= 6; c += 1) {
      const cell = plfRow.getCell(c);
      if (c === 1) {
        cell.value = `PLF: ${op.plf}`;
        cell.fill = GREEN_FILL;
        cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF000000' } };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else {
        cell.value = '';
      }
      cell.border = THIN_BORDER;
    }
    currentRow += 1;

    // Row 3 of block: BALSA
    const balsaRow = sheet.getRow(currentRow);
    balsaRow.height = 18;
    for (let c = 1; c <= 6; c += 1) {
      const cell = balsaRow.getCell(c);
      if (c === 1) {
        cell.value = `BALSA: ${op.balsa}`;
        cell.fill = GREEN_FILL;
        cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF000000' } };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      } else {
        cell.value = '';
      }
      cell.border = THIN_BORDER;
    }
    currentRow += 1;

    // Rows 4..9 of block: The 6 Stages + mapped pauses
    const mappedPauses = mapPausesToStageRows(op.pauses);
    STAGE_DEFINITIONS.forEach((stageDef, stageIdx) => {
      const stageRec = op.stages[stageIdx];
      const pauseRec = mappedPauses[stageIdx];
      const row = sheet.getRow(currentRow);
      row.height = 18;

      const values = [
        stageDef.excelLabel,
        formatExcelDate(stageRec?.timestamp),
        formatExcelTime(stageRec?.timestamp),
        pauseRec ? formatExcelPauseDateTime(pauseRec.startTimestamp) : '',
        pauseRec ? formatExcelPauseDateTime(pauseRec.endTimestamp) : '',
        pauseRec ? pauseRec.motivo : '',
      ];

      values.forEach((val, idx) => {
        const cell = row.getCell(idx + 1);
        cell.value = val;
        cell.font = {
          name: 'Arial',
          size: 10,
          bold: idx === 0,
          color: { argb: 'FF000000' },
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: idx === 0 ? 'left' : 'center',
          wrapText: idx === 5,
        };
        cell.border = THIN_BORDER;
      });

      currentRow += 1;
    });

    // Blank separator row between barge blocks (just like the attached PDF)
    if (blockIndex < operations.length - 1) {
      const sepRow = sheet.getRow(currentRow);
      sepRow.height = 14;
      for (let c = 1; c <= 6; c += 1) {
        sepRow.getCell(c).border = {
          left: c === 1 ? { style: 'thin', color: { argb: 'FF000000' } } : undefined,
          right: c === 6 ? { style: 'thin', color: { argb: 'FF000000' } } : undefined,
        };
      }
      currentRow += 1;
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer as ArrayBuffer;
}

export function buildExcelFilename(operations: Operation[]): string {
  if (operations.length === 1) {
    const safeCode = operations[0].code.replace(/[^A-Za-z0-9_-]+/g, '_');
    return `${safeCode}.xlsx`;
  }
  const navio = (operations[0]?.navio || 'OCRIM').replace(/[^A-Za-z0-9_-]+/g, '_');
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yy = String(today.getFullYear()).slice(-2);
  return `NAVIO_${navio}_${dd}-${mm}-${yy}_OCRIM_BELEM.xlsx`;
}

export interface ExportResult {
  method: 'web-share' | 'download';
  filename: string;
}

/**
 * Generates the Excel file and shares via native Web Share API (WhatsApp on mobile)
 * with automatic browser file download fallback on desktop.
 */
export async function exportAndShareOcrimExcel(
  operations: Operation[]
): Promise<ExportResult> {
  const buffer = await buildOcrimExcelBuffer(operations);
  const filename = buildExcelFilename(operations);
  const mime =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const blob = new Blob([buffer], { type: mime });
  const file = new File([blob], filename, { type: mime });

  // Prefer native Web Share API with files (opens WhatsApp share sheet on mobile)
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: filename.replace('.xlsx', ''),
        text: `Planilha Operação Trigo OCRIM Belém - ${operations[0]?.code ?? ''}`,
        files: [file],
      });
      return { method: 'web-share', filename };
    } catch (err) {
      // If user dismissed share sheet or browser rejected, fall through to download
      if (err instanceof Error && err.name === 'AbortError') {
        return { method: 'web-share', filename };
      }
    }
  }

  // Direct file download fallback (works reliably on all desktop & mobile browsers)
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);

  return { method: 'download', filename };
}
