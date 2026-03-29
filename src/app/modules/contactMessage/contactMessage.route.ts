import express from 'express';
import { contactMessageController } from './contactMessage.controller';
import { verifyAdmin } from '../../../helpers/verifyAdmin';

const router = express.Router();

router.post('/',          contactMessageController.create);
router.get('/',           verifyAdmin, contactMessageController.getAll);
router.patch('/:id/read', verifyAdmin, contactMessageController.markAsRead);
router.delete('/:id',     verifyAdmin, contactMessageController.deleteOne);

export const contactMessageRoutes = router;
