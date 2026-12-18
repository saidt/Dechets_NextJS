import { Column } from "@/lib/types";

/**
 * Mobile card columns: a subset of the desktop columns, in card order.
 * 1st = card title (bold), 2nd = subtitle, the others = "Header: value" lines.
 * Header, format, decimals and alignment come from the desktop column.
 */
export function pickColumns<T extends object>(columns: Column<T>[], accessors: (keyof T)[]): Column<T>[] {
  return accessors.map((accessor) => {
    const col = columns.find((c) => c.accessor === accessor);
    if (!col) throw new Error(`pickColumns: no column '${String(accessor)}'`);
    return col;
  });
}