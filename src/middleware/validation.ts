import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { createError } from './errorHandler';

export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // concise validation failure
    throw createError('Validation failed', 400);
  };
};

export const sanitizeInput = (req: Request, _res: Response, next: NextFunction): void => {
  // Basic input sanitization
  if (req.body && typeof req.body === 'object') {
    Object.keys(req.body).forEach(key => {
      if (typeof (req.body as any)[key] === 'string') {
        (req.body as any)[key] = (req.body as any)[key].trim();
      }
    });
  }
  next();
};
