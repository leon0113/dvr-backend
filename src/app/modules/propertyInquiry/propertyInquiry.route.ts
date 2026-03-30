import express from 'express';
import { propertyInquiryController } from './propertyInquiry.controller';
import { verifyAdmin } from '../../../helpers/verifyAdmin';

const router = express.Router();

router.post('/',          propertyInquiryController.create);
router.get('/',           verifyAdmin, propertyInquiryController.getAll);
router.patch('/:id/read', verifyAdmin, propertyInquiryController.markAsRead);
router.delete('/:id',     verifyAdmin, propertyInquiryController.deleteOne);

export const propertyInquiryRoutes = router;
