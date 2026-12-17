import { HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { getErrorMessage } from "@/lib/errorMessage";
import { checkRole } from "@/lib/auth-lib";
import { listLogDates } from "@/lib/logFiles";
import { LOG_ADMIN_ROLE } from "@/types/admin-log";
import { NextRequest, NextResponse } from "next/server";
import { checkLoggedIn } from "@/lib/auth-lib";
import { serverLocalLog } from "@/components/logger/serverLocalLog";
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

export async function POST(req: NextRequest) {
  const pathname = '/log-file';
  try {
    if (! await checkLoggedIn()) {
      const err = new Error('Session not found or expired !');
      logError(`${pathname} POST route`, err);
      return NextResponse.json(
        { error: `${pathname} POST route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const body = await req.json();

    const {
      level = "info",
      message,
      context,
    } = body;

    if (!message) {
      return new Response(
        JSON.stringify({ error: `${pathname} POST route message is required` }),
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    serverLocalLog(level, message, context);

    return NextResponse.json({ ok: true });
  }
  catch (err: unknown) {
    logError(`${pathname} POST route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.BAD_REQUEST }
    );
  }
}
