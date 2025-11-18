import { Router } from 'express';
import { 
  getAllDepartments,
  createDepartment, 
  updateDepartment, 
  deleteDepartment 
} from '../controllers/department.controller';
import { checkToken, isAdmin } from '../middleware/auth.middleware';

const router: Router = Router();

// Tüm kullanıcılar görebilir (dropdown için)
router.get('/', checkToken, getAllDepartments);

// Sadece admin işlemler yapabilir
router.post('/', checkToken, isAdmin, createDepartment);
router.put('/:id', checkToken, isAdmin, updateDepartment);
router.delete('/:id', checkToken, isAdmin, deleteDepartment);

export default router;
