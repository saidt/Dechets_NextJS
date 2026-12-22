import { Column, Sort } from '@/lib/types';
import { z } from 'zod';
import { pickColumns } from "@/lib/columns";

export const PESEE_TABLE_NAME : string = 'dbo.PESEE'

export const PESEE_FETCH_URL : string = "/api/protected/pesee"
export const PESEE_URL : string = "/protected/pesee"

export const PESEE_MODEL_NAME : string = 'Pesee'
export const PESEE_LIST_TITLE : string = 'Pesées'
export const PESEE_SHOW_TITLE : string = 'Pesée'
export const PESEE_DEFAULT_SORT : Sort<Pesee_Type> =  { field: 'date_1', direction: 'asc' }
// Columns of the quick search: the list route and the show page's navigation search the same ones
export const PESEE_QUICK_SEARCH_COLUMNS : (keyof Pesee_Type)[] = ['numero_1',  'date_1','heure_1','numero_2','date_2','heure_2','client_raison_sociale','frs_raison_sociale','article_designation','immatriculation','poids_brut','tare','poids_net','sens']

export type Pesee_Type = {
  numero_1: string,
  date_1: Date,
  heure_1: string,
  numero_2: string,
  date_2: Date,
  heure_2: string,
  client_raison_sociale: string | null,
  frs_raison_sociale: string | null,
  article_designation: string,
  immatriculation: string,
  poids_brut: number,
  tare: number,
  poids_net: number | null,
  sens: string,
};

export const Empty_Pesee : Pesee_Type = {
  numero_1: '',
  date_1: new Date(),
  heure_1: '',
  numero_2: '',
  date_2: new Date(),
  heure_2: '',
  client_raison_sociale: null,
  frs_raison_sociale: null,
  article_designation: '',
  immatriculation: '',
  poids_brut: 0,
  tare: 0,
  poids_net: null,
  sens: '',
};
 	
export const pesee_Schema = z.object({
  numero_1: z.string().min(1, "Value is required"),
  date_1: z.coerce.date(),
  heure_1: z.string().min(1, "Value is required"),
  numero_2: z.string().min(1, "Value is required"),
  date_2: z.coerce.date(),
  heure_2: z.string().min(1, "Value is required"),
  client_raison_sociale: z.string().nullable(),
  frs_raison_sociale: z.string().nullable(),
  article_designation: z.string().min(1, "Value is required"),
  immatriculation: z.string().min(1, "Value is required"),
  poids_brut: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  tare: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  poids_net: z.coerce.number(),
  sens: z.string().min(1, "Value is required"),
});

export type Pesee_FormData = z.infer<typeof pesee_Schema>;

export const pesee_Columns: Column<Pesee_Type>[] = [
  {
    accessor: "numero_1" as keyof Pesee_Type,
    header: "Numéro 1",
    width: 100,
    meta: { isPrimaryKey: true, printed: true, printWidth: 100 },
  },
  {
    accessor: "date_1" as keyof Pesee_Type,
    header: "Date 1",
    width: 100,
    meta: { printed: true, printWidth: 100 }, 
  },
  {
    accessor: "heure_1" as keyof Pesee_Type,
    header: "Heure 1",
    width: 50,
    meta: { printed: true, printWidth: 50 }, 
  },
  /*{
    accessor: "numero_2" as keyof Pesee_Type,
    header: "Numéro 2",
    width: 10,
    meta: { printed: true, printWidth: 10 }, 
  },
  {
    accessor: "date_2" as keyof Pesee_Type,
    header: "Date 2",
    width: 10,
    meta: { printed: true, printWidth: 10 }, 
  },
  {
    accessor: "heure_2" as keyof Pesee_Type,
    header: "Heure 2",
    width: 5,
    meta: { printed: true, printWidth: 5 }, 
  },*/
  {
    accessor: "client_raison_sociale" as keyof Pesee_Type,
    header: "Client",
    width: 20,
    meta: { printed: true, printWidth: 20 }, 
  },
  /*{
    accessor: "frs_raison_sociale" as keyof Pesee_Type,
    header: "Fournisseur",
    width: 40,
    meta: { printed: true, printWidth: 40 }, 
  },*/
  {
    accessor: "article_designation" as keyof Pesee_Type,
    header: "Article",
    width: 200,
    meta: { printed: true, printWidth: 200 }, 
  },
  {
    accessor: "immatriculation" as keyof Pesee_Type,
    header: "Matricule",
    width: 100,
    meta: { printed: true, printWidth: 100 }, 
  },
  {
    accessor: "poids_brut" as keyof Pesee_Type,
    header: "Poids brut",
    width: 100, 
    meta: { align: 'right', decimals: 0, printed: true, printWidth: 100 }
  },
  /*{
    accessor: "tare" as keyof Pesee_Type,
    header: "Tare",
    width: 10, 
    meta: { align: 'right', decimals: 0, printed: true, printWidth: 10 }
  },*/
  {
    accessor: "poids_net" as keyof Pesee_Type,
    header: "Poids net",
    width: 100 , 
    meta: { align: 'right', decimals: 0, printed: true, printWidth: 100 }
  },
  {
    accessor: "sens" as keyof Pesee_Type,
    header: "Sens",
    width: 50,
    meta: { printed: true, printWidth: 50 }, 
  },
];

// Phone cards: title, subtitle, then detail lines (pickColumns)
export const pesee_Mobile_Columns = pickColumns(pesee_Columns, ['numero_1', 'client_raison_sociale', 'date_1', 'article_designation', 'immatriculation', 'poids_net']);
