import { Router } from 'express';
import { 
  getAllUsers, 
  createUser, 
  updateUser, 
  deleteUser 
} from '../controllers/user.controller';
import { checkToken } from '../middleware/auth.middleware';

const router: Router = Router();

// Tüm route'lar authentication ve admin yetkisi gerektiriyor
router.get('/', checkToken, getAllUsers);
router.post('/', checkToken, createUser);
router.put('/:id', checkToken, updateUser);
router.delete('/:id', checkToken, deleteUser);

export default router;
