"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { loadSessionTableState, saveSessionTableState } from "@/services/userSettingsService";
import { Box } from "@mui/material";
import { Column, Filter, Sort, TableState } from "@/lib/types";
import { useAppContext } from "@/app/context/AppContext";
import { ReactMemTable } from "./ReactMemTable";
import ToolbarMemList from "./ToolBarMemList";
import { ReportLayout, ReportList } from "../pdf/ReportComponent";
import { downloadPdf } from "../pdf/pdfService";
import { useRouter, usePathname } from "next/navigation";
import { clientError, handleError } from "@/lib/error";
import { useSession } from "next-auth/react";
import LoadingCircle from "../ui/LoadingCircle";
import { exportToExcel } from "@/lib/excel";
import useAuth from "@/app/context/UseAuth";
import { useMediaQuery, useTheme } from "@mui/material";
import MobileToolBarMemList from "./MobileToolBarMemList";
import { ReactCardMemList } from "./ReactCardMemList";
import { applyFilter } from "@/lib/localData";
import { removeEmptyValues } from "@/lib/lib";
import { usePaginationMenu } from "./PaginationMenu";
import { ShortcutsProvider, useShortcuts } from "@/lib/useShortcuts";

export interface GenericMemListPageProps<T extends Record<string, any>> {
  title: string;
  columns: Column<T>[];
  isModalList : boolean;
  initialSort?: Sort<T>,
  permanentFilter? : Filter<T>;
  initialPageSize?: number;
  loading?: boolean;
  optionsMenu?: React.ReactNode[];
  // Returns the rows, or throws an Error whose message is shown
  fetchAllData: () => Promise<T[]>;
  //getId: (item: T) => string | number;
  renderRowActions?: (item: T) => React.ReactNode;
  onRowClick?: (item: T) => void;
  onPrint?: (data: T[]) => Promise<void>;
  mobileColumns?: Column<T>[];
}

export function GenericMemListPage<T extends Record<string, any>>({
  title,
  columns,
  isModalList,
  initialSort,
  permanentFilter,
  initialPageSize,
  loading,
  optionsMenu,
  fetchAllData,
  //getId,
  renderRowActions,
  onRowClick,
  onPrint,
  mobileColumns
}: GenericMemListPageProps<T>) {

  const [localAllData, setLocalAllData] = useState<T[]>([]);
  const [localLoading, setLocalLoading] = useState(false);

  const { data: session, status } = useSession()
  const pathname = usePathname();
  const sessionUser = session?.user;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });

  function createInitialTableState(
    columns: Column<T>[],
    initialPageSize?: number
  ): TableState<T> {
    const initialFilter = columns.reduce(
      (acc, col) => ({ ...acc, [col.accessor]: "" }),
      {} as Filter<T>
    );

    return {
      page: 0,
      pageSize: initialPageSize ?? 8,
      sort: initialSort ?? null,
      filter: initialFilter,
      quickSearch: "",
    };
  }

  // This tab's last state of the list (sessionStorage), else the defaults; always on
  // page 1 (the data is reloaded each time). Pick-lists always start from the defaults.
  const [tableState, setTableState] = useState<TableState<T>>(() => {
    const sessionState = sessionUser && !isModalList
      ? loadSessionTableState<T>(sessionUser.id, title, pathname)
      : null;
    return sessionState ? { ...sessionState, page: 0 } : createInitialTableState(columns, initialPageSize);
  });

  // Every change of the list's state is kept for this browser tab (not for pick-lists)
  useEffect(() => {
    if (sessionUser && !isModalList) {
      saveSessionTableState(sessionUser.id, title, pathname, tableState);
    }
  }, [sessionUser, isModalList, title, pathname, tableState]);

  const { addNotification } = useAppContext();
  const { authLoading } = useAuth();
  const router =  useRouter()
  const { getCurrentUrl } = useAppContext();
  const curUrl = getCurrentUrl()

  const user = session?.user

   useEffect(() => {
    if (status !== "loading" && !session) {
      clientError("GenericMemListPage: session introuvable", null, curUrl, router);
    }
  }, [status, session, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && (!user || !user.id)) {
      clientError("GenericMemListPage: no user data!", null, curUrl, router);
    }
  }, [user, status, authLoading, curUrl, router]);

  const handleExportXls = async () => {
    try {
      if (localAllData.length === 0) {
        addNotification("Aucune donnée à exporter", "warning");
        return;
      }

      await exportToExcel(title, columns, localAllData)
    } 
    catch (err: unknown) {
      handleError('Export Xlsx', err, addNotification)
    }
  };

  const handleDefaultPrint = async () => {
    try {
      if (localAllData.length === 0) {
        addNotification('Aucune donnée à imprimer !', 'info');
        return;
      }

      if (onPrint) {
        await onPrint(localAllData);
        return;
      }

      const doc = (
        <ReportLayout title={title} userId={user?.id}>
          <ReportList columns={columns} data={localAllData} />
        </ReportLayout>
      );

      await downloadPdf(doc, `${title}.pdf`);
    } 
    catch (err: unknown) {
      //consoleError(`Failed to print ${title}`, { error: String(err) });
      addNotification(err instanceof Error ? err.message : String(err), "error");
    }
  };

  // The latest fetchAllData, so the loader below always calls the caller's current one
  // (with its current props/state) without being re-created, which would reload the list
  // on every render of the caller.
  const fetchAllDataRef = useRef(fetchAllData);
  useLayoutEffect(() => {
    fetchAllDataRef.current = fetchAllData;
  });

  const fetchAllDataCallback = useCallback(async () => {
    //consoleInfo('GenericMemListPage fetchAllDataCallback')
    setLocalLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 100)); // ???
      const data = await fetchAllDataRef.current();
      //consoleInfo('GenericMemListPage fetchAllDataCallback data: ', data)
      if (permanentFilter) {
        const filteredData = applyFilter(data, permanentFilter, "")
        setLocalAllData(filteredData);
      }
      else {
        setLocalAllData(data);
      }
    }
    catch (err: unknown) {
      //consoleError("GenericMemListPage fetchAllDataCallback api error: ", err);
      setLocalAllData([]);
      handleError('fetchAllDataCallback api error', err, addNotification)
    }
    finally {
      setLocalLoading(false);
    }
  }, []);

  const handleResfresh = async () => {
    await fetchAllDataCallback()
  };

  // Loaded once when the list is mounted, then by the Refresh button
  useEffect(() => {
    fetchAllDataCallback();
  }, [fetchAllDataCallback]);

  const MemToolbar = isMobile ? MobileToolBarMemList : ToolbarMemList;

  // Phones: the card's columns (ReactCardMemList filters and searches on them)
  const cardColumns = useMemo(() => mobileColumns ?? columns.slice(0, 3), [mobileColumns, columns]);
  // "Aller à la page" / "Lignes par page" in the ☰ menu, as server lists: they need the number
  // of rows after the filters and the quick search (counted as ReactCardMemList does)
  const mobileTotal = useMemo(
    () => isMobile
      ? applyFilter(localAllData, removeEmptyValues(tableState.filter), tableState.quickSearch, cardColumns).length
      : 0,
    [isMobile, localAllData, tableState.filter, tableState.quickSearch, cardColumns]
  );
  const pagination = usePaginationMenu(tableState, setTableState, mobileTotal);

  // Keyboard: the toolbar's buttons; none for pick-lists, nor in a record page's tabs
  const shortcutKeys = useShortcuts({
    "ctrl+r": handleResfresh,
    "ctrl+e": handleExportXls,
    "ctrl+p": handleDefaultPrint,
  }, !isModalList && !!session && !!user);

  if (status === "loading" || authLoading) return <LoadingCircle />;
  if (!session || !user) return null;

  return (
    <ShortcutsProvider keys={shortcutKeys}>
    <Box>
      <MemToolbar
        quickSearch={tableState.quickSearch}
        onQuickSearchChange={(value) => setTableState((prev) => ({
          ...prev,
          quickSearch: value,
          page: 0,
        }))}
        onRefresh={handleResfresh}
        onExport={handleExportXls}
        onPrint={handleDefaultPrint}
        isModalList={isModalList}
        optionsMenu={isMobile ? [...pagination.menuItems, ...(optionsMenu ?? [])] : optionsMenu}
      />
      {isMobile ? (
        <ReactCardMemList<T>
          // The card's columns; without mobileColumns, the first 3
          columns={cardColumns}
          allData={localAllData}
          tableState={tableState}
          loading={localLoading || (loading ?? false)}
          onTableStateChange={setTableState}
          permanentFilter={permanentFilter}
          renderRowActions={renderRowActions}
          onRowClick={onRowClick}
        />
      ) : (
        <ReactMemTable<T>
        columns={columns}
        allData={localAllData}
        tableState={tableState}
        loading={localLoading || (loading ?? false)}
        onTableStateChange={setTableState}
        permanentFilter={permanentFilter}
        renderRowActions={renderRowActions}
        onRowClick={onRowClick}
      />
      )}
      {isMobile && pagination.dialog}
    </Box>
    </ShortcutsProvider>
  );
}