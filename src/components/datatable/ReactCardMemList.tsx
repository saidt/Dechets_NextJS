"use client";

import { useMemo } from "react";
import { ReactMemTableProps } from "./ReactMemTable";
import { ReactCardList } from "./ReactCardList";
import { applyFilter, applyPagination, applySort } from "@/lib/localData";
import { removeEmptyValues } from "@/lib/lib";

/**
 * Mobile version of ReactMemTable: same props, one card per row.
 * Filters, quick search, sort and page allData here (on the card's columns), then shows that page.
 */
export function ReactCardMemList<T extends Record<string, any>>({
  columns,
  tableState,
  loading,
  allData,
  renderRowActions,
  onRowClick,
  onTableStateChange,
  permanentFilter,
}: ReactMemTableProps<T>) {
  const { rows, total } = useMemo(() => {
    const filtered = applyFilter(allData, removeEmptyValues(tableState.filter), tableState.quickSearch, columns);
    const sorted = applySort(filtered, tableState.sort);
    return {
      rows: applyPagination(sorted, tableState.page, tableState.pageSize),
      total: filtered.length,
    };
  }, [allData, tableState, columns]);

  return (
    <ReactCardList<T>
      columns={columns}
      rows={rows}
      total={total}
      tableState={tableState}
      loading={loading}
      renderRowActions={renderRowActions}
      onRowClick={onRowClick}
      onTableStateChange={onTableStateChange}
      permanentFilter={permanentFilter}
    />
  );
}
