import { Response } from "express";

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
  meta?: unknown
): void => {
  res.status(statusCode).json({
    success: true,
    message,
    data: data ?? null,
    meta: meta ?? null
  });
};
