import { Router } from 'express';
import { query } from '../config/database';
const router = Router();

router.get('/users', async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, email, first_name AS "firstName", last_name AS "lastName", role, is_active AS "isActive" FROM users ORDER BY id'
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch users' } });
  }
});

export default router;
