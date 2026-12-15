import { NextRequest, NextResponse } from "next/server";
import { HttpStatus, httpAction, httpNav } from "@/types/http";
import { create_Sortie_Dechet_Detail, delete_Sortie_Dechet_Detail, read_Sortie_Dechet_Detail, update_Sortie_Dechet_Detail, nav_Sortie_Dechet_Detail } from "@/app/db-data/sortie-dechet-detail";
import { localLog } from "@/components/logger/localLog";
import { Sortie_Dechet_Detail_Type, SORTIE_DECHET_DETAIL_TABLE_NAME, SORTIE_DECHET_DETAIL_DEFAULT_SORT, sortieDechetDetailMasterFilter } from "@/types/sortie-dechet-detail";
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
  const pathname = '/sortie-dechet/[id]/detail/[childId]';

  try {
    if (! await checkRole(SORTIE_DECHET_DETAIL_TABLE_NAME+'.SHOW')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_DETAIL_TABLE_NAME}.SHOW`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.childId;
    //consoleInfo('Sortie_Dechet_Detail GET id: ', id);
  
    if (!id) {
      return NextResponse.json(
        { error: `${pathname} GET route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }
    // ?nav=first|prev|next|last|neighbours with the list's state: navigation of the show page
    // (always among the details of the parent in the address)
    const navResponse = await httpNav<Sortie_Dechet_Detail_Type>(request, SORTIE_DECHET_DETAIL_DEFAULT_SORT,
      (nav, state) => nav_Sortie_Dechet_Detail(Number(id), nav, state), sortieDechetDetailMasterFilter(prms.id));
    if (navResponse) return navResponse;

    const data = await read_Sortie_Dechet_Detail(Number(id))
    //consoleInfo('sortie_Dechet_Detail/[id] GET data: ', JSON.stringify(data));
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
  const pathname = '/sortie-dechet/[id]/detail/[childId]';
  try {
    if (! await checkRole(SORTIE_DECHET_DETAIL_TABLE_NAME+'.ADD')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_DETAIL_TABLE_NAME}.ADD`);
      logError(`${pathname} POST route`, err);
      return NextResponse.json(
        { error: `${pathname} POST route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Sortie_Dechet_Detail_Type>(() => create_Sortie_Dechet_Detail(data.data))
    if (response.ok) {
      const returnedData = await response.clone().json();
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Sortie_Dechet_Detail created", cookieHeader, {id: returnedData.id});
      await dbLog("info", "Sortie_Dechet_Detailcreated", {id: returnedData.id});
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
  const pathname = '/sortie-dechet/[id]/detail/[childId]';
  try {
    if (! await checkRole(SORTIE_DECHET_DETAIL_TABLE_NAME+'.UPDATE')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_DETAIL_TABLE_NAME}.UPDATE`);
      logError(`${pathname} PUT route`, err);
      return NextResponse.json(
        { error: `${pathname} PUT route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await request.json();
    const response = await httpAction<Sortie_Dechet_Detail_Type>(() => update_Sortie_Dechet_Detail(data.data))
    //consoleInfo('sortie_Dechet_Detail api PUT response.ok: ', response.ok)
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Sortie_Dechet_Detail updated", cookieHeader, {id: data.data.id});
      await dbLog("info", "Sortie_Dechet_Detail updated", {id: data.data.id});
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
  const pathname = '/sortie-dechet/[id]/detail/[childId]';
  try {
    if (! await checkRole(SORTIE_DECHET_DETAIL_TABLE_NAME+'.DELETE')) {
      const err = new Error(`Forbidden: ${SORTIE_DECHET_DETAIL_TABLE_NAME}.DELETE`);
      logError(`${pathname} DELETE route`, err);
      return NextResponse.json(
        { error: `${pathname} DELETE route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const prms = await params;
    const id = prms.childId;
    //consoleInfo('Sortie_Dechet_Detail DELETE id: ', id);

    if (!id) {
      return NextResponse.json(
        { error: `${pathname} DELETE route id not found` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    const response = await httpAction<Sortie_Dechet_Detail_Type>(() => delete_Sortie_Dechet_Detail(Number(id)))
    if (response.ok) {
      const cookieHeader = (await cookies()).toString();
      localLog("info", "Sortie_Dechet_Detail deleted", cookieHeader, {id});
      await dbLog("info", "Sortie_Dechet_Detail deleted", {id});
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