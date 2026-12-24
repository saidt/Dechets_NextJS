import React from "react";
import { Button, ButtonProps, Theme, Tooltip } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PrintIcon from "@mui/icons-material/Print";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import RefreshIcon from '@mui/icons-material/Refresh';
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from '@mui/icons-material/Logout';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import LastPageIcon from '@mui/icons-material/LastPage';
import { useShortcutHint } from "@/lib/useShortcuts";

export interface TipButtonProps extends ButtonProps {
  tip: string;
}

// Icon only (no label): without MUI's 64 px minimum and the space after the icon (meant for
// a label), the icon sits in the middle of the button, and a phone's toolbar has room for them
// ("&&": above the theme's phone padding of large buttons, 6px 12px, which would make them 48 px wide)
// Phones: a 40 px circle (same colours and outline as on desktop)
const iconOnlySx = (theme: Theme) => ({
  minWidth: 0,
  "&&": { px: 1 },
  "& .MuiButton-startIcon": { mx: 0 },
  [theme.breakpoints.down("md")]: { "&&": { width: 40, height: 40, p: 0, borderRadius: "50%" } },
});

export const TipButton: React.FC<TipButtonProps> = ({ tip, children, sx, ...props })  => {
  const iconOnly = React.Children.count(children) === 0;
  return (
    <Tooltip title={tip}>
      {/* A disabled button fires no events, so the Tooltip listens on this wrapper */}
      <span style={{ display: "inline-flex" }}>
        <Button {...props}
          variant="outlined"
          size="large"
          sx={[iconOnly ? iconOnlySx : { pr: 1 }, ...(Array.isArray(sx) ? sx : [sx])]}
        >
          {children}
        </Button>
      </span>
    </Tooltip>
  );
}

export const NewButton: React.FC<ButtonProps> = (props)  => {
  return (
    <TipButton {...props}
      color="warning"
      startIcon={<AddIcon />}
      tip={useShortcutHint("Ajouter", "ctrl+i")}
    />
  );
};

export const DuplicateButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="info"
      startIcon={<ContentCopyIcon />}
      tip="Dupliquer"
    >
      
    </TipButton>
  );
};

export const UpdateButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="primary"
      startIcon={<EditIcon />}
      tip={useShortcutHint("Modifier", "ctrl+e")}
    />
  );
};

export const DeleteButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="error"
      startIcon={<DeleteIcon />}
      tip={useShortcutHint("Supprimer", "ctrl+delete")}
    />
  );
};

interface SaveButtonProps extends ButtonProps {
  isSaving?: boolean;
}

export const SaveButton: React.FC<SaveButtonProps> = ({
  isSaving,
  ...props
}) => {
  return (
    <TipButton {...props}
      color="success"
      startIcon={<SaveIcon />}
      disabled={isSaving}
      tip={useShortcutHint("Enregister", "enter")}
    >
      {/*{isSaving ? "Sauvegarde..." : "Enregister"}*/}
    </TipButton>
  );
};

export const CancelButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="error"
      startIcon={<CancelIcon />}
      tip={useShortcutHint("Annuler", "escape")}
    />
  );
};

export const PrintButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="secondary"
      startIcon={<PrintIcon />}
      tip={useShortcutHint("Imprimer", "ctrl+p")}
    />
  );
};

export const RefreshButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="success"
      startIcon={<RefreshIcon />}
      tip={useShortcutHint("Rafraîchir", "ctrl+r")}
    />
  );
};

// "Bleu ciel" of the record navigation buttons (text and border; light background on hover)
export const NAV_BUTTON_COLOR = '#0EA5E9';
const navButtonSx = {
  color: NAV_BUTTON_COLOR,
  borderColor: NAV_BUTTON_COLOR,
  '&:hover': { borderColor: NAV_BUTTON_COLOR, backgroundColor: 'rgba(14, 165, 233, 0.08)' },
};

export const FirstButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      sx={navButtonSx}
      startIcon={<FirstPageIcon />}
      tip={useShortcutHint("Premier", "ctrl+left")}
    />
  );
};

export const PreviousButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      sx={navButtonSx}
      startIcon={<NavigateBeforeIcon />}
      tip={useShortcutHint("Précédent", "left")}
    />
  );
};

export const NextButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      sx={navButtonSx}
      startIcon={<NavigateNextIcon />}
      tip={useShortcutHint("Suivant", "right")}
    />
  );
};

export const LastButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      sx={navButtonSx}
      startIcon={<LastPageIcon />}
      tip={useShortcutHint("Dernier", "ctrl+right")}
    />
  );
};

export const ExportButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      startIcon={<FileDownloadIcon />}
      tip={useShortcutHint("Exporter", "ctrl+e")}
    />
  );
};

export const OptionsButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="inherit"  
      startIcon={<MenuIcon />}
      tip="Options"
    />
  );
};

export const LogoutButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="secondary"  
      startIcon={<LogoutIcon />}
      tip="Logout"
    />
  );
};

export const ExecuteButton: React.FC<ButtonProps> = (props) => {
  return (
    <TipButton {...props}
      color="primary"  
      startIcon={<PlayArrowIcon />}
      tip="Exécuter"
    />
  );
};

