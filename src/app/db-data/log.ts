import { DEFAULT_PAGE_SIZE } from "@/lib/consts";
import { prisma } from "@/lib/prisma";
import { NavRequest, NavResult, PrismaQuery, TableState } from "@/lib/types";
import { navigate } from "@/lib/prismaUtils";
import { Empty_Log, LOG_QUICK_SEARCH_COLUMNS, Log_Type } from "@/types/log-db";

export async function log_Count(whereClause: any) : Promise<number> {
  const where: any = whereClause ? whereClause : {};
  const rowCount = await prisma.log.count({
    where
  })
  return Promise.resolve(rowCount);
}

export async function log_List(params: PrismaQuery) : Promise<any[]> {
  const { skip = 0, take = DEFAULT_PAGE_SIZE, orderBy = {}, where = {}} = params;
  const rows = await prisma.log.findMany({
    where,
    orderBy,
    skip,
    take
  });

  return Promise.resolve(rows);
}

/*async function existsLog(id: number) : Promise<boolean> {
  const logs = await prisma.log.findMany({
    where: { id: id }
  });

  return logs.length > 0;
}*/

export async function read_Log(id: number, ) : Promise<Log_Type> {
  const fetched = await prisma.log.findUnique({
    where: { 
        id: id,
      },
  })

  return JSON.parse(JSON.stringify(fetched));
}

export async function create_Log(log: Log_Type) : Promise<Log_Type> {
  const { id, ...logData } : Log_Type = log;
  
  const inserted = await prisma.log.create({
    data: logData
  });
  return JSON.parse(JSON.stringify(inserted));
}

export async function nav_Log(id: number, nav: NavRequest, state: TableState<Log_Type>) : Promise<NavResult> {
  return navigate<Log_Type>(prisma.log, 'id', id, nav, state,
    Empty_Log, LOG_QUICK_SEARCH_COLUMNS);
}