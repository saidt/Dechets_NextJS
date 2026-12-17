import { tableStateToPrismaQuery } from "@/lib/prismaUtils";
import { PrismaQuery, TableState } from "@/lib/types";
import { httpList, httpListParams, HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { NextRequest, NextResponse } from "next/server";
import { retour_Dechet_Ligne_Count, retour_Dechet_Ligne_List } from "@/app/db-data/retour-dechet-ligne";
import { Empty_Retour_Dechet_Ligne, RETOUR_DECHET_LIGNE_DEFAULT_SORT, Retour_Dechet_Ligne_Type, RETOUR_DECHET_LIGNE_TABLE_NAME, RETOUR_DECHET_LIGNE_QUICK_SEARCH_COLUMNS, retourDechetLigneMasterFilter } from "@/types/retour-dechet-ligne";
import { addTableStateFilter } from "@/lib/lib";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";
//import { consoleInfo } from "@/lib/log";

export async function  GET(
  request: NextRequest,
  { params: routeParams }: { params: Promise<{ id: string }> }
) {
  const pathname = '/retour-dechet/[id]/ligne';
  try {
    if (! await checkRole(RETOUR_DECHET_LIGNE_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${RETOUR_DECHET_LIGNE_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await routeParams;
    const id = prms.id;
    const searchParams = request.nextUrl.searchParams
    //consoleInfo("Item GET searchParams....................:", searchParams);
    const params : TableState<Retour_Dechet_Ligne_Type> = httpListParams<Retour_Dechet_Ligne_Type>(searchParams, RETOUR_DECHET_LIGNE_DEFAULT_SORT)
    const mergedParams = addTableStateFilter(params, retourDechetLigneMasterFilter(id))
    const prismaParams : PrismaQuery = tableStateToPrismaQuery<Retour_Dechet_Ligne_Type>(mergedParams, Empty_Retour_Dechet_Ligne, RETOUR_DECHET_LIGNE_QUICK_SEARCH_COLUMNS, 'id');
    //consoleInfo("Retour_Dechet_Ligne GET prismaParams================:", JSON.stringify(prismaParams));

    return httpList<any>(() => retour_Dechet_Ligne_List(prismaParams), () => retour_Dechet_Ligne_Count(prismaParams.where) )
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}