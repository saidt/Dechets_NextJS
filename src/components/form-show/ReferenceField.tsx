import * as React from "react";
import { Breakpoint } from "@mui/material";
import {
  BasicTextField,
  MuiTextFieldProps,
  renderClearEndAdornment,
  renderFollowEndAdornment,
  renderListEndAdornment,
  renderLockEndAdornment,
} from "./Inputs";
import { useRouter } from "next/navigation";
import MuiDialog from "../ui/dialog/MuiDialog";
import { Mode } from "@/lib/types";

interface ReferenceFieldProps extends MuiTextFieldProps {
  fieldName: string;
  setValue: (value: any) => void;
  onClear: () => void;
  maxWidth?: Breakpoint;
  DataTableComponent: React.ComponentType<any>;
  // Extra props for DataTableComponent (e.g. initialFilter, permanentFilter).
  // Pass a module-level DataTableComponent and put per-render values here,
  // so the list keeps its identity and is not remounted on every re-render.
  dataTableProps?: Record<string, any>;
  followUrl?: string;
  isPK?: boolean;
  forceOpen?: boolean;
}

export function ReferenceField<T extends Record<string, any>>({
  fieldName,
  setValue,
  DataTableComponent,
  dataTableProps,
  followUrl,
  isPK,
  forceOpen,
  // Used here, not passed to the TextField (React warns about unknown DOM props)
  mode,
  onClear,
  maxWidth,
  ...restProps
}: ReferenceFieldProps) {
  const [open, setOpen] = React.useState(false);

  const router = useRouter();

  React.useEffect(() => {
    if (forceOpen === true) {
      setOpen(true);
    }
  }, [forceOpen]);

  const handleRowClick = (row: T) => {
    const value = row[fieldName];
    //consoleInfo('ReferenceField handleRowClick value: ', value)
    setValue(value);
    setOpen(false);
  };

  const handleFollowClick = () => {
    if (followUrl) {
      router.push(followUrl);
    }
  };

  const handleListClick = () => {
    setOpen(true);
  };

  // Double click opens the list too, in the modes where the list button is shown
  const listModes: Mode[] = ["Create", "Edit"];
  const handleDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    restProps.onDoubleClick?.(event);
    if (listModes.includes(mode)) {
      handleListClick();
    }
  };

  return (
    <>
      <BasicTextField
        {...restProps}
        onDoubleClick={handleDoubleClick}
        disabled={
          isPK
            ? mode === "Browse" || mode === "Edit"
            : mode === "Browse"
        }
        slotProps={{
          input: {
            endAdornment: (
              <>
                {renderLockEndAdornment(mode, ["Browse"])}
                {renderClearEndAdornment(
                  mode,
                  ["Edit"],
                  onClear,
                )}
                {followUrl &&
                  renderFollowEndAdornment(
                    mode,
                    ["Browse"],
                    handleFollowClick,
                  )}
                {renderListEndAdornment(
                  mode,
                  listModes,
                  handleListClick,
                )}
              </>
            ),
          },
        }}
      />

      <MuiDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Choisir une valeur référence"
        maxWidth={maxWidth}
        children={<DataTableComponent {...dataTableProps} onRowClick={handleRowClick} />}
      />
    </>
  );
}
