import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import { LOG_DIR, LOG_FILE_NAME } from "@/lib/logFiles";

const fileTransport = new DailyRotateFile({
  dirname: LOG_DIR,
  filename: LOG_FILE_NAME, // read back by the admin log viewer (src/lib/logFiles.ts)
  datePattern: "YYYY-MM-DD",
  maxSize: "5m",
  maxFiles: "10",
});

export const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    winston.format.printf(
      ({ timestamp, level, message }) =>
        `${timestamp} [${level.toUpperCase()}] ${message}`
    )
  ),
  transports: [
    fileTransport,
    new winston.transports.Console(),
  ],
});