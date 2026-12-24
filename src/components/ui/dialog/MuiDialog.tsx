import Dialog, { DialogProps } from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import { IconButton, useMediaQuery, useTheme } from "@mui/material";
import CancelPresentationIcon from '@mui/icons-material/CancelPresentation';
import { ShortcutsScope } from "@/lib/useShortcuts";

export interface MuiDialogProps extends DialogProps {  
  title: string, 
  children: React.ReactNode,
  // Full screen on phones (below md). Default: yes, except small dialogs (maxWidth "xs": date, période)
  fullScreenOnMobile?: boolean,
}

export default function MuiDialog(props: MuiDialogProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });
  const maxWidth = props.maxWidth ? props.maxWidth : "lg";
  const fullScreen = isMobile && (props.fullScreenOnMobile ?? maxWidth !== "xs");
  
  const handleClose = () => {
    props.onClose ? props.onClose({}, "backdropClick") : null;
  };
  
  return (
    <Dialog 
      open={props.open}
      onClose={(reason) => {
        if (reason === "backdropClick") return;
        if (reason === "escapeKeyDown") return;
       handleClose();
      }}      
      fullWidth
      maxWidth={maxWidth}
      fullScreen={fullScreen}
    >
      {/* Keyboard shortcuts are off in dialogs: no key in their buttons' tooltips */}
      <ShortcutsScope disabled>
      {/* Phones: less padding; pr keeps the title off the close button, also for a long
          name without spaces (SP_..._CLIENT), which breaks anywhere */}
      <DialogTitle sx={{ m: 0, p: { xs: 1.5, md: 2 }, pr: { xs: 6, md: 7 }, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
        {props.title}
        <IconButton
          aria-label="close"
          onClick={() => handleClose()}
          sx={{
            position: "absolute",
            right: 8,
            top: { xs: 4, md: 8 },
            color: (theme) => theme.palette.grey[500]
          }}
        >
          <CancelPresentationIcon color="secondary"/>
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ m: 1 }}>{props.content}</DialogContentText>
        {props.children}
      </DialogContent>
      </ShortcutsScope>
    </Dialog>
  );
}