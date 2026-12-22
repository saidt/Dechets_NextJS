"use client";

import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  DialogProps,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CancelIcon from "@mui/icons-material/Cancel";
import { Filter, filledFilter } from "@/lib/types";
import { MuiTextField } from "@/components/form-show/Inputs";

export interface DataGridMenuProps<T extends Record<string, any>> extends DialogProps {
  filter: Filter<T>;
  tableName: string;
  onSaveFilter: (filterName: string) => void;
}

export default function UserTableFilterSaveDialog<T extends Record<string, any>>(props: DataGridMenuProps<T>) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });
  const [filterName, setFilterName] = useState<string>("");

  const handleSaveFilter = () => {
    props.onSaveFilter(filterName)
    handleClose() 
  };
  
  const handleClose = () => {
    props.onClose ? props.onClose({}, "backdropClick") : null;
  };

  // What will be saved: the fields with a value only
  const textFilter = JSON.stringify(filledFilter(props.filter))

  return (
    <Dialog open={props.open} fullScreen={isMobile}>
      <DialogTitle>Save Filter</DialogTitle>
      <DialogContent>
        <MuiTextField
          mode="Browse"
          label="Filtre"
          fullWidth
          value={textFilter}
          multiline
          maxRows={8}
          sx={{ m: 1}}
        />
        <MuiTextField
          mode="Create"
          autoFocus
          label="Nom du filtre"
          fullWidth
          value={filterName}
          onChange={(e) => setFilterName(e.target.value)}
          onClear={() => setFilterName("")}
          sx={{ m: 1}}
        />
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center' }}>
        <Button
          variant="contained"
          color="error"
          sx={{ mt: 2 }}
          startIcon={<CancelIcon />}
          onClick={handleClose}
        >
          Annuler
        </Button>
        <Button
          variant="contained"
          color="primary"
          sx={{ mt: 2 }}
          startIcon={<CheckIcon />}
          onClick={handleSaveFilter}
          disabled={!filterName.trim()}
        >
          Enregistrer
        </Button>
      </DialogActions>
    </Dialog>
  );
}