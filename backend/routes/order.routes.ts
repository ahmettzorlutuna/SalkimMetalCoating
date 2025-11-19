import express from 'express';
import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder
} from '../controllers/order.controller';
import { checkToken } from '../middleware/auth.middleware';

const router = express.Router();

// Tüm route'lar auth gerektirir
router.use(checkToken);

// POST /api/orders - Yeni sipariş oluştur
router.post('/', createOrder);

// GET /api/orders - Tüm siparişleri listele
router.get('/', getAllOrders);

// GET /api/orders/:id - Sipariş detayı + çuvalları
router.get('/:id', getOrderById);

// PUT /api/orders/:id - Sipariş güncelle
router.put('/:id', updateOrder);

// DELETE /api/orders/:id - Sipariş sil
router.delete('/:id', deleteOrder);

export default router;
