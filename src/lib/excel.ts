// xlsx-js-style: SheetJS with cell styles (the free "xlsx" package drops them when writing)
import * as XLSX from "xlsx-js-style";
import { Column } from "./types";
import { formatDate, isDateValue } from "./date-utils";

// Thin grey border on every cell
const THIN = { style: "thin", color: { rgb: "A6A6A6" } };
const BORDER = { top: THIN, bottom: THIN, left: THIN, right: THIN };

/** Header row: bold, centred, light blue background. */
const HEADER_STYLE = {
  font: { bold: true },
  alignment: { horizontal: "center", vertical: "center", wrapText: true },
  fill: { patternType: "solid", fgColor: { rgb: "DDEBF7" } },
  border: BORDER,
};
const TEXT_STYLE = { border: BORDER };
/**
 * Numbers: right-aligned, with the column's format: #,##0.00 for meta.decimals = 2, else
 * General (ids and quantities as they are). The format is part of the style: one style
 * per format, as cells sharing a style share its format.
 */
const numberStyles = new Map<string, object>();
function numberStyle(decimals?: number): object {
  const numFmt = decimals && decimals > 0 ? `#,##0.${"0".repeat(decimals)}` : "General";
  let style = numberStyles.get(numFmt);
  if (!style) {
    style = { border: BORDER, alignment: { horizontal: "right" }, numFmt };
    numberStyles.set(numFmt, style);
  }
  return style;
}

/** One data cell: number (typeof number), date as text DD/MM/YYYY, anything else as text. */
function dataCell<T extends object>(row: T, col: Column<T>): XLSX.CellObject {
  const value: unknown = col.accessorFn ? col.accessorFn(row) : row[col.accessor];

  if (value === null || value === undefined || value === "") {
    return { t: "s", v: "", s: TEXT_STYLE };
  }
  if (isDateValue(value)) {
    return { t: "s", v: formatDate(new Date(value as string | number | Date)), s: TEXT_STYLE };
  }
  // By the variable's type: a string made of digits stays text in Excel
  if (typeof value === "number") {
    return { t: "n", v: value, s: numberStyle(col.meta?.decimals) };
  }
  return { t: "s", v: String(value), s: TEXT_STYLE };
}

export function exportToExcel<T extends object>(
  tableName: string,
  columns: Column<T>[],
  data: T[]
) {
  // Header row, then one row per record, in the order of the columns (supports accessorFn)
  const header: XLSX.CellObject[] = columns.map((col) => ({ t: "s", v: col.header, s: HEADER_STYLE }));
  const rows: XLSX.CellObject[][] = data.map((row) => columns.map((col) => dataCell(row, col)));

  const worksheet = XLSX.utils.aoa_to_sheet([header, ...rows]);
  // Column widths from the screen widths (pixels → characters, about 7 px each)
  worksheet["!cols"] = columns.map((col) => ({ wch: Math.max(8, Math.round((col.width ?? 100) / 7)) }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  // Export workbook to binary array
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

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
