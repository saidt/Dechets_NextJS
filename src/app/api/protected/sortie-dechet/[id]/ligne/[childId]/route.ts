import { NextRequest, NextResponse } from "next/server";
import { HttpStatus, httpAction, httpListParams } from "@/types/http";
import { create_Sortie_Dechet_Ligne, delete_Sortie_Dechet_Ligne, nav_Sortie_Dechet_Ligne, neighbours_Sortie_Dechet_Ligne, read_Sortie_Dechet_Ligne, update_Sortie_Dechet_Ligne } from "@/app/db-data/sortie-dechet-ligne";
import { NavDirection } from "@/lib/types";
import { addTableStateFilter } from "@/lib/lib";
import { localLog } from "@/components/logger/localLog";
import { SORTIE_DECHET_LIGNE_DEFAULT_SORT, Sortie_Dechet_Ligne_Type, SORTIE_DECHET_LIGNE_TABLE_NAME, sortieDechetLigneMasterFilter } from "@/types/sortie-dechet-ligne";
import { cookies } from "next/headers";
import { dbLog } from "@/lib/dbLog";
import { logError } from "@/lib/serverLog";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";
//import { consoleInfo } from "@/lib/log";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string, childId: string }> }
) {
  const pathname = '/sortie-dechet/[id]/ligne/[childId]';

  try {
    if (! await checkRole(SORTIE_DECHET_LIGNE_TABLE_NAME+'.SHOW')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_LIGNE_TABLE_NAME}.SHOW`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.childId;
    //consoleInfo('Sortie_Dechet_Ligne GET id: ', id);
  
    if (!id) {
      return NextResponse.json(
        { error: `${pathname} GET route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }
    // ?nav=first|prev|next|last with the list's state: returns { id } of the line to show
    // next (null: none), always among the lines of the sortie in the address.
    // ?nav=neighbours: returns { prev, next }, the lines around this one (null: none).
    const nav = request.nextUrl.searchParams.get('nav') as NavDirection | 'neighbours' | null;
    if (nav) {
      const state = httpListParams<Sortie_Dechet_Ligne_Type>(request.nextUrl.searchParams, SORTIE_DECHET_LIGNE_DEFAULT_SORT);
      const mergedState = addTableStateFilter(state, sortieDechetLigneMasterFilter(prms.id));
      if (nav === 'neighbours') {
        return NextResponse.json(await neighbours_Sortie_Dechet_Ligne(Number(id), mergedState));
      }
      const navId = await nav_Sortie_Dechet_Ligne(Number(id), nav, mergedState);
      return NextResponse.json({ id: navId });
    }

    const data = await read_Sortie_Dechet_Ligne(Number(id))
    //consoleInfo('sortie_Dechet_Ligne/[id] GET data: ', JSON.stringify(data));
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
  const pathname = '/sortie-dechet/[id]/ligne/[childId]';
  try {
    if (! await checkRole(SORTIE_DECHET_LIGNE_TABLE_NAME+'.ADD')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_LIGNE_TABLE_NAME}.ADD`);
      logError(`${pathname} POST route`, err);
      return NextResponse.json(
        { error: `${pathname} POST route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Sortie_Dechet_Ligne_Type>(() => create_Sortie_Dechet_Ligne(data.data))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Sortie_Dechet_Ligne created", cookieHeader, {id: data.data.id});
      await dbLog("info", "Sortie_Dechet_Ligne created", {id: data.data.id});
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
  const pathname = '/sortie-dechet/[id]/ligne/[childId]';
  try {
    if (! await checkRole(SORTIE_DECHET_LIGNE_TABLE_NAME+'.UPDATE')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_LIGNE_TABLE_NAME}.UPDATE`);
      logError(`${pathname} PUT route`, err);
      return NextResponse.json(
        { error: `${pathname} PUT route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Sortie_Dechet_Ligne_Type>(() => update_Sortie_Dechet_Ligne(data.data))
    //consoleInfo('sortie_Dechet_Ligne api PUT response.ok: ', response.ok)
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Sortie_Dechet_Ligne updated", cookieHeader, {id: data.data.id});
      await dbLog("info", "Sortie_Dechet_Ligne updated", {id: data.data.id});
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
  const pathname = '/sortie-dechet/[id]/ligne/[childId]';
  try {
    if (! await checkRole(SORTIE_DECHET_LIGNE_TABLE_NAME+'.DELETE')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_LIGNE_TABLE_NAME}.DELETE`);
      logError(`${pathname} DELETE route`, err);
      return NextResponse.json(
        { error: `${pathname} DELETE route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.childId;
    //consoleInfo('Sortie_Dechet_Ligne DELETE id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} DELETE route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    const response = await httpAction<Sortie_Dechet_Ligne_Type>(() => delete_Sortie_Dechet_Ligne(Number(id)))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Sortie_Dechet_Ligne deleted", cookieHeader, {id});
      await dbLog("info", "Sortie_Dechet_Ligne deleted", {id});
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