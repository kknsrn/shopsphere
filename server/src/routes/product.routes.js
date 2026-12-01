import { Router } from 'express';
import * as c from '../controllers/product.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.get('/', c.listProducts);
router.get('/categories', c.listCategories);
router.get('/:id', c.getProduct);
router.post('/', protect, authorize('admin'), validate(c.productSchema), c.createProduct);
router.put('/:id', protect, authorize('admin'), validate(c.productSchema), c.updateProduct);
router.delete('/:id', protect, authorize('admin'), c.deleteProduct);
router.post('/:id/reviews', protect, validate(c.reviewSchema), c.addReview);

export default router;
