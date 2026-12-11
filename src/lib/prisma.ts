import { PrismaMssql } from "@prisma/adapter-mssql"
import { Prisma, PrismaClient } from "@prisma/client";
import sql from "mssql";

/**
 * Dates in dmy on every connection. The tedious driver sends "set dateformat mdy" at login
 * unless told otherwise, so SQL code that reads '31/12/2026' (procedures, functions) failed
 * or read the wrong date. Prisma's connection-string parser has no option for it: the
 * ConnectionPool the adapter creates is replaced with one that adds dateFormat: 'dmy'
 * (DATABASE_URL is still parsed by the adapter as before).
 */
const BaseConnectionPool = sql.ConnectionPool;
sql.ConnectionPool = class DmyConnectionPool extends BaseConnectionPool {
  constructor(config: sql.config, callback?: (err?: Error) => void) {
    super({ ...config, options: { ...config.options, dateFormat: "dmy" } }, callback);
  }
};

const adapter = new PrismaMssql(process.env.DATABASE_URL!);

/**
 * SQL decimal columns come back as Prisma.Decimal objects, which become strings in JSON
 * ("12.50"), so the browser could not tell an amount from a text code made of digits.
 * They are turned into numbers here, for every query: the browser then formats a value
 * by its real type (formatValue: typeof value === "number"). The largest columns,
 * decimal(15,3), fit exactly in a JavaScript number.
 */
function decimalsToNumbers(value: unknown): unknown {
  if (Prisma.Decimal.isDecimal(value)) {
    return (value as Prisma.Decimal).toNumber();
  }
  if (Array.isArray(value)) {
    return value.map(decimalsToNumbers);
  }
  if (value !== null && typeof value === "object") {
    const proto = Object.getPrototypeOf(value);
    // Only plain objects (rows, nested relations): Date, Buffer and the like are kept as they are
    if (proto === Object.prototype || proto === null) {
      return Object.fromEntries(
        Object.entries(value).map(([key, v]) => [key, decimalsToNumbers(v)])
      );
    }
  }
  return value;
}

export const prisma = new PrismaClient({
  adapter
}).$extends({
  query: {
    // All model operations and raw queries ($queryRaw: statistics, stored procedures)
    async $allOperations({ args, query }) {
      return decimalsToNumbers(await query(args));
    },
  },
});
