"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Badge, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  IconButton, ListItemIcon, ListItemText, Menu, MenuItem,
  Stack, Typography,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CloseIcon from "@mui/icons-material/Close";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Column, columnFilterEntries, Filter, filterValueText } from "@/lib/types";
import { formatValue } from "@/lib/number-utils";
import { FILTER_DEBOUNCE_MS } from "@/lib/consts";
import { TableStatusBar } from "./TableStatusBar";
import { LoadingBar } from "../ui/LoadingBar";
import { ReactTableProps } from "./ReactTable";
import { MobilePagination } from "./MobilePagination";
import { MuiSelect, MuiTextField } from "../form-show/Inputs";
import { TipButton } from "../ui/ActionButtons";

/** One entry of a card's ⋮ menu (Afficher, Modifier...). */
export type RowMenuItem = {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  color?: "error";
};

export interface ReactCardListProps<T extends Record<string, any>> extends ReactTableProps<T> {
  // The card's ⋮ menu; when given, used instead of renderRowActions
  rowMenuItems?: (row: T) => RowMenuItem[];
}

// The card shows "Label: value": values are left-aligned, numbers too (right-aligned, an id
// like 120 ended far from its label)
function cellText<T extends Record<string, any>>(col: Column<T>, row: T): string {
  const raw = col.accessorFn ? col.accessorFn(row) : row[col.accessor];
  const { formatted } = formatValue(raw, col.meta?.decimals);
  return formatted === '' || formatted == null ? '' : String(formatted);
}

/**
 * Mobile version of ReactTable: same props, one card per row (server lists: rows are one page).
 * columns are the card's (the list's *_Mobile_Columns): one "Label: value" line each, the key
 * column (meta.isPrimaryKey) in bold, as in ReactTable, or, when the key isn't among them, the
 * unique one(s) (meta.isUniqueKey); sort and filters offer the same columns.
 */
export function ReactCardList<T extends Record<string, any>>({
  columns,
  rows,
  total,
  tableState,
  loading,
  renderRowActions,
  rowMenuItems,
  onRowClick,
  onTableStateChange,
  permanentFilter,
}: ReactCardListProps<T>) {
  // Bold line: the primary key, or the unique column(s) when the key isn't a card field
  const hasPrimaryKey = columns.some((col) => col.meta?.isPrimaryKey);
  const { page, pageSize, sort, filter } = tableState;

  // One ⋮ menu for the whole list, opened on the tapped card's row
  const [menu, setMenu] = useState<{ anchor: HTMLElement; items: RowMenuItem[] } | null>(null);

  // ----- Filters: same debounce as ReactTable -----
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [localFilter, setLocalFilter] = useState<Filter<T>>(filter);
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    setLocalFilter(filter);
  }, [filter]);

  useEffect(() => {
    const timers = debounceTimers.current;
    return () => Object.values(timers).forEach(clearTimeout);
  }, []);

  const handleFilterChange = useCallback((field: keyof T, value: string) => {
    setLocalFilter((prev) => ({ ...prev, [field]: value }));
    clearTimeout(debounceTimers.current[field as string]);
    debounceTimers.current[field as string] = setTimeout(() => {
      onTableStateChange((prev) => ({ ...prev, page: 0, filter: { ...prev.filter, [field]: value } }));
    }, FILTER_DEBOUNCE_MS);
  }, [onTableStateChange]);

  const clearFilters = () => {
    Object.values(debounceTimers.current).forEach(clearTimeout);
    setLocalFilter({});
    onTableStateChange((prev) => ({ ...prev, page: 0, filter: {} }));
  };

  const activeFilters = useMemo(
    () => columnFilterEntries(filter ?? {}).filter(([, v]) => filterValueText(v).trim() !== '').length,
    [filter]
  );

  // ----- Sort -----
  const handleSortField = (field: keyof T) => {
    onTableStateChange((prev) => ({ ...prev, page: 0, sort: { field, direction: prev.sort?.direction ?? 'asc' } }));
  };
  const toggleSortDirection = () => {
    onTableStateChange((prev) => prev.sort
      ? { ...prev, page: 0, sort: { ...prev.sort, direction: prev.sort.direction === 'asc' ? 'desc' : 'asc' } }
      : prev);
  };

  return (
    <>
      {/* Sort and filters */}
      <Stack direction="row" spacing={1} sx={{ px: 1, py: 1, alignItems: "center" }}>
        <MuiSelect
          mode="Create"
          size="small"
          label="Trier par"
          value={sort?.field ?? ''}
          onChange={(e) => handleSortField(e.target.value as keyof T)}
          formControlSx={{ p: 0, flex: 1 }}
        >
          {columns.map((col) => (
            <MenuItem key={String(col.accessor)} value={col.accessor as string}>{col.header}</MenuItem>
          ))}
        </MuiSelect>
        {/* Round outlined buttons, like the toolbars' (TipButton) */}
        <TipButton
          tip={sort?.direction === 'desc' ? "Décroissant" : "Croissant"}
          color="primary"
          startIcon={sort?.direction === 'desc' ? <ArrowDownwardIcon /> : <ArrowUpwardIcon />}
          onClick={toggleSortDirection}
          disabled={!sort}
          aria-label="Sens du tri"
        />
        <Badge badgeContent={activeFilters} color="primary">
          <TipButton tip="Filtres" color="primary" startIcon={<FilterListIcon />} onClick={() => setFiltersOpen(true)} aria-label="Filtres" />
        </Badge>
      </Stack>

      <MobilePagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={(p) => onTableStateChange((prev) => ({ ...prev, page: p }))}
      />

      <LoadingBar loading={loading} />

      {/* Cards */}
      <Stack spacing={1} sx={{ p: 1 }}>
        {rows.length === 0 && !loading && (
          <Typography align="center" sx={{ py: 3, color: "text.secondary" }}>Aucun résultat</Typography>
        )}
        {rows.map((row, i) => (
          <Card
            key={i}
            variant="outlined"
            onClick={() => onRowClick?.(row)}
            sx={{ p: 1.5, cursor: onRowClick ? "pointer" : "default", "&:active": onRowClick ? { bgcolor: "action.selected" } : {} }}
          >
            <Stack direction="row" sx={{ alignItems: "flex-start", gap: 1 }}>
              {/* One line per column: label, then value */}
              <Box sx={{ flex: 1, minWidth: 0, display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 1.5, rowGap: 0.25, alignItems: "baseline" }}>
                {columns.map((col) => {
                  const text = cellText(col, row);
                  return (
                    <React.Fragment key={String(col.accessor)}>
                      <Typography variant="caption" sx={{ color: "text.secondary" }}>{col.header}:</Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: col.meta?.isPrimaryKey || (!hasPrimaryKey && col.meta?.isUniqueKey) ? "bold" : "normal",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {text}
                      </Typography>
                    </React.Fragment>
                  );
                })}
              </Box>
              {rowMenuItems ? (() => {
                const items = rowMenuItems(row);
                return items.length > 0 && (
                  <IconButton
                    size="small"
                    aria-label="Actions"
                    // The ⋮ click must not open the card too
                    onClick={(e) => { e.stopPropagation(); setMenu({ anchor: e.currentTarget, items }); }}
                  >
                    <MoreVertIcon />
                  </IconButton>
                );
              })() : renderRowActions && (
                // Buttons of the row: their click must not open the card too
                <Box onClick={(e) => e.stopPropagation()}>{renderRowActions(row)}</Box>
              )}
            </Stack>
          </Card>
        ))}
      </Stack>

      <Menu anchorEl={menu?.anchor} open={menu !== null} onClose={() => setMenu(null)}>
        {menu?.items.map((item) => (
          <MenuItem
            key={item.label}
            onClick={() => { setMenu(null); item.onClick(); }}
            sx={item.color === "error" ? { color: "error.main" } : undefined}
          >
            {item.icon && <ListItemIcon sx={item.color === "error" ? { color: "error.main" } : undefined}>{item.icon}</ListItemIcon>}
            <ListItemText>{item.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>

      <Divider />
      <TableStatusBar<T> columns={columns} tableState={tableState} permanentFilter={permanentFilter} />


      {/* Filters: a dialog, so it also opens above a ReferenceField pick list (itself a dialog) */}
      <Dialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        fullWidth
        maxWidth="sm"
        fullScreen
        scroll="paper"
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", pr: 1 }}>
          <Box sx={{ flex: 1 }}>Filtres</Box>
          <IconButton onClick={() => setFiltersOpen(false)} aria-label="Fermer"><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={1.5}>
            {columns.map((col) => (
              <MuiTextField
                key={String(col.accessor)}
                mode="Create"
                size="small"
                label={col.header}
                value={filterValueText(localFilter[col.accessor])}
                onChange={(e) => handleFilterChange(col.accessor, e.target.value)}
                onClear={() => handleFilterChange(col.accessor, '')}
                fullWidth
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={clearFilters} disabled={activeFilters === 0}>Effacer</Button>
          <Button variant="contained" onClick={() => setFiltersOpen(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}