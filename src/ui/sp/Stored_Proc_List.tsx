"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import { GenericMemListPage } from "@/components/datatable/GenericMemListPage";
import MuiDialog from "@/components/ui/dialog/MuiDialog";
import LoadingCircle from "@/components/ui/LoadingCircle";
import { CorrigerMenu } from "@/components/ui/menu/Menus";

import { Column } from "@/lib/types";
import { fetchStoredProc, storedProcParams } from "@/lib/fetchData";
import { clientError, handleError } from "@/lib/error";

import { useAppContext } from "@/app/context/AppContext";
import useAuth from "@/app/context/UseAuth";

import { Stored_Proc_Param_Meta_Type, Stored_Proc_Param_Type } from "@/types/sp";
import { DialogProps, ModalProps } from "@mui/material";
//import { consoleInfo } from "@/lib/consoleLog";

export interface SplMemListPageProps extends DialogProps{
  spName: string;
  open: boolean;
  progress?: { current: number; total: number };
  params?: Stored_Proc_Param_Type[];
  onClose: ModalProps["onClose"];
}

const Stored_Proc_List = ({ spName, open, progress, params, onClose, ...restProps }: SplMemListPageProps) => {
  // ✅ STATE
  const [columnsOf, setColumnsOf] = useState<{ spName: string, columns: Column<Record<string, any>>[] } | null>(null);
  const columns = useMemo(
    () => columnsOf?.spName === spName ? columnsOf.columns : [],
    [columnsOf, spName]
  );
  // The parameters and columns are kept with the name of the proc they belong to: when
  // spName changes (next proc in Stored_Proc_Manager), the previous proc's ones are ignored
  // at once, so the new proc never runs with them ("has no parameters and arguments were supplied").
  const [procParamsOf, setProcParamsOf] = useState<{ spName: string, params: Stored_Proc_Param_Type[] } | null>(null);
  const localParams = procParamsOf?.spName === spName ? procParamsOf.params : null;
  const [loading, setLoading] = useState(false);

  // ✅ CONTEXT / HOOKS
  const { data: session, status } = useSession();
  const { hasRole, authLoading } = useAuth();
  const { addNotification } = useAppContext();
  const router = useRouter();

  const { getCurrentUrl } = useAppContext();
  const curUrl = getCurrentUrl()

  // ✅ DERIVED STATE
  const user = session?.user;
  const role = useMemo(() => `${spName}.EXEC`, [spName]);
  const authorized = useMemo(() => hasRole(role), [hasRole, role]);

  // ✅ SIDE EFFECTS (ERROR HANDLING)

  useEffect(() => {
    if (status !== "loading" && !session) {
      clientError("Session introuvable", null, curUrl, router);
    }
  }, [status, session, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && (!user || !user.id)) {
      clientError("Stored_Proc_List: no user data!", null, curUrl, router);
    }
  }, [user, status, authLoading, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && open && !authorized) {
      clientError(
        `${spName}: vous n'avez pas le droit d'exécuter cette procédure stockée !`,
        null,
        curUrl || "/",
        router
      );
    }
  }, [authorized, status, authLoading, open, spName, curUrl, router]);

  // ✅ HELPERS

  const deriveColumns = useCallback(
    <T extends Record<string, any>>(firstRow: T): Column<T>[] =>
      Object.keys(firstRow).map((key) => ({
        accessor: key as keyof T,
        header: key,
        width: 100,
        meta: { printed: true, printWidth: 100 },
      })),
    []
  );

  // ✅ DATA FETCHING

  const fetchParams = async () => {
    const name = spName;
    setLoading(true);
    try {
      const response = await storedProcParams(name);
      const result = await response.json();

      if (result.error) {
        addNotification(result.error, "error");
        setProcParamsOf({ spName: name, params: [] });
      }
      else {
        const data = result.data;

        const newParams = data.map((p: Stored_Proc_Param_Meta_Type) => ({
          name: p.name.startsWith('@') ? p.name.slice(1) : p.name,
          value: null
        }));

        setProcParamsOf({ spName: name, params: newParams })
      }
    } catch (err) {
      handleError("fetchParams failed", err, addNotification);
      setProcParamsOf({ spName: name, params: [] });
    } finally {
      setLoading(false);
    }
  }

  // The proc's parameters, with the values given in params (and MAJ when given)
  const procParams = (maj?: "O" | "N"): Stored_Proc_Param_Type[] =>
    (localParams ?? []).map((lp) => {
      if (maj && lp.name === "MAJ") return { ...lp, value: maj };
      const given = params?.find((p) => p.name === lp.name);
      return given ? { ...lp, value: given.value } : lp;
    });

  const runProc = async (maj?: "O" | "N"): Promise<Record<string, any>[]> => {
    const response = await fetchStoredProc(spName, procParams(maj));
    const result = await response.json();
    if (result.error) {
      throw new Error(result.error);
    }
    return result.data;
  }

  // Called by the list (when it is mounted and by its Refresh button)
  const fetchAllData = async (): Promise<Record<string, any>[]> => {
    const data = await runProc();
    if (data.length > 0) {
      setColumnsOf({ spName, columns: deriveColumns(data[0]) });
    }
    return data;
  }

  useEffect(() => {
    const loadParams = async () => {
      if (!localParams && open) {
        await fetchParams();
      };
    }
    loadParams();
  }, [localParams, open, spName]);

  // ✅ ACTIONS

  // Runs the proc once with MAJ = 'O' (corrects). The list is hidden meanwhile (loading)
  // and shown again afterwards, which reloads it.
  const handleCorriger = async () => {
    setLoading(true);
    try {
      await runProc("O");
    } catch (err) {
      handleError("Corriger failed", err, addNotification);
    } finally {
      setLoading(false);
    }
  };

  const optionsMenu: React.ReactNode[] = localParams?.some((p) => p.name === "MAJ")
    ? [<CorrigerMenu key="corriger" onClick={handleCorriger} />]
    : [];

  // ✅ RENDER GUARDS (SAFE NOW)

  if (open && (status === "loading" || authLoading)) return <LoadingCircle />;
  if (!session || !user) return null;
  if (!authorized) return null;

  // ✅ UI

  const progressTitle = progress ?  `(${progress.current}/${progress.total})` : ''
  const title = restProps.title ? restProps.title : `${spName} ${progressTitle}`

  return (
    <MuiDialog
      title={title}
      open={open}
      onClose={onClose}
    >
      {localParams && !loading ? (
        <GenericMemListPage<Record<string, any>>
          title={spName}
          columns={columns}
          // Phones: every result column on the cards (the columns come from the procedure's
          // result, so there is no chosen subset as for the other lists)
          mobileColumns={columns}
          isModalList={false}
          fetchAllData={fetchAllData}
          optionsMenu={optionsMenu}
        />
      ) : (
        <LoadingCircle />
      )}
    </MuiDialog>
  );
};

export default Stored_Proc_List;