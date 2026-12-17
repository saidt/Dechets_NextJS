import { NextRequest, NextResponse } from "next/server";
import { HttpStatus, httpNav } from "@/types/http";
import { nav_Log, read_Log } from "@/app/db-data/log";
import { LOG_DEFAULT_SORT, Log_Type, LOG_TABLE_NAME } from "@/types/log-db";
import { logError } from "@/lib/serverFileLog";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const pathname = '/log-db/[id]';
  try {
    if (! await checkRole(LOG_TABLE_NAME+'.SHOW')) {
      const err = new Error(`Forbidden: ${ LOG_TABLE_NAME}.SHOW`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.id;

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} GET route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    // ?nav=first|prev|next|last|neighbours with the list's state: navigation of the show page
    const navResponse = await httpNav<Log_Type>(request, LOG_DEFAULT_SORT,
      (nav, state) => nav_Log(Number(id), nav, state));
    if (navResponse) return navResponse;

    const data = await read_Log(Number(id))
    return NextResponse.json(data);
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}