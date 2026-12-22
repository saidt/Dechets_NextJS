"use client";

import React from "react";
import { Box, ListItemIcon, ListItemText, MenuItem, Paper, Divider } from "@mui/material";
import {
  CancelButton, FirstButton, LastButton, NewButton, NextButton, PreviousButton, RefreshButton, SaveButton, UpdateButton,
} from "@/components/ui/ActionButtons";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PrintIcon from "@mui/icons-material/Print";
import DeleteIcon from "@mui/icons-material/Delete";
import useAuth from "@/app/context/UseAuth";
import FormShowMenu from "./FormShowMenu";
import { ToolBarEditProps } from "./ToolBarEdit";

// Height of the bar: GenericShowPage leaves this much space under the form
export const MOBILE_TOOLBAR_HEIGHT = 64;

const MobileToolBarEdit: React.FC<ToolBarEditProps> = ({
  isEditing,
  isSaving,
  tableName,
  optionsMenu,
  onRefresh,
  onNew,
  onDuplicate,
  onUpdate,
  onDelete,
  onSave,
  onCancel,
  onPrint,
  onNavigate,
  hasPrevious,
  hasNext,
}) => {
  const { hasRole } = useAuth();
  const canAdd = hasRole(tableName + '.ADD');
  const canUpdate = hasRole(tableName + '.UPDATE');
  const canDelete = hasRole(tableName + '.DELETE');
  const canPrint = hasRole(tableName + '.PRINT');

  // Secondary actions, in the ⋮ menu (FormShowMenu closes itself after a click),
  // in the colour of their desktop button (ActionButtons)
  const menu: React.ReactNode[] = [
    ...(onDuplicate && canAdd ? [
      <MenuItem key="duplicate" onClick={onDuplicate} sx={{ color: "info.main" }}>
        <ListItemIcon><ContentCopyIcon fontSize="small" color="info" /></ListItemIcon>
        <ListItemText>Dupliquer</ListItemText>
      </MenuItem>] : []),
    ...(onPrint && canPrint ? [
      <MenuItem key="print" onClick={onPrint} sx={{ color: "secondary.main" }}>
        <ListItemIcon><PrintIcon fontSize="small" color="secondary" /></ListItemIcon>
        <ListItemText>Imprimer</ListItemText>
      </MenuItem>] : []),
    ...(onDelete && canDelete ? [
      <MenuItem key="delete" onClick={onDelete} sx={{ color: "error.main" }}>
        <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
        <ListItemText>Supprimer</ListItemText>
      </MenuItem>] : []),
    ...(optionsMenu && optionsMenu.length > 0 ? [<Divider key="options-divider" />, ...optionsMenu] : []),
  ];

  return (
    <Paper
      elevation={8}
      square
      sx={{
        position: "fixed", left: 0, right: 0, bottom: 0,
        height: MOBILE_TOOLBAR_HEIGHT,
        zIndex: (theme) => theme.zIndex.appBar,
        display: "flex", alignItems: "center", gap: 0.5, px: 1,
        pb: "env(safe-area-inset-bottom)",   // above the iPhone home bar
      }}
    >
      {/* The desktop toolbar's buttons (ToolBarEdit): outlined, icon only, the tooltip names each one */}
      {isEditing ? (
        <>
          {onSave && <SaveButton onClick={onSave} isSaving={isSaving} />}
          <CancelButton onClick={onCancel} disabled={isSaving} />
        </>
      ) : (
        <>
          {onNavigate && (
            <>
              <FirstButton onClick={() => onNavigate('first')} disabled={!hasPrevious} />
              <PreviousButton onClick={() => onNavigate('prev')} disabled={!hasPrevious} />
              <NextButton onClick={() => onNavigate('next')} disabled={!hasNext} />
              <LastButton onClick={() => onNavigate('last')} disabled={!hasNext} />
            </>
          )}
          <Box sx={{ flex: 1 }} />
          {onRefresh && <RefreshButton onClick={onRefresh} />}
          {onNew && canAdd && <NewButton onClick={onNew} />}
          {onUpdate && canUpdate && <UpdateButton onClick={onUpdate} />}
          {/* Duplicate, print, delete and the page's options: in the ☰ menu (no room for more); none when empty */}
          {menu.length > 0 && (
            <FormShowMenu
              optionsMenu={menu}
              tip="Options"
            />
          )}
        </>
      )}
    </Paper>
  );
};

export default MobileToolBarEdit;