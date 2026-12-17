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

// Line colour from the winston level: "2026-12-17 10:00:00 [ERROR] ..."
function lineColor(line: string): string | undefined {
  if (line.includes("[ERROR]")) return "error.main";
  if (line.includes("[WARN]")) return "warning.dark";
  if (line.includes("[DEBUG]")) return "text.secondary";
  return undefined;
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
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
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
          <Button
            variant="contained"
            startIcon={<VisibilityIcon />}
            onClick={handleView}
            disabled={!date || loading}
          >
            Voir
          </Button>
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
                fontFamily: "monospace",
                fontSize: "0.8rem",
                whiteSpace: "pre",
              }}
            >
              {lines.map((line, i) => (
                <Box key={i} sx={{ color: lineColor(line) }}>{line || ' '}</Box>
              ))}
            </Paper>
          </>
        )}
      </Box>
    </BlankCard>
  );
};

export default Admin_Logs;
