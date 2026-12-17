import { NextRequest, NextResponse } from "next/server";
import { HttpStatus, httpNav } from "@/types/http";
import { read_Pesee, nav_Pesee } from "@/app/db-data/pesee";
import { logError } from "@/lib/serverFileLog";
import { PESEE_TABLE_NAME, PESEE_DEFAULT_SORT, Pesee_Type } from "@/types/pesee";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";
//import { consoleDebug } from "@/lib/clientFileLog";


export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const pathname = '/pesee/[id]';
  try {
    if (! await checkRole(PESEE_TABLE_NAME+'.SHOW')) {
      const err = new Error(`Forbidden: ${PESEE_TABLE_NAME}.SHOW`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.id;


    //consoleDebug('Pesee GET id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} GET route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    // ?nav=first|prev|next|last|neighbours with the list's state: navigation of the show page
    const navResponse = await httpNav<Pesee_Type>(request, PESEE_DEFAULT_SORT,
      (nav, state) => nav_Pesee(id, nav, state));
    if (navResponse) return navResponse;

    const data = await read_Pesee(id)  
    //consoleDebug('pesee/[id] GET data: ', JSON.stringify(data));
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