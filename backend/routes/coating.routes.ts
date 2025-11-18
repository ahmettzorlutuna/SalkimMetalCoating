import { Router } from 'express';
import { 
  createCoating, 
  getAllCoatings, 
  updateCoating, 
  deleteCoating 
} from '../controllers/coating.controller';
import { checkToken } from '../middleware/auth.middleware'; // DOĞRU: checkToken

const router: Router = Router();

// Tüm route'lar authentication gerektiriyor
router.post('/', checkToken, createCoating);
router.get('/', checkToken, getAllCoatings);
router.put('/:id', checkToken, updateCoating);
router.delete('/:id', checkToken, deleteCoating);

export default router;
