import { NextResponse } from "next/server";
import { HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverLog";
import { getErrorMessage } from "@/lib/errorMessage";
import { checkRole } from "@/lib/auth-lib";
import { listLogDates } from "@/lib/logFiles";
import { LOG_ADMIN_ROLE } from "@/types/admin-log";

// Days that have a winston log file, newest first (admin "Journaux" page)
export async function GET() {
  const pathname = '/log-file';
  try {
    if (! await checkRole(LOG_ADMIN_ROLE)) {
      const err = new Error(`Forbidden: ${LOG_ADMIN_ROLE}`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const data = await listLogDates();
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
