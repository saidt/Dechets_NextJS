import { prisma } from "@/lib/prisma";
import { User_Table_Context } from "@/types/user-table-param";

const key = (userId: string, tableName: string) => ({
  user_id_table_name: { user_id: userId, table_name: tableName },
});

export async function read_User_Table_Param(userId: string, tableName: string) {
  return prisma.user_Table_Param.findUnique({ where: key(userId, tableName) });
}

/** Saves the list's context (sort, filters, page); keeps the last viewed id. */
export async function save_User_Table_Context(userId: string, tableName: string, context: User_Table_Context) {
  return prisma.user_Table_Param.upsert({
    where: key(userId, tableName),
    create: { user_id: userId, table_name: tableName, ...context },
    update: context,
  });
}

/** Saves the last record viewed in this table; keeps the context. */
export async function save_User_Table_Last_Accessed_Id(userId: string, tableName: string, lastAccessed: string) {
  return prisma.user_Table_Param.upsert({
    where: key(userId, tableName),
    create: { user_id: userId, table_name: tableName, last_accessed_id: lastAccessed },
    update: { last_accessed_id: lastAccessed },
  });
}

/** Clears the context (keeps the last viewed id). True if there was one. */
export async function clear_User_Table_Context(userId: string, tableName: string): Promise<boolean> {
  const { count } = await prisma.user_Table_Param.updateMany({
    where: {
      user_id: userId,
      table_name: tableName,
      OR: [
        { sort: { not: null } },
        { filter: { not: null } },
        { page_size: { not: null } },
        { page_number: { not: null } },
      ],
    },
    data: { sort: null, filter: null, page_size: null, page_number: null },
  });
  return count > 0;
}