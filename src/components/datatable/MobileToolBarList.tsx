"use client";

import React from "react";
import { Box, Fab, ListItemIcon, ListItemText, MenuItem } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PrintIcon from "@mui/icons-material/Print";
import AddIcon from "@mui/icons-material/Add";
import DataTableMenu from "./DataTableMenu";
import { SearchTextField } from "../form-show/Inputs";
import useAuth from "@/app/context/UseAuth";
import { ToolbarListProps } from "./ToolBarList";

const MobileToolBarList = <T extends Record<string, any>>({
  quickSearch,
  isModalList,
  lastViewedId,
  lastViewedPath,
  tableName,
  filter,
  optionsMenu,
  onQuickSearchChange,
  onRefresh,
  onExport,
  onPrint,
  onNew,
  onSaveContext,
  onReadContext,
  onDeleteContext,
  onSaveFilter,
  onLoadFilter,
}: ToolbarListProps<T>) => {
  const { hasRole } = useAuth();
  const canExport = hasRole(tableName + '.EXPORT');
  const canPrint = hasRole(tableName + '.PRINT');
  const canAdd = hasRole(tableName + '.ADD');

  // Desktop buttons that move into the ⋮ menu (DataTableMenu closes itself after a click)
  const phoneMenu: React.ReactNode[] = [
    ...(onRefresh ? [
      <MenuItem key="refresh" onClick={onRefresh}>
        <ListItemIcon><RefreshIcon fontSize="small" /></ListItemIcon>
        <ListItemText>Actualiser</ListItemText>
      </MenuItem>] : []),
    ...(!isModalList && onExport && canExport ? [
      <MenuItem key="export" onClick={onExport}>
        <ListItemIcon><FileDownloadIcon fontSize="small" /></ListItemIcon>
        <ListItemText>Exporter Excel</ListItemText>
      </MenuItem>] : []),
    ...(!isModalList && onPrint && canPrint ? [
      <MenuItem key="print" onClick={onPrint}>
        <ListItemIcon><PrintIcon fontSize="small" /></ListItemIcon>
        <ListItemText>Imprimer</ListItemText>
      </MenuItem>] : []),
    ...(optionsMenu ?? []),
  ];

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1, py: 0.5 }}>
        <SearchTextField
          value={quickSearch}
          onChange={(e) => onQuickSearchChange(e.target.value)}
          onClear={() => onQuickSearchChange('')}
          mode="Browse"
          fullWidth
          sx={{ flex: 1, minWidth: 0 }}
        />
        <DataTableMenu
          lastViewedId={lastViewedId}
          lastViewedPath={lastViewedPath}
          isModalList={isModalList}
          onSaveContext={onSaveContext}
          onReadContext={onReadContext}
          onDeleteContext={onDeleteContext}
          onSaveFilter={onSaveFilter}
          onLoadFilter={onLoadFilter}
          tableName={tableName}
          filter={filter}
          optionsMenu={phoneMenu}
        />
      </Box>

      {!isModalList && onNew && canAdd && (
        <Fab
          color="warning"
          aria-label="Ajouter"
          onClick={onNew}
          sx={{ position: "fixed", right: 16, bottom: 16, zIndex: (theme) => theme.zIndex.speedDial }}
        >
          <AddIcon />
        </Fab>
      )}
    </>
  );
};

export default MobileToolBarList;