import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodTypeAny } from 'zod';
import { AppError } from './error.middleware';

export function getParamId(req: Request): string {
  const raw = req.params.id;
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

export function validateObjectId(req: Request, _res: Response, next: NextFunction): void {
  const id = getParamId(req);
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    next(new AppError(400, 'Mã công việc không hợp lệ'));
    return;
  }
  next();
}

export function validateBody(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.flatten().fieldErrors;
      const firstMessage =
        result.error.issues[0]?.message ?? 'Dữ liệu gửi lên không hợp lệ';
      next(new AppError(400, firstMessage, details));
      return;
    }
    req.body = result.data;
    next();
  };
}

export function validateQuery(schema: ZodTypeAny) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      const details = result.error.flatten().fieldErrors;
      const firstMessage =
        result.error.issues[0]?.message ?? 'Tham số truy vấn không hợp lệ';
      next(new AppError(400, firstMessage, details));
      return;
    }
    res.locals.validatedQuery = result.data;
    next();
  };
}
