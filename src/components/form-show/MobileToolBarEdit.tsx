"use client";

import React from "react";
import { Box, Button, CircularProgress, IconButton, ListItemIcon, ListItemText, MenuItem, Paper, Divider, Tooltip } from "@mui/material";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LastPageIcon from "@mui/icons-material/LastPage";
import EditIcon from "@mui/icons-material/Edit";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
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

  // Secondary actions, in the ⋮ menu (FormShowMenu closes itself after a click)
  const menu: React.ReactNode[] = [
    ...(onDuplicate && canAdd ? [
      <MenuItem key="duplicate" onClick={onDuplicate}>
        <ListItemIcon><ContentCopyIcon fontSize="small" /></ListItemIcon>
        <ListItemText>Dupliquer</ListItemText>
      </MenuItem>] : []),
    ...(onPrint && canPrint ? [
      <MenuItem key="print" onClick={onPrint}>
        <ListItemIcon><PrintIcon fontSize="small" /></ListItemIcon>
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
      {isEditing ? (
        <>
          <Button fullWidth variant="outlined" color="error" onClick={onCancel} disabled={isSaving}>
            Annuler
          </Button>
          {onSave && (
            <Button
              fullWidth
              variant="contained"
              color="success"
              onClick={onSave}
              disabled={isSaving}
              startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
            >
              Enregistrer
            </Button>
          )}
        </>
      ) : (
        <>
          {onNavigate && (
            <Box sx={{ display: "flex" }}>
              <IconButton color="primary" onClick={() => onNavigate('first')} disabled={!hasPrevious} aria-label="Premier"><FirstPageIcon /></IconButton>
              <IconButton color="primary" onClick={() => onNavigate('prev')} disabled={!hasPrevious} aria-label="Précédent"><ChevronLeftIcon /></IconButton>
              <IconButton color="primary" onClick={() => onNavigate('next')} disabled={!hasNext} aria-label="Suivant"><ChevronRightIcon /></IconButton>
              <IconButton color="primary" onClick={() => onNavigate('last')} disabled={!hasNext} aria-label="Dernier"><LastPageIcon /></IconButton>
            </Box>
          )}
          <Box sx={{ flex: 1 }} />
          {/* Icon only: a phone has no room for labels; the tooltip names each button */}
          <Tooltip title="Rafraîchir">
            <IconButton color="success" onClick={onRefresh} aria-label="Rafraîchir"><RefreshIcon /></IconButton>
          </Tooltip>
          {onNew && canAdd && (
            <Tooltip title="Ajouter">
              <IconButton color="warning" onClick={onNew} aria-label="Ajouter"><AddIcon /></IconButton>
            </Tooltip>
          )}
          {onUpdate && canUpdate && (
            <Tooltip title="Modifier">
              <IconButton
                onClick={onUpdate}
                aria-label="Modifier"
                sx={{ bgcolor: "primary.main", color: "primary.contrastText", "&:hover": { bgcolor: "primary.dark" } }}
              >
                <EditIcon />
              </IconButton>
            </Tooltip>
          )}
          {/* No ⋮ when its menu is empty. It has no label: drop the icon's margin, or it leaves more room right than left */}
          {menu.length > 0 && (
            <FormShowMenu
              optionsMenu={menu}
              tip="Options"
              sx={{ minWidth: 0, px: 1, "& .MuiButton-startIcon": { mx: 0 } }}
            />
          )}
        </>
      )}
    </Paper>
  );
};

export default MobileToolBarEdit;