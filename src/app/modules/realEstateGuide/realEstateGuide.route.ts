import express from 'express';
import { realEstateGuideController } from './realEstateGuide.controller';
import { verifyAdmin } from '../../../helpers/verifyAdmin';

const router = express.Router();

router.post('/', realEstateGuideController.createRequest);

router.get('/', verifyAdmin, realEstateGuideController.getAllRequests);
router.patch('/:id/read', verifyAdmin, realEstateGuideController.markAsRead);
router.delete('/:id', verifyAdmin, realEstateGuideController.deleteRequest);

export const realEstateGuideRoutes = router;
