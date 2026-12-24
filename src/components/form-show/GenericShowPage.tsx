"use client";

import React, { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/apiFetch";
import { usePathname, useRouter } from "next/navigation";
import { idToUrl } from "@/lib/urlId";
import { useAppContext } from "@/app/context/AppContext";
import { loadSessionTableState, saveLastAccessedId } from "@/services/userSettingsService";
import ToolBarEdit from "./ToolBarEdit";
import ConfirmationDialog from "../ui/dialog/ConfirmationDialog";
import { Column, Mode, NavDirection } from "@/lib/types";
import TitleCard from "../shared/TitleCard";
import { LoadingBar } from "../ui/LoadingBar";
import { emptyStringsToNull, getObjectDifferences, removeEmptyValues, trimStrings } from "@/lib/lib";
import useAuth from "@/app/context/UseAuth";
import { ReportDetail, ReportLayout } from "../pdf/ReportComponent";
import { downloadPdf } from "@/components/pdf/pdfService";
import { clientError, handleError } from "@/lib/error";
import { getResponseData } from "@/lib/html";
import { useSession } from "next-auth/react";
import LoadingCircle from "../ui/LoadingCircle";
import { serializeDates } from "@/lib/date-utils";
import { useMediaQuery, useTheme } from "@mui/material";
import MobileToolBarEdit from "./MobileToolBarEdit";
import { ShortcutsProvider, ShortcutsScope, useShortcuts } from "@/lib/useShortcuts";

interface GenericShowPageProps<T extends Record<string, any>> {
  tableName: string;
  columns: Column<T>[];
  apiUrl: string;
  entityId: string | number;
  isEditMode: boolean;
  loading?: boolean;
  childUrl?: string;
  optionsMenu?: React.ReactNode[];
  setEditedEntity: (entity: T)=> void;
  setRemoteMode: (value: Mode) => void,
  fetchData?: (id: string | number) => Promise<T>;
  createData?: (data: T) => Promise<T>;
  updateData?: (originalData: T, editedData: T) => Promise<T>;
  deleteData?: (id: string | number) => Promise<T>;
  getDisplayName: (entity: T) => string;
  getId: (entity: T) => string | number;
  getEditedEntity: () => T;
  getNewEntity: () => T;
  getDuplicateEntity: () => T;
  getModifiedWithId: (entity: T, modifiedEntity: Partial<T>) => Partial<T>;
  validate: (entity: T) => boolean;
  children: React.ReactNode;
  onPrint?: (entity: T) => Promise<void>;
  // Display only: no New / Duplicate / Update / Delete, and never starts in Edit or Create mode
  readOnly?: boolean;
}

/** A record as compared for unsaved changes: empty = null = undefined, text trimmed,
 *  numbers and texts alike ("12" = 12), dates as ISO strings, keys in order. */
function comparable(value: unknown): unknown {
  if (value == null) return '';
  if (typeof value === 'object' && typeof (value as { toISOString?: unknown }).toISOString === 'function') {
    return (value as { toISOString: () => string }).toISOString();
  }
  if (Array.isArray(value)) return value.map(comparable);
  if (typeof value === 'object') {
    return Object.fromEntries(Object.keys(value as object).sort()
      .map((k) => [k, comparable((value as Record<string, unknown>)[k])])
      .filter(([, v]) => v !== ''));
  }
  return String(value).trim();
}
const snapshot = (entity: unknown) => JSON.stringify(comparable(entity));

const UNSAVED_CHANGES_MESSAGE = "Des modifications ne sont pas enregistrées. Les abandonner ?";

export function GenericShowPage<T extends Record<string, any>>({
  tableName,
  columns,
  apiUrl,
  entityId,
  isEditMode,
  loading,
  childUrl,
  //masterId,
  optionsMenu,
  setEditedEntity,
  setRemoteMode,
  fetchData,
  createData,
  updateData,
  deleteData,
  getDisplayName,
  getId,
  getEditedEntity,
  getNewEntity,
  getDuplicateEntity,
  getModifiedWithId,
  validate,
  children,
  onPrint,
  readOnly = false,
}: GenericShowPageProps<T>) {

  var startMode : Mode;
  if (readOnly) {
    startMode = "Browse"
  }
  else if (entityId === 'null') {
    startMode = "Create"
  }
  else if (isEditMode) {
    startMode = "Edit"
  }
  else {
    startMode = "Browse"
  }

  const [mode, setMode] = useState<Mode>(startMode); 
  const [entity, setEntity] = useState<T>(getNewEntity());

  // Unsaved changes: the edited record as this page last set it (load, new, duplicate,
  // cancel, save) is the reference; the form's current values differ from it once typed in
  const [savedSnapshot, setSavedSnapshot] = useState<string>('');
  const resetEditedEntity = (value: T) => {
    setEditedEntity(value);
    setSavedSnapshot(snapshot(value));
  };
  const [localLoading, setLocalLoading] = useState(mode!=="Create");
  const [isSaving, setIsSaving] = useState(false);

  // Leaving the page with unsaved changes asks first: closing or reloading the tab (the
  // browser's own question), and the app's links (menu, breadcrumb, page search...).
  // Not caught: the browser's Back button.
  const isDirty = mode !== "Browse" && !isSaving && snapshot(getEditedEntity()) !== savedSnapshot;
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";   // older browsers need it set to show their question
    };
    // Capture phase on document: runs before the link's own (Next.js) click handler
    const onLinkClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank") return;
      const href = link.getAttribute("href") ?? "";
      if (href === "" || href.startsWith("#")) return;
      if (!window.confirm(UNSAVED_CHANGES_MESSAGE)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onLinkClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onLinkClick, true);
    };
  }, [isDirty]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const { data: session, status } = useSession()
  const { addNotification, getCurrentUrl } = useAppContext();
  const { hasRole, authLoading } = useAuth();
  const router =  useRouter()

  const curUrl = getCurrentUrl()
  const pathname = usePathname();

  const user = session?.user
  const role = useMemo(() => `${tableName}.SHOW`, [tableName]);
  const authorized = useMemo(() => hasRole(role), [hasRole, role]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"), { noSsr: true });

  useEffect(() => {
    if (status !== "loading" && !session) {
      clientError("GenericShowPage: session introuvable", null, curUrl, router);
    }
  }, [status, session, curUrl, router]);

  useEffect(() => {
    if (status !== "loading" && !authLoading && (!user || !user.id)) {
      clientError("GenericShowPage: no user data!", null, curUrl, router);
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
  }, [status, authLoading, authorized, tableName, curUrl, router]);

  useEffect(() => {
    if (!entity || !getEditedEntity()) {
      handleError('No entity', '', addNotification)
    }
  }, [entity, getEditedEntity, addNotification]);

  const canUpdate = tableName+'.UPDATE'
  const canAdd = tableName+'.ADD'
  const canDelete = tableName+'.DELETE'
  const canPrint = tableName+'.PRINT'

  const internalFetchData = async(id: string | number) : Promise<T> => {
    //consoleInfo('GenericShowPage internalFetchData `${apiUrl}/${id}` : ', `${apiUrl}/${id}`);
    const response  = await apiFetch(`${apiUrl}/${idToUrl(id)}`)
    /*, {
      method: "GET",
      headers: {'Content-Type': 'application/json' },
      credentials: 'include',
    });*/

    //consoleInfo('GenericShowPage internalFetchData response : ', response);

    const data : T = await getResponseData(response, 'GenericShowPage internalFetchData')
    //consoleInfo('GenericShowPage internalFetchData data : ', data);
    return data
  }

  const internalCreateData = async(entity: T) : Promise<T> => {
    const id = getId(entity)
    //consoleInfo('GenericShowPage internalCreateData entity : ', entity);
    const response  = await apiFetch(`${apiUrl}/${idToUrl(id)}`, {
      method: "POST",
      //headers: {'Content-Type': 'application/json' },
      //credentials: 'include',
      body: JSON.stringify({
        data: entity,
      }),
    });

    const data : T = await getResponseData(response, 'GenericShowPage internalCreateData')
    //consoleInfo('ItemShow internalCreateData data : ', data);
    return data
  }

  const internalUpdateData = async(originalEntity : T, entity : T) : Promise<T> => {
    const modified=getObjectDifferences(originalEntity, entity);
    //consoleInfo('GenericShowPage internalUpdateData modified: ', modified);
    //const modifiedWithId={id: entity.id, ...modified};
    const modifiedWithId=getModifiedWithId(entity, modified);
    //consoleInfo('GenericShowPage internalUpdateData modifiedWithId: ', modifiedWithId);

    const id = getId(originalEntity)

    const response  = await apiFetch(`${apiUrl}/${idToUrl(id)}`, {
      method: "PUT",
      //headers: {'Content-Type': 'application/json' },
      //credentials: 'include',
      body: JSON.stringify({
        data: modifiedWithId,
      }),
    });

    const data : T = await getResponseData(response, 'GenericShowPage internalUpdateData')
    //consoleInfo('GenericShowPage internalUpdateData data : ', data);
    return data
  }

  const internalDeleteData = async(id: string | number) : Promise<T> => {
    const response  = await apiFetch(`${apiUrl}/${idToUrl(id)}`, {
      method: "DELETE",
      //headers: {'Content-Type': 'application/json' },
      //credentials: 'include',
      body: JSON.stringify({
        id,
      }),
    });

    const data : T = await getResponseData(response, 'GenericShowPage internalDeleteData')
    //consoleInfo('GenericShowPage internalDeleteData data : ', data);
    return data
  }

  const loadData = async () => {
    try {
      setLocalLoading(true);
      const data = fetchData ? await fetchData(entityId) : await internalFetchData(entityId);
      if (data) {
        const trimmedData = trimStrings(data)
        setEntity(trimmedData);
        resetEditedEntity(trimmedData);
        //consoleInfo('loadData trimmedData: ', trimmedData)
        if (user) {
          saveLastAccessedId(user.id, tableName, getId(trimmedData));
        }
      }
      else {
        handleError('Not found', '', addNotification)
      }
    }
    catch (err: unknown) {
      handleError('Failed to load', err, addNotification)
    }
    finally {
      setLocalLoading(false);
    }
  };

  const handleUpdateClick = () => {
    setMode("Edit");
    setRemoteMode("Edit");
  }

  const handleCancelClick = () => {
    if (isDirty && !window.confirm(UNSAVED_CHANGES_MESSAGE)) return;
    //consoleInfo('handleCancelClick mode==="Create": ', mode==="Create")
    //consoleInfo('handleCancelClick entity: ', entity)
    if (mode==="Create") {
      if (getId(entity)===0 || getId(entity)==='') {
        router.back();
      }
    }
    resetEditedEntity(entity); 
    setMode("Browse");
    setRemoteMode("Browse");
  };

  const handleRefreshClick = async() => {
    await loadData()
    await loadNeighbours()
  }

  // The list this record was opened from, and its state saved for this browser tab:
  // /sortie-dechet/123 → /sortie-dechet ; /sortie-dechet/5/ligne/77 → /sortie-dechet/5
  const listPath = childUrl
    ? pathname.slice(0, pathname.lastIndexOf(`/${childUrl}/`))
    : pathname.slice(0, pathname.lastIndexOf('/'));
  const canNavigate = !!user && mode === "Browse" && entityId !== 'null'
    && loadSessionTableState<T>(user.id, tableName, listPath) !== null;

  // Records just before and after this one in the list (null: none); undefined while unknown.
  // First / Previous are disabled without a previous record, Next / Last without a next one.
  const [neighbours, setNeighbours] = useState<{ prev: unknown, next: unknown } | undefined>(undefined);

  // The request parameters: nav plus the list's saved state (sort, filters, fixed filter,
  // quick search), read at call time; null when the list has no saved state
  const navUrlParams = (nav: NavDirection | 'neighbours'): URLSearchParams | null => {
    if (!user) return null;
    const state = loadSessionTableState<T>(user.id, tableName, listPath);
    if (!state) return null;
    const urlParams = new URLSearchParams({
      nav,
      sort: JSON.stringify(state.sort),
      filter: JSON.stringify(removeEmptyValues(state.filter ?? {})),
      quickSearch: state.quickSearch ?? '',
    });
    const permanentFilter = removeEmptyValues(state.permanentFilter ?? {});
    if (Object.keys(permanentFilter).length > 0) {
      urlParams.set('permanentFilter', JSON.stringify(permanentFilter));
    }
    return urlParams;
  }

  const loadNeighbours = async () => {
    const urlParams = canNavigate ? navUrlParams('neighbours') : null;
    if (!urlParams) return;
    try {
      const response = await apiFetch(`${apiUrl}/${idToUrl(entityId)}?${urlParams.toString()}`);
      setNeighbours(await getResponseData<{ prev: unknown, next: unknown }>(response, 'GenericShowPage neighbours'));
    }
    catch (err: unknown) {
      // Buttons left enabled: a click asks the server again and says when there is no record
      setNeighbours({ prev: true, next: true });
      handleError('Navigation failed', err, addNotification)
    }
  }

  // Once the record is shown in Browse mode (again after a save), and for each record
  useEffect(() => {
    loadNeighbours();
  }, [canNavigate, entityId]);

  // Asks the server for the next record's id (from this record's id and the list's state:
  // sort, filters, fixed filter, quick search), then shows it
  const handleNavigate = async (dir: NavDirection) => {
    const urlParams = navUrlParams(dir);
    if (!urlParams) return;
    try {
      setLocalLoading(true);
      const response = await apiFetch(`${apiUrl}/${idToUrl(entityId)}?${urlParams.toString()}`);
      const { id } = await getResponseData<{ id: string | number | null }>(response, 'GenericShowPage navigation');
      if (id === null || id === undefined) {
        addNotification(dir === 'next' || dir === 'last' ? "Dernier enregistrement" : "Premier enregistrement", "info");
        return;
      }
      if (String(id).trimEnd() === String(entityId).trimEnd()) return;
      // replace: Back returns to the list, not through every record visited
      const urlId = idToUrl(id); // codes may hold '/', ' ', '#'... and trailing spaces
      router.replace(childUrl ? `${listPath}/${childUrl}/${urlId}` : `${listPath}/${urlId}`);
    }
    catch (err: unknown) {
      handleError('Navigation failed', err, addNotification)
    }
    finally {
      setLocalLoading(false);
    }
  }

  const handleNewClick = () => {
    const entity = getNewEntity()
    resetEditedEntity(entity);
    setMode("Create")
    setRemoteMode("Create");
  }

  const handleDuplicateClick = () => {
    const dupEntity : T = getDuplicateEntity();
    resetEditedEntity(dupEntity)
    setMode("Create");
    setRemoteMode("Create");
  }

  const handleSaveClick = async () => {
    if (! getEditedEntity()) return;

    const validationResult = validate(getEditedEntity());
    //consoleInfo('GenericShowPage handleSaveClick validationResult: ', validationResult)
    if (validationResult !== true) {
      handleError('Validation error', '', addNotification)
      return;
    }

    setIsSaving(true);
    const convertedEntity=emptyStringsToNull(serializeDates(getEditedEntity()))
    try {
      if (mode==="Create") {
        const newEntity = createData ? await createData(convertedEntity) : await internalCreateData(convertedEntity);
        addNotification("Entity created", "success");

        const newId = getId(newEntity)        
        const newPath = pathname.replace('/null', `/${idToUrl(newId)}`);
        router.replace(newPath);
      } 
      else if (entityId) {
        const updatedEntity = updateData ? await updateData(entity, convertedEntity) : await internalUpdateData(entity, convertedEntity);
        setEntity(updatedEntity);
        resetEditedEntity(updatedEntity);
        setMode("Browse");
        setRemoteMode("Browse");
        addNotification("Entity updated", "success");
      }
    }
    catch (err: unknown) {
      handleError('Save failed', err, addNotification)
    } 
    finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClick = () => setDeleteConfirmOpen(true);

  const handleConfirmDelete = async () => {
    if (!entityId || !entity) return;
    try {
      deleteData ? await deleteData(entityId) : await internalDeleteData(entityId);
      addNotification("Entity deleted", "success");
      router.back();
    } 
    catch (err: unknown) {
      handleError('Entity delete failed', err, addNotification)
    }
    finally {
      setDeleteConfirmOpen(false);
    }
  };

  const handleDefaultPrint = async () => {
    if (!entity) {
      return
    };
    try {
      if (onPrint) {
          await onPrint(entity);
          return;
      }

      const title = getDisplayName(entity);
      const doc = (
          <ReportLayout title={title} userId={user?.id}>
            <ReportDetail columns={columns} data={entity} />
          </ReportLayout>
      );

      await downloadPdf(doc, `${title}-detail.pdf`);
    }
    catch (err: unknown) {
      handleError('Failed to print', err, addNotification)
    }
  };

  useEffect(() => {
    setRemoteMode(startMode)
  }, []);

  useEffect(() => {
    if (mode==="Create") {
      if (!canAdd) {
        handleError("You don't have permission to create a new record.", '', addNotification)
      }
      else {
        const newEntity = getNewEntity();
        setEntity(newEntity);
        resetEditedEntity(newEntity);
      }
    }
    else {
      loadData();
    }
  }, []);

  const EditToolbar = isMobile ? MobileToolBarEdit : ToolBarEdit;

  // Keyboard: the toolbar's buttons (same conditions as the buttons shown)
  const hasPrevious = neighbours !== undefined && neighbours.prev !== null;
  const hasNext = neighbours !== undefined && neighbours.next !== null;
  const shortcutKeys = useShortcuts(mode !== "Browse"
    ? {
      enter: isSaving ? undefined : handleSaveClick,
      escape: isSaving ? undefined : handleCancelClick,
    }
    : {
      "ctrl+left": canNavigate && hasPrevious ? () => handleNavigate('first') : undefined,
      left: canNavigate && hasPrevious ? () => handleNavigate('prev') : undefined,
      right: canNavigate && hasNext ? () => handleNavigate('next') : undefined,
      "ctrl+right": canNavigate && hasNext ? () => handleNavigate('last') : undefined,
      "ctrl+r": handleRefreshClick,
      "ctrl+i": !readOnly && hasRole(canAdd) ? handleNewClick : undefined,
      "ctrl+e": !readOnly && hasRole(canUpdate) ? handleUpdateClick : undefined,
      "ctrl+delete": !readOnly && hasRole(canDelete) ? handleDeleteClick : undefined,
      "ctrl+p": hasRole(canPrint) ? handleDefaultPrint : undefined,
    },
    !!session && !!user && authorized);

  if (status === "loading" || authLoading) return <LoadingCircle />;
  if (!session || !user) return null;
  if (!authorized) return null;

  return (
    <ShortcutsProvider keys={shortcutKeys}>
    <>
      <TitleCard title={getDisplayName(entity)}>
        <LoadingBar loading={localLoading || (loading ?? false)} />
        <EditToolbar
          isEditing={mode!=="Browse"}
          isSaving={isSaving}
          tableName={tableName}
          onRefresh={handleRefreshClick}
          onNew={!readOnly && canAdd ? handleNewClick : undefined}
          onDuplicate={!readOnly && canAdd ? handleDuplicateClick : undefined}
          onUpdate={!readOnly && mode==="Browse" && canUpdate ? handleUpdateClick : undefined}
          onDelete={!readOnly && mode==="Browse" && canDelete ? handleDeleteClick : undefined}
          onSave={mode!=="Browse" ? handleSaveClick : undefined}
          onCancel={handleCancelClick}
          onPrint={mode==="Browse" && canPrint ? handleDefaultPrint : undefined}
          onNavigate={canNavigate ? handleNavigate : undefined}
          hasPrevious={hasPrevious}
          hasNext={hasNext}
          optionsMenu={optionsMenu}
        />
        {/* The lists in the record's tabs: no shortcuts of their own, the keys go to the record */}
        <ShortcutsScope disabled>{children}</ShortcutsScope>
      </TitleCard>

      <ConfirmationDialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirmer la suppression"
        description="Confirmer la suppression description"
      />
    </>
    </ShortcutsProvider>
  );
}