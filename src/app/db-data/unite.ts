import { navigate } from "@/lib/prismaUtils";
import { DEFAULT_PAGE_SIZE } from "@/lib/consts";
import { prisma } from "@/lib/prisma";
import { PrismaQuery, NavRequest, NavResult, TableState } from "@/lib/types";

import { Unite_Type, Empty_Unite, UNITE_QUICK_SEARCH_COLUMNS } from "@/types/unite";

export async function unite_Count(whereClause: any) : Promise<number> {
  //consoleInfo('unite_Count whereClause: ', JSON.stringify(whereClause));
  const where: any = whereClause ? whereClause : {};
  //throw new Error('unite_Count volontary error !')
  const rowCount = await prisma.unite.count({
    where
  })
  return Promise.resolve(rowCount);
}

export async function unite_List(params: PrismaQuery) : Promise<any[]> {
  //consoleInfo('unite_List params: ', JSON.stringify(params));
  const { skip = 0, take = DEFAULT_PAGE_SIZE, orderBy = {}, where = {}} = params;
  const rows = await prisma.unite.findMany({
    where,
    orderBy,
    skip,
    take
  });

  return Promise.resolve(rows);
}

export async function read_Unite(code: string) : Promise<Unite_Type> {
  const fetched = await prisma.unite.findUnique({
    where: { code }
  })

  return JSON.parse(JSON.stringify(fetched));
}

export async function create_Unite(unite: Unite_Type) : Promise<Unite_Type> {
  //consoleInfo('insertUnite unite: ', unite);  
  
  const inserted = await prisma.unite.create({
    data: unite
  });
  return JSON.parse(JSON.stringify(inserted));
}

export async function update_Unite(unite: any) : Promise<Unite_Type> {
  //consoleInfo('update_Unite unite: ', unite);  
  const { code, ...uniteData } : any = unite;
  
  const updated = await prisma.unite.update({
    where: {
      code,
    },
    data: uniteData
  })
  return JSON.parse(JSON.stringify(updated));
}

export async function delete_Unite(code: string) : Promise<Unite_Type> {
  //consoleInfo('delete_Unite unite: ', code);  

  const deleted = await prisma.unite.delete({
    where: {
      code,
    }
  })
  return JSON.parse(JSON.stringify(deleted));
}

// Navigation of the show page: { id } of the record to show, or { prev, next }
export async function nav_Unite(code: string, nav: NavRequest, state: TableState<Unite_Type>) : Promise<NavResult> {
  return navigate<Unite_Type>(prisma.unite, 'code', code, nav, state,
    Empty_Unite, UNITE_QUICK_SEARCH_COLUMNS);
}
