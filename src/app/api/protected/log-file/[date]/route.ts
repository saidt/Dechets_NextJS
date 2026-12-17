import { NextRequest, NextResponse } from "next/server";
import { HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { getErrorMessage } from "@/lib/errorMessage";
import { checkRole } from "@/lib/auth-lib";
import { isLogDate, readLogDay } from "@/lib/logFiles";
import { Admin_Log_Day_Type, LOG_ADMIN_ROLE } from "@/types/admin-log";

// Winston log of one day (YYYY-MM-DD), its files in order
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ date: string }> }
) {
  const pathname = '/log-file/[date]';
  try {
    if (! await checkRole(LOG_ADMIN_ROLE)) {
      const err = new Error(`Forbidden: ${LOG_ADMIN_ROLE}`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const { date } = await params;
    // The date becomes part of a file name: nothing else than YYYY-MM-DD
    if (!isLogDate(date)) {
      return NextResponse.json(
        { error: `${pathname} GET route invalid date: ${date}` },
        { status: HttpStatus.BAD_REQUEST }
      );
    }
    const day = await readLogDay(date);
    if (!day) {
      return NextResponse.json(
        { error: `${pathname} GET route no log for ${date}` },
        { status: HttpStatus.NOT_FOUND }
      );
    }
    const data: Admin_Log_Day_Type = { date, ...day };
    return NextResponse.json({ data });
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}
