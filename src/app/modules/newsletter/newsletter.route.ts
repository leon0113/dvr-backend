import express from 'express';
import { newsletterController } from './newsletter.controller';
import { verifyAdmin } from '../../../helpers/verifyAdmin';

const router = express.Router();

router.post('/',         newsletterController.subscribe);
router.get('/',          verifyAdmin, newsletterController.getAll);
router.patch('/:id/read', verifyAdmin, newsletterController.markAsRead);
router.delete('/:id',    verifyAdmin, newsletterController.deleteOne);

export const newsletterRoutes = router;
