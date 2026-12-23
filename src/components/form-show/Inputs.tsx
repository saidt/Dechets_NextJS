import { Mode } from "@/lib/types";
import { Checkbox, CheckboxProps, FormControl, FormHelperText, IconButton, InputLabel, Select, SelectProps, StandardTextFieldProps, SwitchProps, SxProps, TextField, Theme } from "@mui/material";
import LockIcon from '@mui/icons-material/Lock';
import ClearIcon from '@mui/icons-material/Clear';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { InputAdornment } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { MobileDateTimePicker, MobileDateTimePickerProps } from '@mui/x-date-pickers/MobileDateTimePicker';
import { MobileDatePicker, MobileDatePickerProps } from '@mui/x-date-pickers/MobileDatePicker';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useState } from "react";
import { PickerValue } from "@mui/x-date-pickers/internals";
import { Switch, FormControlLabel } from '@mui/material'
import localizedFormat from 'dayjs/plugin/localizedFormat';
import { formatNumber } from "@/lib/number-utils";

dayjs.extend(localizedFormat);
dayjs.locale('fr');

// Keeps the slotProps it is given (end adornments: lock, clear, list, show password...)
// and only forces the label to stay shrunk.
export const BasicTextField = ({ slotProps, ...props }: StandardTextFieldProps) => {
  return  (
    <TextField {...props} 
      variant="outlined"
      slotProps={{ ...slotProps, inputLabel: { ...slotProps?.inputLabel, shrink: true } }}
      sx={{ pl: 1, pr: 1, pt: 1, pb: 2 }}
    />
  )
}

export const renderLockEndAdornment = (mode: Mode, modes: Mode[]) => {
  if (modes.includes(mode)) {
    return (
      <IconButton size="small" sx={{ p: 0 }}>
        <LockIcon fontSize="small" />
      </IconButton>
    );
  }

  return (
    <></>
  );
};

export const renderClearEndAdornment = (mode: Mode, modes: Mode[], onClick: () => void) => {
  if (modes.includes(mode)) {
    return (
    <IconButton onClick={onClick} size="small" sx={{ p: 0 }}>
      <ClearIcon fontSize="small"/>
    </IconButton>
    );
  }

  return (
    <></>
  );
};

export const renderFollowEndAdornment = (mode: Mode, modes: Mode[], onClick: () => void) => {
  if (modes.includes(mode)) {
    return (
    <IconButton onClick={onClick} size="small" sx={{ p: 0 }}>
      <OpenInNewIcon fontSize="small"/>
    </IconButton>
    );
  }

  return (
    <></>
  );
};

export const renderListEndAdornment = (mode: Mode, modes: Mode[], onClick: () => void) => {
  if (modes.includes(mode)) {
    return (
    <IconButton onClick={onClick} size="small" sx={{ p: 0 }}>
      <FormatListBulletedIcon fontSize="small"/>
    </IconButton>
    );
  }

  return (
    <></>
  );
};

export const renderCalendarEndAdornment = (mode: Mode, modes: Mode[], onClick: () => void) => {
  if (modes.includes(mode)) {
    return (
    <IconButton onClick={onClick} size="small" sx={{ p: 0 }}>
      <CalendarTodayIcon fontSize="small"/>
    </IconButton>
    );
  }

  return (
    <></>
  );
};

export interface MuiTextFieldProps extends StandardTextFieldProps {
  mode: Mode;
  onClear?: () => void;
  formatter?: (value: unknown) => string;
}

export const MuiPKTextField = ({
  mode,
  onClear,
  formatter,
  value,
  slotProps,
  ...restProps
}: MuiTextFieldProps) => {
  const displayValue =
    formatter && (mode === "Browse" || mode === "Edit")
      ? formatter(value)
      : value;

  return (
    <BasicTextField
      {...restProps}
      value={displayValue}
      disabled={mode === "Browse" || mode === "Edit"}
      slotProps={{
        ...slotProps,
        input: {
          endAdornment: (
            <>
              {renderLockEndAdornment(mode, ["Browse", "Edit"])}
              {typeof onClear === "function" &&
                renderClearEndAdornment(mode, ["Create"], onClear)}
            </>
          ),
        },
      }}
    />
  );
};

export const MuiTextField = ({ mode, onClear, formatter, value, slotProps, ...restProps }: MuiTextFieldProps) => {
  const displayValue =
    formatter && (mode === "Browse")
      ? formatter(value)
      : value;

  return  (
    <BasicTextField {...restProps} 
      value={displayValue ?? ''}
      disabled={mode==="Browse"}
      slotProps={{
        ...slotProps,
        input: {
          endAdornment: (
            <>
              {renderLockEndAdornment(mode, ["Browse"])}
              {typeof onClear === "function" && renderClearEndAdornment(mode, ["Create", "Edit"], onClear)}
            </>
          ),
        },
      }}
    />
  );
};

export type MuiPasswordInputProps = Omit<MuiTextFieldProps, 'formatter' | 'onClear' | 'type'>;

/** MuiTextField for a password: masked, with a show / hide button (eye). */
export const MuiPasswordInput = ({ mode, value, slotProps, ...restProps }: MuiPasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <BasicTextField {...restProps}
      type={showPassword ? "text" : "password"}
      value={value ?? ''}
      disabled={mode === "Browse"}
      slotProps={{
        ...slotProps,
        input: {
          endAdornment: (
            <>
              {renderLockEndAdornment(mode, ["Browse"])}
              <InputAdornment position="end">
                <IconButton
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  onClick={() => setShowPassword((v) => !v)}
                  onMouseDown={(e) => e.preventDefault()}   // keep the focus in the field
                  edge="end"
                  size="small"
                >
                  {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
              </InputAdornment>
            </>
          ),
        },
      }}
    />
  );
};

export const numberFormatter = (fractionDigits = 0) => (value: unknown): string => {
  return formatNumber(Number(value), fractionDigits);
};

export interface MuiNumberFieldProps extends MuiTextFieldProps {
  fractionDigits?: number;
}

/**
 * Phones show their numeric keyboard (inputMode "decimal": digits and a decimal separator).
 * French keyboards type a comma, which the forms' number parsing (z.coerce.number) refuses:
 * it is turned into a dot as it is typed.
 */
const numberInputProps = ({ slotProps, onChange }: MuiNumberFieldProps): Pick<MuiNumberFieldProps, 'slotProps' | 'onChange'> => ({
  slotProps: { ...slotProps, htmlInput: { ...(slotProps?.htmlInput as object), inputMode: "decimal" } },
  onChange: onChange && ((e) => {
    if (e.target.value.includes(',')) e.target.value = e.target.value.replace(/,/g, '.');
    onChange(e);
  }),
});

export const MuiPKNumberField = ({ fractionDigits = 0, ...restProps }: MuiNumberFieldProps) => (
  <MuiPKTextField {...restProps}
    {...numberInputProps(restProps)}
    formatter={numberFormatter(fractionDigits)}
  />
);

export const MuiNumberField = ({ fractionDigits = 0, ...restProps }: MuiNumberFieldProps) => (
  <MuiTextField {...restProps}
    {...numberInputProps(restProps)}
    formatter={numberFormatter(fractionDigits)}
  />
);

export const SearchTextField = ({ onClear, ...restProps }: MuiTextFieldProps) => {
  return (
    <TextField {...restProps}
      variant="outlined"
      size="small"
      placeholder="Chercher..."
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small"/>
            </InputAdornment>
          ),
          endAdornment: (
            <IconButton onClick={() => onClear ? onClear() : null} size="small">
              <ClearIcon fontSize="small" />
            </IconButton>
          ),
        }
      }}
    />
  );
};

export const dateFormatter = (format = "DD/MM/YYYY HH:mm:ss") => (value: unknown): string => {
  if (!value) return "";
  const d = dayjs(value as string | Date);
  return d.isValid() ? d.format(format) : String(value);
};

export interface MuiDateFieldProps extends MuiTextFieldProps {
  dateFormat?: string;
}
export const MuiDateField = ({ dateFormat, ...restProps }: MuiDateFieldProps) => (
  <MuiTextField {...restProps} 
    formatter={dateFormatter(dateFormat)}
  />
);

interface MuiDatePickerProps extends MobileDateTimePickerProps {
  value: PickerValue | null;
  mode: Mode;
  error?: boolean;
  helperText?: React.ReactNode;
  onChange: (date: PickerValue | null) => void;
  onClear: () => void;
}

export const MuiDateTimePicker = ({ name, label, value, mode, error, helperText, onClear, onChange, ...restProps }: MuiDatePickerProps) => {
  const isDisabled = mode==="Browse"
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    setIsOpen(true)
  }

  dayjs.extend(utc);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <MobileDateTimePicker {...restProps}
        label={label}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onChange={(newValue) =>
          onChange(newValue ? dayjs.utc(newValue) : null)
        }
        slotProps={{
          textField: {
            fullWidth: true,
            variant: 'outlined',
            size: 'small',
            disabled: isDisabled,
            error,
            helperText,
            slotProps: {
              input: {
                endAdornment: (
                  <>
                    {renderLockEndAdornment(mode, ["Browse"])}
                    {renderClearEndAdornment(mode, ["Create", "Edit"], onClear)}
                    {renderCalendarEndAdornment(mode, ["Create", "Edit"], handleOpen)}
                  </>
                ),
              },
            },
          },
        }}
        sx={{ pl: 1, pr: 1, pt: 1, pb: 2 }}
        value={value ? dayjs.utc(value) : null}
      />
    </LocalizationProvider>
  )
}

interface MuiDateOnlyPickerProps extends MobileDatePickerProps {
  value: PickerValue | null;
  mode: Mode;
  error?: boolean;
  helperText?: React.ReactNode;
  onChange: (date: PickerValue | null) => void;
  onClear: () => void;
}

// Date only (no time). Works in UTC, like MuiDateTimePicker shows its values, so a
// picked day is stored as that day at 00:00 UTC and shown as the same day again.
export const MuiDatePicker = ({ name, label, value, mode, error, helperText, onClear, onChange, format = "DD/MM/YYYY", ...restProps }: MuiDateOnlyPickerProps) => {
  const isDisabled = mode==="Browse"
  const [isOpen, setIsOpen] = useState(false);

  dayjs.extend(utc);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <MobileDatePicker {...restProps}
        name={name}
        label={label}
        format={format}
        timezone="UTC"
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onChange={(newValue) =>
          onChange(newValue ? dayjs.utc(newValue).startOf("day") : null)
        }
        slotProps={{
          textField: {
            fullWidth: true,
            variant: 'outlined',
            size: 'small',
            disabled: isDisabled,
            error,
            helperText,
            slotProps: {
              input: {
                endAdornment: (
                  <>
                    {renderLockEndAdornment(mode, ["Browse"])}
                    {renderClearEndAdornment(mode, ["Create", "Edit"], onClear)}
                    {renderCalendarEndAdornment(mode, ["Create", "Edit"], () => setIsOpen(true))}
                  </>
                ),
              },
            },
          },
        }}
        sx={{ pl: 1, pr: 1, pt: 1, pb: 2 }}
        value={value ? dayjs.utc(value) : null}
      />
    </LocalizationProvider>
  )
}

export const booleanFormatter = (trueLabel = "Yes", falseLabel = "No") => (value: unknown): string => {
  if (value == null || value === "") return "";
  return Boolean(value) ? trueLabel : falseLabel;
};

export interface MuiBooleanFieldProps extends MuiTextFieldProps {
  trueLabel?: string;
  falseLabel?: string;
}
export const MuiBooleanField = ({ trueLabel, falseLabel, ...restProps }: MuiBooleanFieldProps) => (
  <MuiTextField {...restProps}
    formatter={booleanFormatter(trueLabel, falseLabel)}
  />
);

export interface MuiSwitchProps extends SwitchProps {
  label: string;
  mode: Mode;
  error?: boolean;
  helperText?: string;
}

export const MuiSwitch = ({ label, mode, error, helperText, ...restProps }: MuiSwitchProps) => {
  
return (
    <FormControl
      error={error}
      sx={{ pl: 1, pr: 1, pt: 1, pb: 2 }}
    >
      <FormControlLabel
        control={
          <Switch
            {...restProps}
            disabled={mode === "Browse"}
          />
        }
        label={label}
      />
      {helperText && (
        <FormHelperText>{helperText}</FormHelperText>
      )}
    </FormControl>
  );
}

export interface MuiCheckboxProps extends CheckboxProps {
  label: string;
  mode: Mode;
  error?: boolean;
  helperText?: string;
}

export const MuiCheckbox = ({ label, mode, error, helperText, ...restProps }: MuiCheckboxProps) => {
  
return (
    <FormControl
      error={error}
      sx={{ pl: 1, pr: 1, pt: 1, pb: 2 }}
    >
      <FormControlLabel
        control={
          <Checkbox
            {...restProps}
            disabled={mode === "Browse"}
          />
        }
        label={label}
      />
      {helperText && (
        <FormHelperText>{helperText}</FormHelperText>
      )}
    </FormControl>
  );
}

export type MuiSelectProps = SelectProps & {
  label: string;
  mode: Mode;
  error?: boolean;
  helperText?: string;
  // Added to the form's spacing (px 1, pt 1, pb 2); e.g. { p: 0, flex: 1 } in a toolbar
  formControlSx?: SxProps<Theme>;
};

export const MuiSelect = ({ label, mode, error, helperText, formControlSx, size, ...restProps }: MuiSelectProps) => {
  
  return (
    // size on the FormControl too, so the label matches a small select
    <FormControl
      error={error}
      size={size}
      sx={[{ px: 1, pt: 1, pb: 2 }, ...(Array.isArray(formControlSx) ? formControlSx : [formControlSx])]}
      fullWidth
    >
      <InputLabel>{label}</InputLabel>

      <Select
        {...restProps}
        size={size}
        label={label}
        disabled={mode === "Browse"}
      />

      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
}