import express from 'express';
import { exclusiveListingController } from './exclusiveListing.controller';
import { verifyAdmin } from '../../../helpers/verifyAdmin';

const router = express.Router();

// Public — any visitor can submit
router.post('/', exclusiveListingController.createRequest);

// Admin only
router.get('/', verifyAdmin, exclusiveListingController.getAllRequests);
router.patch('/:id/read', verifyAdmin, exclusiveListingController.markAsRead);
router.delete('/:id', verifyAdmin, exclusiveListingController.deleteRequest);

export const exclusiveListingRoutes = router;
