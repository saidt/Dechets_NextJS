import { Column, Sort, Filter } from "@/lib/types";
import { z } from "zod";
import { Sortie_Dechet_Type } from "./sortie-dechet";
import { pickColumns } from "@/lib/columns";

export const REGLEMENT_DECHET_LIGNE_TABLE_NAME: string =
  "dbo.REGLEMENT_DECHET_LIGNE";
export const REGLEMENT_DECHET_LIGNE_CHILD_URL: string = "ligne";
export const REGLEMENT_DECHET_LIGNE_URL: string = "/protected/reglement-dechet";
export const REGLEMENT_DECHET_LIGNE_MODEL_NAME: string =
  "Reglement_Dechet_Ligne";
export const REGLEMENT_DECHET_LIGNE_LIST_TITLE: string =
  "Réglement déchets lignes";
export const REGLEMENT_DECHET_LIGNE_SHOW_TITLE: string =
  "Réglement déchets ligne";
export const REGLEMENT_DECHET_LIGNE_DEFAULT_SORT: Sort<Reglement_Dechet_Ligne_Type> =
  { field: "id", direction: "asc" };
// Columns of the quick search: the list route and the show page's navigation search the same ones
export const REGLEMENT_DECHET_LIGNE_QUICK_SEARCH_COLUMNS : (keyof Reglement_Dechet_Ligne_Type)[] = ['id', 'reglement_dechet_numero','sortie_dechet_numero', 'montant']
// The lignes of one reglement dechet. Built by the routes from the address, never sent by the browser.
export const reglementDechetLigneMasterFilter = (masterId: string | number) : Filter<Reglement_Dechet_Ligne_Type> =>
  ({ reglement_dechet_numero: { value: String(masterId), exactFilter: true } })

export type Reglement_Dechet_Ligne_Type = {
  id: number;
  reglement_dechet_numero: number;
  sortie_dechet_numero: number;
  montant: number;
  sortie_dechet: Sortie_Dechet_Type | null;
};

export const Empty_Reglement_Dechet_Ligne: Reglement_Dechet_Ligne_Type = {
  id: 0,
  reglement_dechet_numero: 0,
  sortie_dechet_numero: 0,
  montant: 0,
  sortie_dechet: null,
};

export const reglement_Dechet_Ligne_Schema = z.object({
  id: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  reglement_dechet_numero: z.coerce
    .number()
    .refine((val) => !isNaN(val), "Value is required"),
  sortie_dechet_numero: z.coerce
    .number()
    .refine((val) => !isNaN(val), "Value is required"),
  montant: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
});

export type Reglement_Dechet_Ligne_FormData = z.infer<
  typeof reglement_Dechet_Ligne_Schema
>;

export const reglement_Dechet_Ligne_Columns: Column<Reglement_Dechet_Ligne_Type>[] = [
  {
    accessor: "sortie_dechet_numero" as keyof Reglement_Dechet_Ligne_Type,
    header: "N° sortie",
    width: 150,
    meta: { isUniqueKey: true, align: 'right', printed: true, printWidth: 80 }
  },
  {
    accessor: "sortie_dechet.client_code" as keyof Reglement_Dechet_Ligne_Type,
    header: "Client",
    width: 100,
    meta: { printed: true, printWidth: 100 },
    accessorFn: (row: Reglement_Dechet_Ligne_Type) =>
      row?.sortie_dechet?.client_code || "",
  },
  {
    accessor: "sortie_dechet.client_raison_sociale" as keyof Reglement_Dechet_Ligne_Type,
    header: "Raison sociale",
    width: 200,
    meta: { printed: true, printWidth: 220 },
    accessorFn: (row: Reglement_Dechet_Ligne_Type) =>
      row?.sortie_dechet?.client_raison_sociale || "",
  },
  {
    accessor: "sortie_dechet.date_piece" as keyof Reglement_Dechet_Ligne_Type,
    header: "Date sortie",
    width: 100,
    meta: { printed: true, printWidth: 100 },
    accessorFn: (row: Reglement_Dechet_Ligne_Type) =>
      row?.sortie_dechet?.date_piece || "",
  },
  {
    accessor: "montant" as keyof Reglement_Dechet_Ligne_Type,
    header: "Montant",
    width: 150,
    meta: { align: 'right', decimals: 2, printed: true, printWidth: 150 }
  },
];

// Phone cards: title, subtitle, then detail lines (pickColumns)
export const reglement_Dechet_Ligne_Mobile_Columns = pickColumns(reglement_Dechet_Ligne_Columns, ['sortie_dechet_numero', 'sortie_dechet.client_raison_sociale' as keyof Reglement_Dechet_Ligne_Type, 'sortie_dechet.date_piece' as keyof Reglement_Dechet_Ligne_Type, 'montant']);
