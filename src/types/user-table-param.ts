export const USER_TABLE_PARAM_TABLE_NAME : string = 'dbo.USER_TABLE_PARAM'
export const USER_TABLE_PARAM_FETCH_URL : string = "/api/protected/user-table-param"

export type User_Table_Param_Type = {
  id: number,
  user_id: string,
  table_name: string,
  last_accessed_id: string | null,
  sort: string | null,
  filter: string | null,
  page_size: number | null,
  page_number: number | null,
};

export type User_Table_Context = {
  sort: string | null;
  filter: string | null;
  page_size: number | null;
  page_number: number | null;
};
