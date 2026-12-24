import { NextResponse } from "next/server";
import { HttpStatus } from "@/types/http";
import { TableState } from "@/lib/types";
import { logError } from "@/lib/serverFileLog";
import { getErrorMessage } from "@/lib/errorMessage";
import { getValidSession, isSameUser } from "@/lib/auth-lib";
import {
  clear_User_Table_Context, read_User_Table_Param,
  save_User_Table_Context, save_User_Table_Last_Accessed_Id,
} from "@/app/db-data/user-table-param";

const pathname = '/user/[id]/table-param/[tableName]';
type RouteParams = { params: Promise<{ id: string; tableName: string }> };

/** The session user, if the address names that same user; otherwise the error answer. */
async function checkUser(routeParams: RouteParams['params'], method: string)
  : Promise<{ userId: string; tableName: string } | { error: NextResponse }> {
  const session = await getValidSession();
  if (!session) {
    const err = new Error('Session not found or expired !');
    logError(`${pathname} ${method} route`, err);
    return { error: NextResponse.json({ error: err.message }, { status: HttpStatus.UNAUTHORIZED }) };
  }
  const { id, tableName } = await routeParams;
  if (!isSameUser(id, session.user.id)) {
    const err = new Error(`Forbidden: user ${session.user.id} cannot access user ${id}`);
    logError(`${pathname} ${method} route`, err);
    return { error: NextResponse.json({ error: err.message }, { status: HttpStatus.FORBIDDEN }) };
  }
  return { userId: session.user.id, tableName: decodeURIComponent(tableName) };
}

type Row = Awaited<ReturnType<typeof read_User_Table_Param>>;

function rowToState(row: Row): TableState<any> | null {
  if (!row || (row.sort == null && row.filter == null && row.page_size == null && row.page_number == null)) {
    return null;
  }
  const saved = row.filter ? JSON.parse(row.filter) : {};
  return {
    page: row.page_number ?? 0,
    pageSize: row.page_size ?? 8,
    sort: row.sort ? JSON.parse(row.sort) : null,
    filter: saved.filter ?? {},
    quickSearch: saved.quickSearch ?? '',
  };
}

/** { state, lastAccessedId } of this user's table; nulls when nothing is saved. */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const user = await checkUser(params, 'GET');
    if ('error' in user) return user.error;
    const row = await read_User_Table_Param(user.userId, user.tableName);
    return NextResponse.json({ state: rowToState(row), lastAccessedId: row?. last_accessed_id ?? null });
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json({ error: getErrorMessage(err) }, { status: HttpStatus.INTERNAL_SERVER_ERROR });
  }
}

/** Body { state }: saves the context. Body { lastAccessedId }: saves the last record viewed. */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const user = await checkUser(params, 'PUT');
    if ('error' in user) return user.error;
    const body = await request.json();
    if (body.lastAccessedId != null) {
      await save_User_Table_Last_Accessed_Id(user.userId, user.tableName, String(body.lastAccessedId));
      return NextResponse.json({ success: true });
    }
    const state = body.state as TableState<any> | undefined;
    if (!state) {
      return NextResponse.json({ error: 'state or lastAccessedId expected' }, { status: HttpStatus.BAD_REQUEST });
    }
    await save_User_Table_Context(user.userId, user.tableName, {
      sort: state.sort ? JSON.stringify(state.sort) : null,
      filter: JSON.stringify({ filter: state.filter ?? {}, quickSearch: state.quickSearch ?? '' }),
      page_size: state.pageSize ?? null,
      page_number: state.page ?? null,
    });
    return NextResponse.json({ success: true });
  }
  catch (err: unknown) {
    logError(`${pathname} PUT route`, err);
    return NextResponse.json({ error: getErrorMessage(err) }, { status: HttpStatus.INTERNAL_SERVER_ERROR });
  }
}

/** Deletes the context (keeps the last viewed id). { deleted: false } if there was none. */
export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const user = await checkUser(params, 'DELETE');
    if ('error' in user) return user.error;
    const deleted = await clear_User_Table_Context(user.userId, user.tableName);
    return NextResponse.json({ deleted });
  }
  catch (err: unknown) {
    logError(`${pathname} DELETE route`, err);
    return NextResponse.json({ error: getErrorMessage(err) }, { status: HttpStatus.INTERNAL_SERVER_ERROR });
  }
}