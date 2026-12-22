import { Column, Sort } from '@/lib/types';
import { z } from 'zod';
import { pickColumns } from "@/lib/columns";

export const LOG_TABLE_NAME : string = 'dbo.LOG'
export const LOG_FETCH_URL : string = "/api/protected/log-db"
export const LOG_URL : string = "/protected/log-db"
export const LOG_MODEL_NAME : string = 'Log DB'
export const LOG_LIST_TITLE : string = 'Logs DB'
export const LOG_SHOW_TITLE : string = 'Log DB'
export const LOG_DEFAULT_SORT : Sort<Log_Type> =  { field: 'id', direction: 'asc' }
export const LOG_QUICK_SEARCH_COLUMNS : (keyof Log_Type)[] =
  ['id', 'date_oper', 'user_id', 'severite', 'message', 'contexte', ]

export type Log_Type = {
  id: number,
  date_oper: Date,
  user_id: string | null,
  severite: string | null,
  message: string,
  contexte: string | null,
};

export const Empty_Log : Log_Type = {
  id: 0,
  date_oper: new Date(),
  user_id: null,
  severite: null,
  message: '',
  contexte: null,
};
 	
export const log_Schema = z.object({
  id: z.coerce.number().refine((val) => !isNaN(val), "Value is required"),
  date_oper: z.coerce.date(),
  user_id: z.string().nullable(),
  severite: z.string().nullable(),
  message: z.string().min(1, "Value is required"),
  contexte: z.string().nullable(),
});

export type Log_FormData = z.infer<typeof log_Schema>;

export const log_Columns: Column<Log_Type>[] = [
  {
    accessor: "id" as keyof Log_Type,
    header: "Id",
    width: 100, 
    meta: { isPrimaryKey: true, align: 'right', decimals: 0, printed: true, printWidth: 10 },
  },
  {
    accessor: "date_oper" as keyof Log_Type,
    header: "Date Op.",
    width: 120,
    meta: { printed: true, printWidth: 10 }	
  },
  {
    accessor: "user_id" as keyof Log_Type,
    header: "Utilisateur",
    width: 10, 
	  meta: { printed: true, printWidth: 20 }
  },
  {
    accessor: "severite" as keyof Log_Type,
    header: "Sévérité",
    width: 100, 
	  meta: { printed: true, printWidth: 10 }
  },
  {
    accessor: "message" as keyof Log_Type,
    header: "Message",
    width: 200, 
	  meta: { printed: true, printWidth: 200 }
  },
  {
    accessor: "contexte" as keyof Log_Type,
    header: "Contexte",
    width: 200, 
	  meta: { printed: true, printWidth: 200 }
  },
];

// Phone cards: title, subtitle, then detail lines (pickColumns)
export const log_Mobile_Columns = pickColumns(log_Columns, ['date_oper', 'message', 'user_id', 'severite']);
