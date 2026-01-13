import { Request, Response } from 'express';
import { body, param } from 'express-validator';
import userService from '../services/userService';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validation';

export const createUserValidators = validate([
  body('email').isEmail().normalizeEmail(),
  body('fullName').isLength({ min: 2 }).withMessage('fullName is required'),
]);

export const getByIdValidators = validate([param('id').isInt({ gt: 0 }).toInt()]);

export const createUser = asyncHandler(async (req: Request, res: Response): Promise<Response> => {
  const user = await userService.createUser({
    email: req.body.email,
    fullName: req.body.fullName,
  });

  return res.status(201).json({ success: true, data: { user } });
});

export const listUsers = asyncHandler(async (_req: Request, res: Response): Promise<Response> => {
  const users = await userService.listUsers();
  return res.json({ success: true, data: { users } });
});

export const getUser = asyncHandler(async (req: Request, res: Response): Promise<Response> => {
  const user = await userService.getUserById(Number(req.params.id));
  return res.json({ success: true, data: { user } });
});

export default {
  createUser,
  listUsers,
  getUser,
  validators: {
    create: createUserValidators,
    getById: getByIdValidators,
  },
};
