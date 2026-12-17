"use client";

import BlankCard from "../../components/shared/BlankCard";
import { Alert, Box, Button, MenuItem, Paper, Stack, Typography } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import useAuth from "@/app/context/UseAuth";
import { useAppContext } from "@/app/context/AppContext";
import { MuiSelect } from "@/components/form-show/Inputs";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { apiFetch } from "@/lib/apiFetch";
import { getResponseData } from "@/lib/html";
import { clientError, handleError } from "@/lib/error";
import { Admin_Log_Day_Type, ADMIN_LOGS_FETCH_URL, LOG_ADMIN_ROLE } from "@/types/admin-log";

// Console look: dark background whatever the theme, ANSI-like colours
const CONSOLE = {
  background: "#1E1E1E",
  text: "#D4D4D4",
  timestamp: "#808080",
  context: "#4EC9B0",
} as const;

const LEVEL_COLORS: Record<string, { level: string; message?: string }> = {
  ERROR: { level: "#F14C4C", message: "#F48771" },
  WARN:  { level: "#E5C07B", message: "#E5C07B" },
  INFO:  { level: "#23D18B" },
  DEBUG: { level: "#C586C0", message: "#9D9D9D" },
};

// "2026-12-17 10:00:00 [ERROR] message | context={...}"
const LINE_RE = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[(\w+)\] (.*)$/;
const CONTEXT_SEP = " | context=";

function LogLine({ line }: { line: string }) {
  const m = LINE_RE.exec(line);
  if (!m) {
    // Continuation of the previous entry (stack trace...) or a line in another format
    return <Box sx={{ color: CONSOLE.text }}>{line || " "}</Box>;
  }
  const [, timestamp, level, rest] = m;
  const colors = LEVEL_COLORS[level.toUpperCase()] ?? { level: CONSOLE.text };
  const ctxAt = rest.indexOf(CONTEXT_SEP);
  const message = ctxAt >= 0 ? rest.slice(0, ctxAt) : rest;
  const context = ctxAt >= 0 ? rest.slice(ctxAt) : "";

  return (
    <Box>
      <Box component="span" sx={{ color: CONSOLE.timestamp }}>{timestamp} </Box>
      <Box component="span" sx={{ color: colors.level, fontWeight: "bold" }}>[{level}]</Box>
      <Box component="span" sx={{ color: colors.message ?? CONSOLE.text }}> {message}</Box>
      {context && <Box component="span" sx={{ color: CONSOLE.context }}>{context}</Box>}
    </Box>
  );
}

// Winston log files of the server, one day at a time (role dbo.LOG.ADMIN)
const Admin_Logs = () => {
  const { data: session, status } = useSession();
  const { hasRole, authLoading } = useAuth();
  const router = useRouter();
  const { getCurrentUrl, addNotification } = useAppContext();
  const curUrl = getCurrentUrl()
  const authorized = hasRole(LOG_ADMIN_ROLE);

  const [dates, setDates] = useState<string[]>([]);
  const [date, setDate] = useState<string>('');
  const [day, setDay] = useState<Admin_Log_Day_Type | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status !== "loading" && !session) {
      clientError("Session introuvable", null, curUrl, router);
    }
  }, [status, session, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && !authorized) {
      clientError(`${LOG_ADMIN_ROLE}: vous n'avez pas le droit de consulter cette page !`, null, curUrl || "/", router);
    }
  }, [status, authLoading, authorized, curUrl, router]);

  // Available days, newest first; the newest is selected
  useEffect(() => {
    if (!authorized) return;
    async function load_Dates() {
      try {
        const response = await apiFetch(ADMIN_LOGS_FETCH_URL);
        const result = await getResponseData<{ data: string[] }>(response, 'Admin_Logs load_Dates');
        setDates(result.data);
        setDate((current) => current || result.data[0] || '');
      }
      catch (err) {
        handleError('Admin_Logs load_Dates', err, addNotification);
      }
    }
    load_Dates();
  }, [authorized]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleView = async () => {
    if (!date) return;
    setLoading(true);
    try {
      const response = await apiFetch(`${ADMIN_LOGS_FETCH_URL}/${encodeURIComponent(date)}`);
      const result = await getResponseData<{ data: Admin_Log_Day_Type }>(response, 'Admin_Logs handleView');
      setDay(result.data);
    }
    catch (err) {
      setDay(null);
      handleError('Admin_Logs handleView', err, addNotification);
    }
    finally {
      setLoading(false);
    }
  };

  if (status === "loading" || authLoading) return <LoadingCircle />;
  if (!session || !authorized) return null;

  const lines = day ? day.text.split(/\r?\n/).filter((line, i, all) => line !== '' || i < all.length - 1) : [];

  return (
    <BlankCard>
      <Box sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: "stretch" }}>
          <Box sx={{ width: 260 }}>
            <MuiSelect
              name="date"
              label="Date"
              value={date}
              mode="Edit"
              onChange={(e) => setDate(e.target.value as string)}
              disabled={dates.length === 0}
            >
              {dates.map((d) => (
                <MenuItem key={d} value={d}>{d}</MenuItem>
              ))}
            </MuiSelect>
          </Box>
          {/* Same padding as MuiSelect's FormControl (pt: 1, pb: 2): the button gets the input's top and bottom */}
          <Box sx={{ pt: 1, pb: 2, display: "flex" }}>
            <Button
              variant="contained"
              startIcon={<VisibilityIcon />}
              onClick={handleView}
              disabled={!date || loading}
            >
              Voir
            </Button>
          </Box>
        </Stack>

        {dates.length === 0 && (
          <Typography sx={{ mt: 2 }} color="text.secondary">
            Aucun fichier journal sur ce serveur.
          </Typography>
        )}

        {loading && <LoadingCircle />}

        {day && !loading && (
          <>
            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
              {day.date} : {lines.length} ligne{lines.length > 1 ? 's' : ''}
            </Typography>
            {day.truncated && (
              <Alert severity="warning" sx={{ mb: 1 }}>
                Journal trop volumineux : seule la fin de la journée est affichée.
              </Alert>
            )}
            <Paper
              variant="outlined"
              sx={{
                p: 1,
                maxHeight: "65vh",
                overflow: "auto",
                bgcolor: CONSOLE.background,
                color: CONSOLE.text,
                fontFamily: "Consolas, 'Courier New', monospace",
                fontSize: "0.8rem",
                whiteSpace: "pre",
              }}
            >
              {lines.map((line, i) => (
                <LogLine key={i} line={line} />
              ))}
            </Paper>
          </>
        )}
      </Box>
    </BlankCard>
  );
};

export default Admin_Logs;
