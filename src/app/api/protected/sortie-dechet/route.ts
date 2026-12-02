import { tableStateToPrismaQuery } from "@/lib/prismaUtils";
import { PrismaQuery, TableState } from "@/lib/types";
import { httpList, httpListParams, HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverLog";
import { NextRequest, NextResponse } from "next/server";
import { sortie_Dechet_Count, sortie_Dechet_List } from "@/app/db-data/sortie-dechet";
import { Empty_Sortie_Dechet, SORTIE_DECHET_DEFAULT_SORT, Sortie_Dechet_Type, SORTIE_DECHET_TABLE_NAME } from "@/types/sortie-dechet";
//import { consoleInfo } from "@/lib/clientLog";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET(request: NextRequest) {
  const pathname = '/sortie-dechet';
  try {
    if (! await checkRole(SORTIE_DECHET_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const searchParams = request.nextUrl.searchParams
    //consoleInfo("Sortie_Dechet GET searchParams....................:", searchParams);
    const params : TableState<Sortie_Dechet_Type> = httpListParams<Sortie_Dechet_Type>(searchParams, SORTIE_DECHET_DEFAULT_SORT)
    //consoleInfo("Sortie_Dechet GET params-------------------:", params);
    const quickSearchColumns :  (keyof Sortie_Dechet_Type)[] =  ['numero', 'client_code', 'client_raison_sociale','date_piece','montant','montant_regle','valide','controle',] 
    const prismaParams : PrismaQuery = tableStateToPrismaQuery<Sortie_Dechet_Type>(params, Empty_Sortie_Dechet, quickSearchColumns);
    //consoleInfo("Sortie_Dechet GET prismaParams================:", JSON.stringify(prismaParams));

    return httpList<any>(() => sortie_Dechet_List(prismaParams), () => sortie_Dechet_Count(prismaParams.where) )
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}