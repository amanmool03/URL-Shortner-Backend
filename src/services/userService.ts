import { createError } from '../middleware/errorHandler';
import database from '../config/database';
import { CreateUserInput, User } from '../models/User';

const mapRow = (row: {
  id: number;
  email: string;
  full_name: string;
  created_at: Date;
}): User => {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    createdAt: row.created_at,
  };
};

export const createUser = async (payload: CreateUserInput): Promise<User> => {
  const existing = await database.query('SELECT id FROM users WHERE email = $1', [payload.email]);
  if (existing.rowCount && existing.rowCount > 0) {
    throw createError('User with this email already exists', 409);
  }

  const result = await database.query(
    `INSERT INTO users (email, full_name) VALUES ($1, $2) RETURNING id, email, full_name, created_at`,
    [payload.email, payload.fullName]
  );

  return mapRow(result.rows[0] as {
    id: number;
    email: string;
    full_name: string;
    created_at: Date;
  });
};

export const listUsers = async (): Promise<User[]> => {
  const result = await database.query(
    `SELECT id, email, full_name, created_at FROM users ORDER BY created_at DESC`
  );
  return result.rows.map(row =>
    mapRow(row as {
      id: number;
      email: string;
      full_name: string;
      created_at: Date;
    })
  );
};

export const getUserById = async (id: number): Promise<User> => {
  const result = await database.query(
    `SELECT id, email, full_name, created_at FROM users WHERE id = $1`,
    [id]
  );

  if (result.rowCount === 0) {
    throw createError('User not found', 404);
  }

  return mapRow(result.rows[0] as {
    id: number;
    email: string;
    full_name: string;
    created_at: Date;
  });
};

export default {
  createUser,
  listUsers,
  getUserById,
};
