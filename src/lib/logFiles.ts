import { promises as fs } from "fs";
import path from "path";

/**
 * Winston log files (src/components/logger/loggingService.ts). Server only.
 *
 * One file per day, client-YYYY-MM-DD.log; when it reaches its maxSize, the day goes
 * on in client-YYYY-MM-DD.log.1, .2... Nothing is written there when LOG_FORMAT=json
 * (in the cluster, logs go to stdout).
 */
export const LOG_DIR = path.join(process.cwd(), "logs");
export const LOG_FILE_PREFIX = "client-";
export const LOG_FILE_NAME = `${LOG_FILE_PREFIX}%DATE%.log`;

/** Largest text sent for one day: beyond it, only the end of the day is sent. */
export const LOG_MAX_BYTES = 5 * 1024 * 1024;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FILE_RE = new RegExp(`^${LOG_FILE_PREFIX}(\\d{4}-\\d{2}-\\d{2})\\.log(?:\\.(\\d+))?$`);

export function isLogDate(date: string): boolean {
  return DATE_RE.test(date);
}

async function listFiles(): Promise<{ name: string; date: string; part: number }[]> {
  let names: string[];
  try {
    names = await fs.readdir(LOG_DIR);
  }
  catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
  return names.flatMap((name) => {
    const m = FILE_RE.exec(name);
    return m ? [{ name, date: m[1], part: m[2] ? Number(m[2]) : 0 }] : [];
  });
}

/** Days that have a log file, newest first. */
export async function listLogDates(): Promise<string[]> {
  const dates = new Set((await listFiles()).map((f) => f.date));
  return [...dates].sort().reverse();
}

/**
 * Text of one day (its files in order), or null when there is none.
 * The date must pass isLogDate (it is part of a file name).
 */
export async function readLogDay(date: string): Promise<{ text: string; truncated: boolean } | null> {
  if (!isLogDate(date)) throw new Error(`Invalid log date: ${date}`);

  const files = (await listFiles())
    .filter((f) => f.date === date)
    .sort((a, b) => a.part - b.part);
  if (files.length === 0) return null;

  const buffers = await Promise.all(files.map((f) => fs.readFile(path.join(LOG_DIR, f.name))));
  const all = Buffer.concat(buffers);
  if (all.length <= LOG_MAX_BYTES) return { text: all.toString("utf8"), truncated: false };

  // Keep the end of the day, from the start of a line
  const tail = all.subarray(all.length - LOG_MAX_BYTES).toString("utf8");
  return { text: tail.slice(tail.indexOf("\n") + 1), truncated: true };
}
