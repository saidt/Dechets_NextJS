// exceljs: Excel files with cell styles, written in the browser.
// Loaded on the first export only (import() below): it is a large library.
import type { Borders, Cell, Style } from "exceljs";
import { Column } from "./types";
import { formatDate, isDateValue } from "./date-utils";

// Thin black border on every cell
const THIN = { style: "thin" as const, color: { argb: "FF000000" } };
const BORDER: Partial<Borders> = { top: THIN, bottom: THIN, left: THIN, right: THIN };

/** Header row: bold, centred, light blue background. */
const HEADER_STYLE: Partial<Style> = {
  font: { bold: true },
  alignment: { horizontal: "center", vertical: "middle", wrapText: true },
  fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFDDEBF7" } },
  border: BORDER,
};
const TEXT_STYLE: Partial<Style> = { border: BORDER };

/**
 * Numbers: right-aligned, with the column's format: #,##0.00 for meta.decimals = 2, else
 * General (ids and quantities as they are).
 */
function numberStyle(decimals?: number): Partial<Style> {
  const numFmt = decimals && decimals > 0 ? `#,##0.${"0".repeat(decimals)}` : "General";
  return { border: BORDER, alignment: { horizontal: "right" }, numFmt };
}

/** One data cell: number (typeof number), date as text DD/MM/YYYY, anything else as text. */
function setDataCell<T extends object>(cell: Cell, row: T, col: Column<T>): void {
  const value: unknown = col.accessorFn ? col.accessorFn(row) : row[col.accessor];

  if (value === null || value === undefined || value === "") {
    cell.style = TEXT_STYLE;
    return;
  }
  if (isDateValue(value)) {
    cell.value = formatDate(new Date(value as string | number | Date));
    cell.style = TEXT_STYLE;
    return;
  }
  // By the variable's type: a string made of digits stays text in Excel
  if (typeof value === "number") {
    cell.value = value;
    cell.style = numberStyle(col.meta?.decimals);
    return;
  }
  cell.value = String(value);
  cell.style = TEXT_STYLE;
}

export async function exportToExcel<T extends object>(
  tableName: string,
  columns: Column<T>[],
  data: T[]
): Promise<void> {
  const { default: ExcelJS } = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Sheet1");

  // Column widths from the screen widths (pixels → characters, about 7 px each)
  worksheet.columns = columns.map((col) => ({ width: Math.max(8, Math.round((col.width ?? 100) / 7)) }));

  // Header row, then one row per record, in the order of the columns (supports accessorFn)
  const header = worksheet.getRow(1);
  columns.forEach((col, c) => {
    const cell = header.getCell(c + 1);
    cell.value = col.header;
    cell.style = HEADER_STYLE;
  });

  data.forEach((row, r) => {
    const excelRow = worksheet.getRow(r + 2);
    columns.forEach((col, c) => setDataCell(excelRow.getCell(c + 1), row, col));
  });

  const excelBuffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${tableName}.xlsx`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
