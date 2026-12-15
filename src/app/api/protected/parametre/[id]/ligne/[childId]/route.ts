import { NextRequest, NextResponse } from "next/server";
import { HttpStatus, httpAction, httpNav } from "@/types/http";
import { create_Parametre_Ligne, delete_Parametre_Ligne, read_Parametre_Ligne, update_Parametre_Ligne, nav_Parametre_Ligne } from "@/app/db-data/parametre-ligne";
import { localLog } from "@/components/logger/localLog";
import { Parametre_Ligne_Type, PARAMETRE_LIGNE_TABLE_NAME, PARAMETRE_LIGNE_DEFAULT_SORT, parametreLigneMasterFilter } from "@/types/parametre-ligne";
import { cookies } from "next/headers";
import { dbLog } from "@/lib/dbLog";
import { logError } from "@/lib/serverLog";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, childId: string }> }
) {
  const pathname = '/parametre/[id]/ligne/[childId]';

  try {
    if (! await checkRole(PARAMETRE_LIGNE_TABLE_NAME+'.SHOW')) {
      const err = new Error(`Forbidden: ${PARAMETRE_LIGNE_TABLE_NAME}.SHOW`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.childId;
    //consoleInfo('Parametre_Ligne GET id: ', id);
  
    if (!id) {
      return NextResponse.json(
        { error: `${pathname} GET route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }
    // ?nav=first|prev|next|last|neighbours with the list's state: navigation of the show page
    // (always among the lignes of the parent in the address)
    const navResponse = await httpNav<Parametre_Ligne_Type>(request, PARAMETRE_LIGNE_DEFAULT_SORT,
      (nav, state) => nav_Parametre_Ligne(Number(id), nav, state), parametreLigneMasterFilter(prms.id));
    if (navResponse) return navResponse;

    const data = await read_Parametre_Ligne(Number(id))
    //consoleInfo('parametre_Ligne/[id] GET data: ', JSON.stringify(data));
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

export async function POST(
  request: NextRequest,
) {
  const pathname = '/parametre/[id]/ligne/[childId]';
  try {
    if (! await checkRole(PARAMETRE_LIGNE_TABLE_NAME+'.ADD')) {
      const err = new Error(`Forbidden: ${PARAMETRE_LIGNE_TABLE_NAME}.ADD`);
      logError(`${pathname} POST route`, err);
      return NextResponse.json(
        { error: `${pathname} POST route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Parametre_Ligne_Type>(() => create_Parametre_Ligne(data.data))
    if (response.ok) {
      const returnedData = await response.clone().json();
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Parametre_Ligne created", cookieHeader, {id: returnedData.id});
      await dbLog("info", "Parametre_Lignecreated", {id: returnedData.id});
    }
    return response;
  }
  catch (err: unknown) {
    logError(`${pathname} POST route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function PUT(
  request: NextRequest,
) {
  const pathname = '/parametre/[id]/ligne/[childId]';
  try {
    if (! await checkRole(PARAMETRE_LIGNE_TABLE_NAME+'.UPDATE')) {
      const err = new Error(`Forbidden: ${PARAMETRE_LIGNE_TABLE_NAME}.UPDATE`);
      logError(`${pathname} PUT route`, err);
      return NextResponse.json(
        { error: `${pathname} PUT route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Parametre_Ligne_Type>(() => update_Parametre_Ligne(data.data))
    //consoleInfo('parametre_Ligne api PUT response.ok: ', response.ok)
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Parametre_Ligne updated", cookieHeader, {id: data.data.id});
      await dbLog("info", "Parametre_Ligne updated", {id: data.data.id});
    }
    return response;
  }
  catch (err: unknown) {
    logError(`${pathname} PUT route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; childId: string }> }
) {
  const pathname = '/parametre/[id]/ligne/[childId]';
  try {
    if (! await checkRole(PARAMETRE_LIGNE_TABLE_NAME+'.DELETE')) {
      const err = new Error(`Forbidden: ${PARAMETRE_LIGNE_TABLE_NAME}.DELETE`);
      logError(`${pathname} DELETE route`, err);
      return NextResponse.json(
        { error: `${pathname} DELETE route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.childId;
    //consoleInfo('Parametre_Ligne DELETE id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} DELETE route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    const response = await httpAction<Parametre_Ligne_Type>(() => delete_Parametre_Ligne(Number(id)))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Parametre_Ligne deleted", cookieHeader, {id});
      await dbLog("info", "Parametre_Ligne deleted", {id});
    }
    return response;
  }
  catch (err: unknown) {
    logError(`${pathname} DELETE route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}