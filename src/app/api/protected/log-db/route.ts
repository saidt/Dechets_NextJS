import { tableStateToPrismaQuery } from "@/lib/prismaUtils";
import { PrismaQuery, TableState } from "@/lib/types";
import { httpList, httpListParams, HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { NextRequest, NextResponse } from "next/server";
import { log_Count, log_List } from "@/app/db-data/log";
import { Empty_Log, LOG_DEFAULT_SORT, LOG_QUICK_SEARCH_COLUMNS, Log_Type, LOG_TABLE_NAME } from "@/types/log-db";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET(request: NextRequest) {
  const pathname = '/log-db';
  try {
    if (! await checkRole(LOG_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${ LOG_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const searchParams = request.nextUrl.searchParams
    const params : TableState<Log_Type> = httpListParams<Log_Type>(searchParams, LOG_DEFAULT_SORT)
    const prismaParams : PrismaQuery = tableStateToPrismaQuery<Log_Type>(params, Empty_Log, LOG_QUICK_SEARCH_COLUMNS, 'id');

    return httpList<any>(() => log_List(prismaParams), () => log_Count(prismaParams.where) )
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}