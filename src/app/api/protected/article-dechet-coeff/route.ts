import { tableStateToPrismaQuery } from "@/lib/prismaUtils";
import { PrismaQuery, TableState } from "@/lib/types";
import { httpList, httpListParams, HttpStatus } from "@/types/http";
import { logError } from "@/lib/serverFileLog";
import { NextRequest, NextResponse } from "next/server";
import { article_Dechet_Coeff_Count, article_Dechet_Coeff_List } from "@/app/db-data/article-dechet-coeff";
import { Empty_Article_Dechet_Coeff, ARTICLE_DECHET_COEFF_DEFAULT_SORT, Article_Dechet_Coeff_Type, ARTICLE_DECHET_COEFF_TABLE_NAME, ARTICLE_DECHET_COEFF_QUICK_SEARCH_COLUMNS } from "@/types/article-dechet-coeff";
import { checkRole } from "@/lib/auth-lib";
import { getErrorMessage } from "@/lib/errorMessage";

export async function GET(request: NextRequest) {
  const pathname = '/article-dechet-coeff';
  try {
    if (! await checkRole(ARTICLE_DECHET_COEFF_TABLE_NAME+'.LIST')) {
      const err = new Error(`Forbidden: ${ARTICLE_DECHET_COEFF_TABLE_NAME}.LIST`);
      logError(`${pathname} GET route`, err);
      return NextResponse.json(
        { error: `${pathname} GET route ${err.message}` },
        { status: HttpStatus.UNAUTHORIZED }
      );
    }
    const searchParams = request.nextUrl.searchParams
    //consoleInfo("Item GET searchParams....................:", searchParams);
    const params : TableState<Article_Dechet_Coeff_Type> = httpListParams<Article_Dechet_Coeff_Type>(searchParams, ARTICLE_DECHET_COEFF_DEFAULT_SORT)
    const prismaParams : PrismaQuery = tableStateToPrismaQuery<Article_Dechet_Coeff_Type>(params, Empty_Article_Dechet_Coeff, ARTICLE_DECHET_COEFF_QUICK_SEARCH_COLUMNS, 'article_code');
    //consoleInfo("Article_Dechet_Coeff GET prismaParams================:", JSON.stringify(prismaParams));

    return httpList<any>(() => article_Dechet_Coeff_List(prismaParams), () => article_Dechet_Coeff_Count(prismaParams.where) )
  }
  catch (err: unknown) {
    logError(`${pathname} GET route`, err);
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: HttpStatus.INTERNAL_SERVER_ERROR }
    );
  }
}