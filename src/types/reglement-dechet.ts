import { Column, Sort } from '@/lib/types';
import { z } from 'zod';
import { pickColumns } from "@/lib/columns";

export const REGLEMENT_DECHET_TABLE_NAME : string = 'dbo.REGLEMENT_DECHET'
export const REGLEMENT_DECHET_FETCH_URL : string = "/api/protected/reglement-dechet"
export const REGLEMENT_DECHET_URL : string = "/protected/reglement-dechet"
export const REGLEMENT_DECHET_MODEL_NAME : string = 'Reglement_Dechet'
export const REGLEMENT_DECHET_LIST_TITLE : string = 'Réglements déchets'
export const REGLEMENT_DECHET_SHOW_TITLE : string = 'Réglement déchets'
export const REGLEMENT_DECHET_DEFAULT_SORT : Sort<Reglement_Dechet_Type> =  { field: 'numero', direction: 'asc' }
// Columns of the quick search: the list route and the show page's navigation search the same ones
export const REGLEMENT_DECHET_QUICK_SEARCH_COLUMNS : (keyof Reglement_Dechet_Type)[] = ['numero', 'client_code', 'date_piece','client_raison_sociale','montant','montant_regle','montant_verse','valide']

export type Reglement_Dechet_Type = {
  numero: number,
  client_code: string,
  date_piece: Date,
  client_raison_sociale: string,
  montant: number,
  montant_regle: number,
  montant_verse: number,
  valide: string,
};

export const Empty_Reglement_Dechet : Reglement_Dechet_Type = {
  numero: 0,
  client_code: '',
  date_piece: new Date(),
  client_raison_sociale: '',
  montant: 0,
  montant_regle: 0,
  montant_verse: 0,
  valide: 'N',
};
 	
export const reglement_Dechet_Schema = z.object({
  numero: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  client_code: z.string().min(1, "Value is required"),
  date_piece: z.coerce.date(),
  client_raison_sociale: z.string().min(1, "Value is required"),
  montant: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  montant_regle: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  montant_verse: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  valide: z.enum(["O", "N"]),
});

export type Reglement_Dechet_FormData = z.infer<typeof reglement_Dechet_Schema>;

export const reglement_Dechet_Columns: Column<Reglement_Dechet_Type>[] = [
  {
    accessor: "numero" as keyof Reglement_Dechet_Type,
    header: "Numéro",
    width: 80,
    meta: { isPrimaryKey: true, align: 'right', printed: true, printWidth: 80 }
  },
  {
    accessor: "client_code" as keyof Reglement_Dechet_Type,
    header: "Client",
    width: 100,
    meta: { printed: true, printWidth: 100 },
  },
  {
    accessor: "date_piece" as keyof Reglement_Dechet_Type,
    header: "Date",
    width: 100,
    meta: { printed: true, printWidth: 100 },
  },
  {
    accessor: "client_raison_sociale" as keyof Reglement_Dechet_Type,
    header: "Raison sociale",
    width: 250,
    meta: { printed: true, printWidth: 250 },
  },
  {
    accessor: "montant" as keyof Reglement_Dechet_Type,
    header: "Montant",
    width: 100,
    meta: { align: 'right', decimals: 2, printed: true, printWidth: 100 },
  },
  {
    accessor: "montant_regle" as keyof Reglement_Dechet_Type,
    header: "MT réglé",
    width: 100,
    meta: { align: 'right', decimals: 2, printed: true, printWidth: 100 },
  },
  {
    accessor: "montant_verse" as keyof Reglement_Dechet_Type,
    header: "MT versé",
    width: 100,
    meta: { align: 'right', decimals: 2, printed: true, printWidth: 100 },
  },
  {
    accessor: "valide" as keyof Reglement_Dechet_Type,
    header: "Validé",
    width: 50,
    meta: { printed: true, printWidth: 50 },
  },
];

// Phone cards: title, subtitle, then detail lines (pickColumns)
export const reglement_Dechet_Mobile_Columns = pickColumns(reglement_Dechet_Columns, ['numero', 'client_raison_sociale', 'date_piece', 'montant', 'montant_regle', 'valide']);
