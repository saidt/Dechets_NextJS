import { Column, Sort } from '@/lib/types';
import { z } from 'zod';
import { pickColumns } from "@/lib/columns";

export const UNITE_CONVERSION_TABLE_NAME : string = 'dbo.UNITE_CONVERSION'

export const UNITE_CONVERSION_FETCH_URL : string = "/api/protected/unite-conversion"
export const UNITE_CONVERSION_URL : string = "/protected/unite-conversion"

export const UNITE_CONVERSION_MODEL_NAME : string = 'Unite_Conversion'
export const UNITE_CONVERSION_LIST_TITLE : string = "Conversions d'unités"
export const UNITE_CONVERSION_SHOW_TITLE : string = "Conversion d'unités"
export const UNITE_CONVERSION_DEFAULT_SORT : Sort<Unite_Conversion_Type> =  { field: 'id', direction: 'asc' }
// Columns of the quick search: the list route and the show page's navigation search the same ones
export const UNITE_CONVERSION_QUICK_SEARCH_COLUMNS : (keyof Unite_Conversion_Type)[] = ['id', 'unite_source','unite_destination', 'coeff']

export type Unite_Conversion_Type = {
  id: number,
  unite_source: string,
  unite_destination: string,
  coeff: number,
};

export const Empty_Unite_Conversion : Unite_Conversion_Type = {
  id: 0,
  unite_source: '',
  unite_destination: '',
  coeff: 0,
};
 	
export const unite_Conversion_Schema = z.object({
  id: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  unite_source: z.string().min(1, "Value is required"),
  unite_destination: z.string().min(1, "Value is required"),
  coeff: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
});

export type Unite_Conversion_FormData = z.infer<typeof unite_Conversion_Schema>;

export const unite_Conversion_Columns: Column<Unite_Conversion_Type>[] = [
  {
    accessor: "id" as keyof Unite_Conversion_Type,
    header: "id",
    width: 100,
    meta: { isPrimaryKey: true, align: "right", printed: true, printWidth: 100 },
  },
  {
    accessor: "unite_source" as keyof Unite_Conversion_Type,
    header: "Unité source",
    width: 150,
    meta: { isUniqueKey: true, printed: true, printWidth: 150 },
  },
  {
    accessor: "unite_destination" as keyof Unite_Conversion_Type,
    header: "Unité destination",
    width: 200,
    meta: { isUniqueKey: true, printed: true, printWidth: 200 },
  },
  {
    accessor: "coeff" as keyof Unite_Conversion_Type,
    header: "Coéfficient",
    width: 100,
    meta: { align: "right", decimals: 6, printed: true, printWidth: 100 },
  },
];

// Phone cards: title, subtitle, then detail lines (pickColumns)
export const unite_Conversion_Mobile_Columns = pickColumns(unite_Conversion_Columns, ['unite_source', 'unite_destination', 'coeff']);
