import { NextRequest, NextResponse } from "next/server";
import { HttpStatus, httpAction, httpNav } from "@/types/http";
import { create_Parametre, delete_Parametre, read_Parametre, update_Parametre, nav_Parametre } from "@/app/db-data/parametre";
import { localLog } from "@/components/logger/localLog";
import { Parametre_Type, PARAMETRE_TABLE_NAME, PARAMETRE_DEFAULT_SORT } from "@/types/parametre";
import { cookies } from "next/headers";
import { dbLog } from "@/lib/dbLog";
import { logError } from "@/lib/serverLog";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const pathname = '/parametre/[id]';
  try {
    if (! await checkRole(PARAMETRE_TABLE_NAME+'.SHOW')) {
      const err = new Error(`Forbidden: ${PARAMETRE_TABLE_NAME}.SHOW`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.id;
    //consoleInfo('Parametre GET id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} GET route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    // ?nav=first|prev|next|last|neighbours with the list's state: navigation of the show page
    const navResponse = await httpNav<Parametre_Type>(request, PARAMETRE_DEFAULT_SORT,
      (nav, state) => nav_Parametre(id, nav, state));
    if (navResponse) return navResponse;

    const data = await read_Parametre(id)
    //consoleInfo('parametre/[id] GET data: ', JSON.stringify(data));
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
  const pathname = '/parametre/[id]';
  try {
    if (! await checkRole(PARAMETRE_TABLE_NAME+'.ADD')) {
      const err = new Error(`Forbidden: ${PARAMETRE_TABLE_NAME}.ADD`);
      logError(`${pathname} POST route`, err);
      return NextResponse.json(
        { error: `${pathname} POST route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Parametre_Type>(() => create_Parametre(data.data))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Parametre created", cookieHeader, {id: data.data.rubrique});
      await dbLog("info", "Parametre created", {id: data.data.rubrique});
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
  const pathname = '/parametre/[id]';
  try {
    if (! await checkRole(PARAMETRE_TABLE_NAME+'.UPDATE')) {
      const err = new Error(`Forbidden: ${PARAMETRE_TABLE_NAME}.UPDATE`);
      logError(`${pathname} PUT route`, err);
      return NextResponse.json(
        { error: `${pathname} PUT route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Parametre_Type>(() => update_Parametre(data.data))
    //consoleInfo('parametre api PUT response.ok: ', response.ok)
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Parametre updated", cookieHeader, {id: data.data.rubrique});
      await dbLog("info", "Parametre updated", {id: data.data.rubrique});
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
  { params }: { params: Promise<{ id: string }> }
) {
  const pathname = '/parametre/[id]';
  try {
    if (! await checkRole(PARAMETRE_TABLE_NAME+'.DELETE')) {
      const err = new Error(`Forbidden: ${PARAMETRE_TABLE_NAME}.DELETE`);
      logError(`${pathname} DELETE route`, err);
      return NextResponse.json(
        { error: `${pathname} DELETE route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.id;
    //consoleInfo('Parametre DELETE id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} DELETE route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    const response = await httpAction<Parametre_Type>(() => delete_Parametre(id))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Parametre deleted", cookieHeader, {id});
      await dbLog("info", "Parametre deleted", {id});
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