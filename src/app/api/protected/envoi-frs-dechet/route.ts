import { tableStateToPrismaQuery } from "@/lib/prismaUtils";
import { PrismaQuery, TableState } from "@/lib/types";
import { httpList, httpListParams, HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { NextRequest, NextResponse } from "next/server";
import { envoi_Frs_Dechet_Count, envoi_Frs_Dechet_List } from "@/app/db-data/envoi-frs-dechet";
import { Empty_Envoi_Frs_Dechet, ENVOI_FRS_DECHET_DEFAULT_SORT, Envoi_Frs_Dechet_Type, ENVOI_FRS_DECHET_TABLE_NAME, ENVOI_FRS_DECHET_QUICK_SEARCH_COLUMNS } from "@/types/envoi-frs-dechet";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";
//import { consoleDebug } from "@/lib/clientFileLog";

export async function GET(request: NextRequest) {
  const pathname = '/envoi-frs-dechet';
  try {
    if (! await checkRole(ENVOI_FRS_DECHET_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${ENVOI_FRS_DECHET_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const searchParams = request.nextUrl.searchParams
    //consoleDebug("Item GET searchParams....................:", searchParams);
    const params : TableState<Envoi_Frs_Dechet_Type> = httpListParams<Envoi_Frs_Dechet_Type>(searchParams, ENVOI_FRS_DECHET_DEFAULT_SORT)
    const prismaParams : PrismaQuery = tableStateToPrismaQuery<Envoi_Frs_Dechet_Type>(params, Empty_Envoi_Frs_Dechet, ENVOI_FRS_DECHET_QUICK_SEARCH_COLUMNS, 'id');
    //consoleDebug("Envoi_Frs_Dechet GET prismaParams================:", JSON.stringify(prismaParams));

    return httpList<any>(() => envoi_Frs_Dechet_List(prismaParams), () => envoi_Frs_Dechet_Count(prismaParams.where) )
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}