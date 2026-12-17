import { reglement_Dechet_Reste_A_Verser } from "@/app/db-data/reglement-dechet";
import { logError } from "@/lib/serverFileLog";
import { HttpStatus } from "@/types/http";
import { NextResponse } from "next/server";
import { REGLEMENT_DECHET_TABLE_NAME } from "@/types/reglement-dechet";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET() {
  const pathname = '/reglement-dechet/reste-a-verser';
  try {
    if (! await checkRole(REGLEMENT_DECHET_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${REGLEMENT_DECHET_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const result = await reglement_Dechet_Reste_A_Verser();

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