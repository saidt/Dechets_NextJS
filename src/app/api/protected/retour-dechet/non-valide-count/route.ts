import { retour_Dechet_Count } from "@/app/db-data/retour-dechet";
import { logError } from "@/lib/serverFileLog";
import { HttpStatus } from "@/types/http";
import { NextResponse } from "next/server";
import { RETOUR_DECHET_TABLE_NAME } from "@/types/retour-dechet";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";
import { execScalarFunction } from "@/lib/db";

export async function GET() {
  const pathname = '/retour-dechet/non-valide-count';
  try {
    if (! await checkRole(RETOUR_DECHET_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${RETOUR_DECHET_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const dateDeb = await execScalarFunction<Date>('dbo.d_DATE_DEBUT_PERIODE');
    const dateFin = await execScalarFunction<Date>('dbo.d_DATE_FIN_PERIODE')
    const result = await retour_Dechet_Count({ date_piece: { gte: dateDeb, lte: dateFin }, valide: 'N' });

    return new Response(JSON.stringify({count: result}), {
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