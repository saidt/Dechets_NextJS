import { tableStateToPrismaQuery } from "@/lib/prismaUtils";
import { PrismaQuery, TableState } from "@/lib/types";
import { httpList, httpListParams, HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { NextRequest, NextResponse } from "next/server";
import { pesee_Count, pesee_List } from "@/app/db-data/pesee";
import { Empty_Pesee, PESEE_DEFAULT_SORT, Pesee_Type, PESEE_TABLE_NAME, PESEE_QUICK_SEARCH_COLUMNS } from "@/types/pesee";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";
//import { consoleDebug } from "@/lib/clientFileLog";

export async function GET(request: NextRequest) {
  const pathname = '/pesee';
  try {
    if (! await checkRole(PESEE_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${PESEE_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const searchParams = request.nextUrl.searchParams
    //consoleDebug("Item GET searchParams....................:", searchParams);
    const params : TableState<Pesee_Type> = httpListParams<Pesee_Type>(searchParams, PESEE_DEFAULT_SORT)
    const prismaParams : PrismaQuery = tableStateToPrismaQuery<Pesee_Type>(params, Empty_Pesee, PESEE_QUICK_SEARCH_COLUMNS, 'numero_1');
    //consoleDebug("Pesee GET prismaParams================:", JSON.stringify(prismaParams));

    return httpList<any>(() => pesee_List(prismaParams), () => pesee_Count(prismaParams.where) )
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}