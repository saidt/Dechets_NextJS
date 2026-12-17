import { NextRequest, NextResponse } from "next/server";
import { HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";
import { credentials_Schema } from "@/types/credentials";
import { hashPassword } from "@/lib/crypt";
import { USER_UPDATE_PSWD_ROLE } from "@/types/user";

// Generates a password hash for USER_.PSW_HASH. Display only: nothing is written
// to the database. Never log the request body: it contains the password.
export async function POST(request: NextRequest) {
  const pathname = '/user/password-hash';
  try {
    if (! await checkRole(USER_UPDATE_PSWD_ROLE)) {
      const err = new Error(`Forbidden: ${USER_UPDATE_PSWD_ROLE}`);
      logError(`${pathname} POST route`, err);
      return NextResponse.json(
        { error: `${pathname} POST route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const body = await request.json();
    // Only the password is needed: bcrypt adds its own random salt
    const parsed = credentials_Schema.shape.password.safeParse(body?.password);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((issue) => issue.message).join(', ') },
        { status: HttpStatus.BAD_REQUEST }
      );
    }

    const hash = await hashPassword(parsed.data);
    return NextResponse.json({ hash });
  }
  catch (err: unknown) {
    logError(`${pathname} POST route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}
