import { Router } from 'express';
import userController from '../controllers/userController';

const router = Router();

router.get('/', userController.listUsers);
router.post('/', userController.validators.create, userController.createUser);
router.get('/:id', userController.validators.getById, userController.getUser);

export default router;

