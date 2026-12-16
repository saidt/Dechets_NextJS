"use client";

import { ReactElement, useEffect, useMemo, useState } from "react";
import { Box, MenuItem } from "@mui/material";
import { fetch_All_Parametre_Ligne_List } from "@/fetch/parametre-ligne";
import { Parametre_Ligne_Type } from "@/types/parametre-ligne";
import { getResponseData } from "@/lib/html";
import { MAX_ALL_DATA_SIZE } from "@/lib/consts";
import { handleError } from "@/lib/error";
import { useAppContext } from "@/app/context/AppContext";

const GRID = { display: 'grid', gridTemplateColumns: '120px 1fr', width: '100%' } as const;
const CELL = { px: 1, py: 0.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;
const SEPARATOR = { borderRight: 1, borderColor: 'divider' } as const;
const ROW = { p: 0, borderBottom: 1, borderColor: 'divider' } as const;

function row(key: string, code: string, designation: ReactElement | string, italic = false) {
  return (
    <MenuItem key={key} value={code} sx={ROW}>
      <Box sx={GRID}>
        <Box sx={{ ...CELL, ...SEPARATOR }}>{code === '' ? <em>Aucune</em> : code}</Box>
        <Box sx={{ ...CELL, ...(italic && { fontStyle: 'italic' }) }} title={typeof designation === 'string' ? designation : undefined}>
          {designation}
        </Box>
      </Box>
    </MenuItem>
  );
}

/**
 * MenuItems (code | designation) of a PARAMETRE_LIGNE rubrique, to put inside <MuiSelect>.
 * Returns an array, not a component: Select reads the value of its direct children.
 * Codes are trimEnd()-ed (char/varchar values come back padded); pass the current value
 * trimmed too. A current value missing from the rubrique is kept as "(hors liste)".
 * required: no "Aucune" row, so the field cannot be emptied from the list.
 */
export function useParametreLigneItems(
  rubrique: string,
  currentValue?: string | null,
  required = true,
): ReactElement[] {
  const { addNotification } = useAppContext();
  const [lignes, setLignes] = useState<Parametre_Ligne_Type[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch_All_Parametre_Ligne_List(
          { page: 0, pageSize: MAX_ALL_DATA_SIZE, sort: { field: 'code', direction: 'asc' }, filter: {}, quickSearch: '' },
          rubrique
        );
        const json = await getResponseData<{ data: Parametre_Ligne_Type[] }>(response, `Paramètre ${rubrique}`);
        if (!cancelled) setLignes(json.data);
      }
      catch (err) {
        if (!cancelled) handleError(`Paramètre ${rubrique}`, err, addNotification);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [rubrique]); // eslint-disable-line react-hooks/exhaustive-deps

  return useMemo(() => {
    const current = currentValue?.trimEnd() ?? '';
    const items = [
      ...(required ? [] : [row('__empty', '', '')]),
      ...lignes.map((l) => row(String(l.id), l.code.trimEnd(), l.designation ?? '')),
    ];
    if (current !== '' && !lignes.some((l) => l.code.trimEnd() === current)) {
      items.push(row('__legacy', current, '(hors liste)', true));
    }
    return items;
  }, [lignes, currentValue, required]);
}