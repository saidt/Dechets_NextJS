import { sortie_Dechet_Poids_DataSet } from "@/app/db-data/sortie-dechet";
import { logError } from "@/lib/serverFileLog";
import { HttpStatus } from "@/types/http";
import { NextResponse } from "next/server";
import { SORTIE_DECHET_TABLE_NAME } from "@/types/sortie-dechet";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET() {
  const pathname = '/sortie-dechet/poids-ds';
  try {
    if (! await checkRole(SORTIE_DECHET_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const result = await sortie_Dechet_Poids_DataSet();

    return new Response(JSON.stringify(result), {
      status: HttpStatus.OK,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }  
}