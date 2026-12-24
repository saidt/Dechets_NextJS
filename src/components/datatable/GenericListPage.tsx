"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { Box, IconButton } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";
import { Column, Filter, Sort, TableState, filledFilter, normalizeFilter } from "@/lib/types";
import ToolbarList from "./ToolBarList";
import { useAppContext } from "@/app/context/AppContext";
import { deleteSessionTableState, loadSessionTableState, saveSessionTableState } from "@/services/userSettingsService";
import { deleteTableState, loadLastAccessedId, loadTableState, saveTableState } from "@/services/userSettingsService";
import { idToUrl } from "@/lib/urlId";
import { ReactTable } from "./ReactTable";
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { getResponseData } from "@/lib/html";
import { USER_TABLE_FILTER_CHILD_URL } from "@/types/user-table-filter";
import useAuth from "@/app/context/UseAuth";
import { ReportLayout, ReportList } from "../pdf/ReportComponent";
import { downloadPdf } from "@/components/pdf/pdfService";
import { clientError, handleError } from "@/lib/error";
import { NextResponse } from "next/server";
import { exportToExcel } from "@/lib/excel";
import { useSession } from "next-auth/react";
import LoadingCircle from "../ui/LoadingCircle";
import { USER_FETCH_URL } from "@/types/user";
import { useMediaQuery, useTheme } from "@mui/material";
import { ReactCardList, RowMenuItem } from "./ReactCardList";
import MobileToolBarList from "./MobileToolBarList";
import { ShortcutsProvider, useShortcuts } from "@/lib/useShortcuts";
import { usePaginationMenu } from "./PaginationMenu";
//import { consoleError } from "@/lib/consoleLog";

export interface GenericListPageProps<T extends Record<string, any>> {
  tableName: string;
  title: string;
  columns: Column<T>[];
  isModalList : boolean;
  initialSort?: Sort<T>,
  initialFilter?: Filter<T>;
  permanentFilter? : Filter<T>;
  initialPageSize?: number;
  loading?: boolean;
  childUrl?: string;
  optionsMenu?: React.ReactNode[];
  fetchData: (state: TableState<T>) => Promise<NextResponse>;
  fetchAllData: (state: TableState<T>) => Promise<NextResponse>;
  getId: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  onPrint?: (data: T[]) => Promise<void>;
  // Display only: no Edit button on the rows, no New button in the toolbar
  readOnly?: boolean;
  mobileColumns?: Column<T>[];
}

export function GenericListPage<T extends Record<string, any>>({
  tableName,
  title,
  columns,
  isModalList,
  initialSort,
  initialFilter,
  permanentFilter,
  initialPageSize,
  loading,
  childUrl,
  optionsMenu,
  fetchData,
  fetchAllData,
  getId,
  onRowClick,
  onPrint,
  readOnly = false,
  mobileColumns,
}: GenericListPageProps<T>) {

  const [lastAccessedId, setLastAccessedId] = useState<string | number | null>(null);
  const [data, setData] = useState<T[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [localLoading, setLocalLoading] = useState(false);

  const { data: session, status } = useSession()
  const { addNotification, getCurrentUrl } = useAppContext();
  const { hasRole, authLoading } = useAuth();
  const router =  useRouter()
  const curUrl = getCurrentUrl()
  const pathname = usePathname();

  const user = session?.user
  const role = useMemo(() => `${tableName}.LIST`, [tableName]);
  const authorized = useMemo(() => hasRole(role), [hasRole, role]);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });

  // The list's starting state, and whether it comes from the defaults (computed once)
  const [start] = useState<{ state: TableState<T>; fromDefaults: boolean }>(() => {
    const initialTableState : TableState<T> = {
      page: 0,
      pageSize: initialPageSize ?? 8,
      sort: initialSort ?? null,
      filter: {},
      quickSearch: "",
    };

    // Pick-lists (isModalList) always start from their caller's initialFilter
    if (user && !isModalList) {
      // This tab's last state of the list (sessionStorage); the saved context (database) is read below
      const sessionState = loadSessionTableState<T>(user.id, tableName, pathname);
      if (sessionState) return { state: sessionState, fromDefaults: false };
    }

    if (initialFilter) {
      initialTableState.filter = initialFilter 
      return { state: initialTableState, fromDefaults: true };
    }

    const emptyFilter = columns.reduce(
      (acc, col) => ({ ...acc, [col.accessor]: "" }),
      {} as Filter<T>
    );

    //consoleInfo("GenericListPage emptyFilter: ", emptyFilter);

    return {
      state: {
        page: 0,
        pageSize: initialPageSize ?? 8,
        sort: initialSort ?? null,
        filter: emptyFilter,
        quickSearch: "",
      },
      fromDefaults: true,
    };
  });

  const [tableState, setTableState] = useState<TableState<T>>(start.state);

  // A list that starts from its defaults (no state for this tab, no saved context)
  // opens on its last page, once the first answer gives the total (not pick-lists)
  const goToLastPage = useRef(start.fromDefaults && !isModalList);

  // No state for this tab: the saved context (database) is read before the first fetch
  const [contextReady, setContextReady] = useState<boolean>(() => !(start.fromDefaults && user && !isModalList));

  useEffect(() => {
    if (contextReady || !user) return;
    let cancelled = false;
    loadTableState<T>(user.id, tableName).then((saved) => {
      if (cancelled) return;
      if (saved) {
        setTableState(saved);
        goToLastPage.current = false;   // a saved context keeps its page
      }
      setContextReady(true);
    });
    return () => { cancelled = true; };
  }, [contextReady, user, tableName]);

  // Every change of the list's state is kept for this browser tab (not for pick-lists).
  // The fixed filter is saved with it so the show pages navigate with the same filters
  // (the list itself always sends the screen's own permanentFilter, never a saved one).
  useEffect(() => {
    if (user && !isModalList && contextReady) {
      saveSessionTableState(user.id, tableName, pathname, { ...tableState, permanentFilter });
    }
  }, [user, isModalList, contextReady, tableName, pathname, tableState, permanentFilter]);

  useEffect(() => {
    if (status !== "loading" && !session) {
      clientError("GenericListPage: session introuvable", null, curUrl, router);
    }
  }, [status, session, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && (!user || !user.id)) {
      clientError("GenericListPage: no user data!", null, curUrl, router);
    }
  }, [user, status, authLoading, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && !authorized) {
      clientError(
        `${tableName}: vous n'avez pas le droit de consulter cette page !`,
        null,
        curUrl || "/",
        router
      );
    }
  }, [authorized, status, authLoading, tableName, curUrl, router]);

    const handleSaveContext = async () => {
    if (!user) return;
    try {
      await saveTableState(user.id, tableName, tableState);
      addNotification("Contexte sauvegardé", "success");
    }
    catch (err: unknown) {
      addNotification(err instanceof Error ? err.message : String(err), "error");
    }
  };

  const handleReadContext = async () => {
    if (!user) return;
    const savedState = await loadTableState<T>(user.id, tableName);
    if (savedState) {
      setTableState(savedState);
      addNotification("Contexte chargé", "success");
    }
    else {
      addNotification("Aucun contexte sauvegardé", "warning");
    }
  };

  const handleDeleteContext = async () => {
    if (!user) return;
    try {
      // The saved context (database) and this tab's state of the list (sessionStorage)
      const deleted = await deleteTableState(user.id, tableName);
      deleteSessionTableState(user.id, tableName, pathname);
      addNotification(deleted ? "Contexte supprimé" : "Aucun contexte sauvegardé", deleted ? "success" : "warning");
    }
    catch (err: unknown) {
      addNotification(err instanceof Error ? err.message : String(err), "error");
    }
  };

  const handleLoadFilter = (filter: Filter<T>) => {
    //consoleInfo('GenericListPage handleLoadFilter filter: ', filter)
    //consoleInfo('GenericListPage handleLoadFilter tableState.filter: ', tableState.filter)
    const newTableState: TableState<T> = {
      page: 0,
      pageSize: tableState.pageSize,
      sort: tableState.sort,
      // A saved filter written as a list of filters is read as "$or" alternatives
      filter: normalizeFilter<T>(filter),
      quickSearch: tableState.quickSearch
    }
    //consoleInfo('GenericListPage handleLoadFilter newTableState.filter: ', newTableState.filter)
    try {
      setTableState(newTableState)
      addNotification("Filtre chargé", "success");
    } 
    catch (err: unknown) {
      handleError('Load filter for', err, addNotification)
    }
  };

  const handleSaveFilter = async(filterName: string) => {
    if (user) {
      // Only the fields with a value are saved
      const filter = filledFilter(tableState.filter);
      if (Object.keys(filter).length === 0) {
        addNotification('Aucun filtre à sauvegarder : saisir au moins un filtre de colonne', 'warning');
        return;
      }
      try {
        const response = await apiFetch(
          `${USER_FETCH_URL}/${user.id}/${USER_TABLE_FILTER_CHILD_URL}/null`,
          {
            method: "PUT",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user_id: user.id,
              table_name: tableName,
              filter_name: filterName,
              filter: JSON.stringify(filter),
            }),
          }
        );
        //consoleInfo("handleSaveFilter response : ", response);

        await getResponseData(response, 'user-table-filter api error')
        addNotification('Filtre sauvegardé', 'success')
      }
      catch (err: unknown) {
        addNotification(err instanceof Error ? err.message : String(err), 'error')
      }
    }
  };

  const handleExportXls = async () => {
    try {
      const mergedTableState: TableState<T> = { ...tableState, permanentFilter }
      const response = await fetchAllData(mergedTableState);
      const json = await response.json();
      if (json.error) {
        addNotification(json.error, "error");
        return;
      }
      const allData = json.data;
      if (allData.length === 0) {
        addNotification("Aucune donnée à exporter", "warning");
        return;
      }

      await exportToExcel(tableName, columns, allData)
    } 
    catch (err: unknown) {
      handleError('Export Xlsx', err, addNotification)
    }
  };

  const handleDefaultPrint = async () => {
    try {
      const mergedTableState: TableState<T> = { ...tableState, permanentFilter }
      const response = await fetchAllData(mergedTableState);
      const json = await response.json();
      if (json.error) {
        addNotification(json.error, "error");
        return;
      }
      const allData = json.data;

      //consoleInfo("GenericListPage handleDefaultPrint allData : ", allData);

      if (allData.length === 0) {
        addNotification('Aucune donnée à imprimer !', 'info');
        return;
      }

      if (onPrint) {
        await onPrint(allData);
        return;
      }

      const doc = (
        <ReportLayout title={title} userId={user?.id}>
          <ReportList columns={columns} data={allData} />
        </ReportLayout>
      );

      await downloadPdf(doc, `${title}-List.pdf`);
    } 
    catch (err: unknown) {
      handleError('Default print for', err, addNotification)
    }
  };

  const { page, pageSize, sort, filter,  quickSearch } = tableState;

  const fetchDataCallback = useCallback(async () => {
    if (!contextReady) return;
    setLocalLoading(true);
    try {
      //await new Promise((resolve) => setTimeout(resolve, 100));
      //consoleInfo('GenericListPage fetchDataCallback tableState.filter: ', tableState.filter)
      //consoleInfo('GenericListPage fetchDataCallback permanentFilter: ', permanentFilter)
      const mergedTableState: TableState<T> = { ...tableState, permanentFilter }
      const response = await fetchData(mergedTableState);
      //consoleInfo('GenericListPage fetchData response: ', response)
      const result = await response.json();
      //consoleInfo('GenericListPage fetchData result: ', result)
      if (result.error) {
        //consoleError("GenericListPage fetchDataCallback api error: ", result.error);
        addNotification(result.error, "error");
        setData([]);
        setTotalRows(0);
      }
      else {
        if (goToLastPage.current) {
          goToLastPage.current = false;
          const lastPage = Math.max(0, Math.ceil(result.total / pageSize) - 1);
          if (lastPage !== page) {
            // Load the last page instead of showing the first one
            setTableState((prev) => ({ ...prev, page: lastPage }));
            return;
          }
        }
        setData(result.data);
        setTotalRows(result.total);
      }
    }
    catch (err: unknown) {
      handleError('GenericListPage fetchDataCallback api error for', err, addNotification)
      setData([]);
      setTotalRows(0);
    }
    finally {
      setLocalLoading(false);
    }
  }, [contextReady, page, pageSize, sort, filter, quickSearch]);

  //const pathname = usePathname();

  const handleResfresh = async () => {
    await fetchDataCallback()
  };

  const handleShow = (item: T) => {
    const value = idToUrl(getId(item))
    const showUrl = childUrl ?  `${childUrl}/${value}` : `${value}`
    router.push(`${pathname}/${showUrl}`)
  };

  const handleAdd = () => {
    const value = 'null'
    const addUrl = childUrl ?  `${childUrl}/${value}` : `${value}`
    router.push(`${pathname}/${addUrl}`)
  };

  const handleEdit = (item: T) => {
    const value = `${idToUrl(getId(item))}?edit=true`
    const editUrl = childUrl ?  `${childUrl}/${value}` : `${value}`
    router.push(`${pathname}/${editUrl}`)
  };

  const hasShowRole = hasRole(`${tableName}.SHOW`);
  const hasEditRole = !readOnly && hasRole(`${tableName}.UPDATE`);

  // Phone: the same two actions, in the card's ⋮ menu
  const rowMenuItems = (item: T): RowMenuItem[] => [
    ...(hasShowRole ? [{ label: 'Afficher', icon: <VisibilityIcon fontSize="small" />, onClick: () => handleShow(item) }] : []),
    ...(hasEditRole ? [{ label: 'Modifier', icon: <EditIcon fontSize="small" color="primary"/>, onClick: () => handleEdit(item) }] : []),
  ];

  const renderActions = (item: T) => {
    if (isModalList) {
      return null
    }
    else {
      return (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {hasShowRole && (
            <IconButton onClick={() => handleShow(item) } aria-label='Afficher'>
              <VisibilityIcon />
            </IconButton>
          )}
          {hasEditRole && (
            <IconButton onClick={() => handleEdit(item) } color="primary" aria-label='Modifier'>
              <EditIcon />
            </IconButton>
          )}
        </Box>
      )
    }
  };

  //consoleInfo('GenericListPage lastViewedPath: ', `${url}/${lastAccessedId}`)

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    loadLastAccessedId(user.id, tableName).then((lvi) => { if (!cancelled) setLastAccessedId(lvi); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    fetchDataCallback();
  }, [fetchDataCallback]);

  const ListToolbar = isMobile ? MobileToolBarList : ToolbarList;
  const pagination = usePaginationMenu(tableState, setTableState, totalRows);

  // Keyboard: the toolbar's buttons (same conditions as the buttons shown); none for
  // pick-lists, nor for the lists in a record page's tabs (ShortcutsScope)
  const shortcutKeys = useShortcuts({
    "ctrl+r": handleResfresh,
    "ctrl+e": hasRole(`${tableName}.EXPORT`) ? handleExportXls : undefined,
    "ctrl+p": hasRole(`${tableName}.PRINT`) ? handleDefaultPrint : undefined,
    "ctrl+i": !readOnly && hasRole(`${tableName}.ADD`) ? handleAdd : undefined,
  }, !isModalList && !!session && !!user && authorized);

  if (status === "loading" || authLoading) return <LoadingCircle />;
  if (!session || !user) return null;
  if (!authorized) return null;

  return (
    <ShortcutsProvider keys={shortcutKeys}>
    <Box>
      <ListToolbar
        quickSearch={tableState.quickSearch}
        onQuickSearchChange={(value) =>
          setTableState((prev) => ({
            ...prev,
            quickSearch: value,
            page: 0,
          }))
        }
        onRefresh={handleResfresh}
        onSaveView={handleSaveContext}
        onExport={handleExportXls}
        onPrint={handleDefaultPrint}
        onNew={readOnly ? undefined : handleAdd}
        lastAccessedId={lastAccessedId}
        lastViewedPath={idToUrl(lastAccessedId)}
        isModalList={isModalList}
        tableName={tableName}
        filter={tableState.filter}
        optionsMenu={isMobile ? [...pagination.menuItems, ...(optionsMenu ?? [])] : optionsMenu}
        onSaveContext={handleSaveContext}
        onReadContext={handleReadContext}
        onDeleteContext={handleDeleteContext}
        onSaveFilter={handleSaveFilter}
        onLoadFilter={handleLoadFilter}
      />
      {isMobile ? (
        <ReactCardList<T>
          // The card's columns; without mobileColumns, the first 3
          columns={mobileColumns ?? columns.slice(0, 3)}
          rows={data}
          total={totalRows}
          tableState={tableState}
          loading={localLoading || (loading ?? false)}
          onTableStateChange={setTableState}
          permanentFilter={permanentFilter}
          rowMenuItems={isModalList ? undefined : rowMenuItems}
          onRowClick={onRowClick ?? (isModalList ? undefined : handleShow)}
        />
      ) : (
        <ReactTable<T>
          columns={columns}
          rows={data}
          total={totalRows}
          tableState={tableState}
          loading={localLoading || (loading ?? false)}
          onTableStateChange={setTableState}
          permanentFilter={permanentFilter}
          renderRowActions={isModalList ? undefined : renderActions}
          onRowClick={onRowClick}
        />
      )}
      {isMobile && pagination.dialog}
    </Box>
    </ShortcutsProvider>
  );
}