"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Badge, Box, Button, Card, Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  IconButton, ListItemIcon, ListItemText, Menu, MenuItem,
  Stack, Tooltip, Typography,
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

/** One entry of a card's ⋮ menu (Afficher, Modifier...). */
export type RowMenuItem = {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  color?: "error";
};

export interface ReactCardListProps<T extends Record<string, any>> extends ReactTableProps<T> {
  // Card content (pickColumns in the type file); default: the first 3 columns
  mobileColumns?: Column<T>[];
  // The card's ⋮ menu; when given, used instead of renderRowActions
  rowMenuItems?: (row: T) => RowMenuItem[];
}

function cellText<T extends Record<string, any>>(col: Column<T>, row: T): { text: string; align?: string } {
  const raw = col.accessorFn ? col.accessorFn(row) : row[col.accessor];
  const { formatted, align } = formatValue(raw, col.meta?.decimals);
  return { text: formatted === '' || formatted == null ? '' : String(formatted), align: col.meta?.align ?? align };
}

/**
 * Mobile version of ReactTable: same props, one card per row.
 * Sort and filters on all the desktop columns; the cards show mobileColumns.
 */
export function ReactCardList<T extends Record<string, any>>({
  columns,
  mobileColumns,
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
  const { page, pageSize, sort, filter } = tableState;
  const cardColumns = mobileColumns && mobileColumns.length > 0 ? mobileColumns : columns.slice(0, 3);

  // One ⋮ menu for the whole list, opened on the tapped card's row
  const [menu, setMenu] = useState<{ anchor: HTMLElement; items: RowMenuItem[] } | null>(null);
  const [titleCol, subtitleCol, ...detailCols] = cardColumns;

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
        <Tooltip title={sort?.direction === 'desc' ? "Décroissant" : "Croissant"}>
          <span>
            <IconButton onClick={toggleSortDirection} disabled={!sort} aria-label="Sens du tri">
              {sort?.direction === 'desc' ? <ArrowDownwardIcon /> : <ArrowUpwardIcon />}
            </IconButton>
          </span>
        </Tooltip>
        <Badge badgeContent={activeFilters} color="primary">
          <Button variant="outlined" startIcon={<FilterListIcon />} onClick={() => setFiltersOpen(true)}>
            Filtres
          </Button>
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
          <Typography align="center" color="text.secondary" sx={{ py: 3 }}>Aucun résultat</Typography>
        )}
        {rows.map((row, i) => {
          const title = titleCol ? cellText(titleCol, row).text : '';
          const subtitle = subtitleCol ? cellText(subtitleCol, row).text : '';
          return (
            <Card
              key={i}
              variant="outlined"
              onClick={() => onRowClick?.(row)}
              sx={{ p: 1.5, cursor: onRowClick ? "pointer" : "default", "&:active": onRowClick ? { bgcolor: "action.selected" } : {} }}
            >
              <Stack direction="row" sx={{ alignItems: "flex-start", gap: 1 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: "bold", overflowWrap: "anywhere" }}>{title}</Typography>
                  {subtitle && (
                    <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>{subtitle}</Typography>
                  )}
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
              {detailCols.length > 0 && (
                <Box sx={{ mt: 1, display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 1.5, rowGap: 0.25 }}>
                  {detailCols.map((col) => {
                    const { text, align } = cellText(col, row);
                    return (
                      <React.Fragment key={String(col.accessor)}>
                        <Typography variant="caption" color="text.secondary">{col.header}</Typography>
                        <Typography variant="body2" sx={{ textAlign: align === 'right' ? 'right' : 'left', overflowWrap: "anywhere" }}>
                          {text}
                        </Typography>
                      </React.Fragment>
                    );
                  })}
                </Box>
              )}
            </Card>
          );
        })}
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

      {/* Room for the floating "+" button, which must not hide the pagination */}
      <Box sx={{ height: 80 }} />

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