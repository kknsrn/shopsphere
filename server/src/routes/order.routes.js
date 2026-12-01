import { Router } from 'express';
import * as c from '../controllers/order.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);
router.post('/', validate(c.orderSchema), c.createOrder);
router.get('/mine', c.myOrders);
router.get('/stats', authorize('admin'), c.stats);
router.get('/', authorize('admin'), c.allOrders);
router.get('/:id', c.getOrder);
router.patch('/:id/pay', c.payOrder);
router.patch('/:id/status', authorize('admin'), validate(c.statusSchema), c.updateStatus);

export default router;
