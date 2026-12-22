"use client";

import React, { useState } from "react";
import {
  Button, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider,
  ListItemIcon, ListItemText, MenuItem, Stack,
} from "@mui/material";
import LowPriorityIcon from "@mui/icons-material/LowPriority";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import { TableState } from "@/lib/types";
import { PAGE_SIZE_OPTIONS } from "./Pagination";
import { MuiSelect, MuiTextField } from "../form-show/Inputs";

/**
 * Phone lists: "Aller à la page" and "Lignes par page" for the toolbar's ⋮ menu,
 * and the dialog they open. Call it in every render (it's a hook); use the result on phones only.
 */
export function usePaginationMenu<T extends Record<string, any>>(
  tableState: TableState<T>,
  setTableState: React.Dispatch<React.SetStateAction<TableState<T>>>,
  total: number,
): { menuItems: React.ReactNode[]; dialog: React.ReactNode } {
  const [open, setOpen] = useState(false);
  const [pageText, setPageText] = useState('');
  const [size, setSize] = useState(tableState.pageSize);

  const lastPage = Math.max(1, Math.ceil(total / tableState.pageSize));

  const openDialog = () => {
    setPageText(String(tableState.page + 1));
    setSize(tableState.pageSize);
    setOpen(true);
  };

  const apply = () => {
    if (size !== tableState.pageSize) {
      // A new page size starts again from the first page, like the desktop select
      setTableState((prev) => ({ ...prev, page: 0, pageSize: size }));
    }
    else {
      const wanted = Math.min(Math.max(1, Number(pageText) || 1), lastPage);
      setTableState((prev) => ({ ...prev, page: wanted - 1 }));
    }
    setOpen(false);
  };

  const menuItems: React.ReactNode[] = [
    <Divider key="pagination-top" />,
    <MenuItem key="goto-page" onClick={openDialog}>
      <ListItemIcon><LowPriorityIcon fontSize="small" /></ListItemIcon>
      <ListItemText>Aller à la page…</ListItemText>
    </MenuItem>,
    <MenuItem key="page-size" onClick={openDialog}>
      <ListItemIcon><FormatListNumberedIcon fontSize="small" /></ListItemIcon>
      <ListItemText>Lignes par page ({tableState.pageSize})</ListItemText>
    </MenuItem>,
    <Divider key="pagination-bottom" />,
  ];

  const dialog = (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
      <DialogTitle>Pagination</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <MuiTextField
            // Locked while a new page size is chosen (it restarts from page 1)
            mode={size !== tableState.pageSize ? "Browse" : "Create"}
            label={`Page (1 à ${lastPage})`}
            value={pageText}
            onChange={(e) => setPageText(e.target.value.replace(/\D/g, ''))}
            // preventDefault: the same Enter otherwise reached the ☰ button the closing dialog
            // gives the focus back to, and reopened the menu
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
            onClear={() => setPageText('')}
            slotProps={{ htmlInput: { inputMode: "numeric" } }}
            fullWidth
            autoFocus
          />
          <MuiSelect
            mode="Create"
            label="Lignes par page"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            formControlSx={{ p: 0 }}
          >
            {PAGE_SIZE_OPTIONS.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </MuiSelect>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)}>Annuler</Button>
        <Button variant="contained" onClick={apply}>OK</Button>
      </DialogActions>
    </Dialog>
  );

  return { menuItems, dialog };
}