// mssql ships no types: only what src/lib/prisma.ts uses (dmy date format on every connection)
declare module "mssql" {
  namespace sql {
    interface config {
      options?: Record<string, unknown>;
      [key: string]: unknown;
    }
    class ConnectionPool {
      constructor(config: config, callback?: (err?: Error) => void);
    }
  }
  const sql: { ConnectionPool: typeof sql.ConnectionPool };
  export default sql;
}
