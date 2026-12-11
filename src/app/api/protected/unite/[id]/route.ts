import { NextRequest, NextResponse } from "next/server";
import { HttpStatus, httpAction, httpNav } from "@/types/http";
import { create_Unite, delete_Unite, read_Unite, update_Unite, nav_Unite } from "@/app/db-data/unite";
import { localLog } from "@/components/logger/localLog";
import { Unite_Type, UNITE_TABLE_NAME, UNITE_DEFAULT_SORT } from "@/types/unite";
import { cookies } from "next/headers";
import { dbLog } from "@/lib/dbLog";
import { logError } from "@/lib/serverLog";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const pathname = '/unite/[id]';
  try {
    if (! await checkRole(UNITE_TABLE_NAME+'.SHOW')) {
      const err = new Error(`Forbidden: ${UNITE_TABLE_NAME}.SHOW`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.id;
    //consoleInfo('Unite GET id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} GET route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    // ?nav=first|prev|next|last|neighbours with the list's state: navigation of the show page
    const navResponse = await httpNav<Unite_Type>(request, UNITE_DEFAULT_SORT,
      (nav, state) => nav_Unite(id, nav, state));
    if (navResponse) return navResponse;

    const data = await read_Unite(id)
    //consoleInfo('unite/[id] GET data: ', JSON.stringify(data));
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
  const pathname = '/unite/[id]';
  try {
    if (! await checkRole(UNITE_TABLE_NAME+'.ADD')) {
      const err = new Error(`Forbidden: ${UNITE_TABLE_NAME}.ADD`);
      logError(`${pathname} POST route`, err);
      return NextResponse.json(
        { error: `${pathname} POST route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Unite_Type>(() => create_Unite(data.data))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Unite created", cookieHeader, {id: data.data.code});
      await dbLog("info", "Unite created", {id: data.data.code});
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
  const pathname = '/unite/[id]';
  try {
    if (! await checkRole(UNITE_TABLE_NAME+'.UPDATE')) {
      const err = new Error(`Forbidden: ${UNITE_TABLE_NAME}.UPDATE`);
      logError(`${pathname} PUT route`, err);
      return NextResponse.json(
        { error: `${pathname} PUT route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Unite_Type>(() => update_Unite(data.data))
    //consoleInfo('unite api PUT response.ok: ', response.ok)
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Unite updated", cookieHeader, {id: data.data.code});
      await dbLog("info", "Unite updated", {id: data.data.code});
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
  const pathname = '/unite/[id]';
  try {
    if (! await checkRole(UNITE_TABLE_NAME+'.DELETE')) {
      const err = new Error(`Forbidden: ${UNITE_TABLE_NAME}.DELETE`);
      logError(`${pathname} DELETE route`, err);
      return NextResponse.json(
        { error: `${pathname} DELETE route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.id;
    //consoleInfo('Unite DELETE id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} DELETE route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    const response = await httpAction<Unite_Type>(() => delete_Unite(id))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Unite deleted", cookieHeader, {id});
      await dbLog("info", "Unite deleted", {id});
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