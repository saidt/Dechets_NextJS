"use client";

import React from "react";
import { Box, ListItemIcon, ListItemText, MenuItem } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PrintIcon from "@mui/icons-material/Print";
import { NewButton } from "../ui/ActionButtons";
import DataTableMenu from "./DataTableMenu";
import { SearchTextField } from "../form-show/Inputs";
import useAuth from "@/app/context/UseAuth";
import { ToolbarListProps } from "./ToolBarList";

const MobileToolBarList = <T extends Record<string, any>>({
  quickSearch,
  isModalList,
  lastAccessedId,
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
  // In the colour of their desktop button (ActionButtons)
  const phoneMenu: React.ReactNode[] = [
    ...(onRefresh ? [
      <MenuItem key="refresh" onClick={onRefresh} sx={{ color: "success.main" }}>
        <ListItemIcon><RefreshIcon fontSize="small" color="success" /></ListItemIcon>
        <ListItemText>Actualiser</ListItemText>
      </MenuItem>] : []),
    ...(!isModalList && onExport && canExport ? [
      <MenuItem key="export" onClick={onExport} sx={{ color: "primary.main" }}>
        <ListItemIcon><FileDownloadIcon fontSize="small" color="primary" /></ListItemIcon>
        <ListItemText>Exporter Excel</ListItemText>
      </MenuItem>] : []),
    ...(!isModalList && onPrint && canPrint ? [
      <MenuItem key="print" onClick={onPrint} sx={{ color: "secondary.main" }}>
        <ListItemIcon><PrintIcon fontSize="small" color="secondary" /></ListItemIcon>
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
        {/* As on desktop (ToolBarList): the outlined "Ajouter" button, in the toolbar */}
        {!isModalList && onNew && canAdd && <NewButton onClick={onNew} />}
        <DataTableMenu
          lastAccessedId={lastAccessedId}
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
    </>
  );
};

export default MobileToolBarList;