import { USER_FETCH_URL, User_Type } from "@/types/user";
import { getAllCookies, getResponseJson } from "./html";
import { clientLocalLog } from "@/components/logger/clientLocalLog";
import { USER_ROLE_CHILD_URL, User_Role_Type } from "@/types/user-role";
import { TableState } from "./types";
import { fetchAllData } from "./fetchData";
import { fetch_User } from "@/fetch/user";
import { idToUrl } from "@/lib/urlId";
//import { consoleInfo } from "./clientFileLog";

export const getUser = async(id: string) : Promise<User_Type> => {
  try {
    const response = await fetch_User(id);
    //consoleInfo("getUser response : ", response);
    const data = await getResponseJson<User_Type & { error?: string }>(response)
    if (!response.ok) {
      throw new Error(data.error ? data.error : `getUSer: ${response.status} / ${response.statusText}`)
    }
    //consoleInfo("getUser data: ", data);
    return data
  }
  catch (err: unknown) {
    const allCookies = getAllCookies();
    clientLocalLog("error", `getUSer user: ${String(err)}`, allCookies, {});
    // The caller (AuthContext.refreshAuth) shows the message
    throw err instanceof Error ? err : new Error(String(err))
  }
}

export const getUserRoles = async(id: string) : Promise< string[]> => {  
  try {
    const tableState : TableState<User_Role_Type> = {
      page: 0,
      pageSize: 0,
      sort: {field: 'role_id', direction: 'asc'},
      filter: {},
      quickSearch: ""
    }
    
    const response = await fetchAllData<User_Role_Type>(`${USER_FETCH_URL}/${idToUrl(id)}/${USER_ROLE_CHILD_URL}`, tableState);
    const result = await response.json();
    //consoleInfo("user getUserRoles result: ", result);

    if (!response.ok || result.error) {
      throw new Error(result.error ? String(result.error) : `Fetch User Roles: ${response.status} / ${response.statusText}`)
    }

    const roles = result.data.map((role: User_Role_Type) => role.role_id.trim().toUpperCase());
    return roles
  }
  catch (err: unknown) {
    const allCookies = getAllCookies();
    clientLocalLog("error", `Fetch user roles: ${String(err)}`, allCookies, {});
    throw err instanceof Error ? err : new Error(String(err))
  }
}