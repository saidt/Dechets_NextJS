"use client";

import React from "react";
import { Box, Divider, ListItemIcon, ListItemText, MenuItem } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PrintIcon from "@mui/icons-material/Print";
import { SearchTextField } from "../form-show/Inputs";
import OptionsMenu from "../ui/menu/OptionsMenu";
import { ToolbarMemListProps } from "./ToolBarMemList";

function MobileToolBarMemList({
  quickSearch,
  isModalList,
  optionsMenu,
  onQuickSearchChange,
  onRefresh,
  onExport,
  onPrint,
}: ToolbarMemListProps) {
  // Desktop buttons that move into the ⋮ menu
  const phoneMenu: React.ReactNode[] = [
    ...(onRefresh ? [
      <MenuItem key="refresh" onClick={onRefresh}>
        <ListItemIcon><RefreshIcon fontSize="small" /></ListItemIcon>
        <ListItemText>Actualiser</ListItemText>
      </MenuItem>] : []),
    ...(!isModalList && onExport ? [
      <MenuItem key="export" onClick={onExport}>
        <ListItemIcon><FileDownloadIcon fontSize="small" /></ListItemIcon>
        <ListItemText>Exporter Excel</ListItemText>
      </MenuItem>] : []),
    ...(!isModalList && onPrint ? [
      <MenuItem key="print" onClick={onPrint}>
        <ListItemIcon><PrintIcon fontSize="small" /></ListItemIcon>
        <ListItemText>Imprimer</ListItemText>
      </MenuItem>] : []),
    ...(optionsMenu && optionsMenu.length > 0 ? [<Divider key="options-divider" />, ...optionsMenu] : []),
  ];

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1, py: 0.5 }}>
      <SearchTextField
        value={quickSearch}
        onChange={(e) => onQuickSearchChange(e.target.value)}
        onClear={() => onQuickSearchChange('')}
        mode="Browse"
        fullWidth
        sx={{ flex: 1, minWidth: 0 }}
      />
      {phoneMenu.length > 0 && <OptionsMenu optionsMenu={phoneMenu} />}
    </Box>
  );
}

export default MobileToolBarMemList;