import express from 'express';
import { listingAlertController } from './listingAlert.controller';
import { verifyAdmin } from '../../../helpers/verifyAdmin';

const router = express.Router();

// Public — any visitor can subscribe
router.post('/', listingAlertController.createAlert);

// Admin only
router.get('/', verifyAdmin, listingAlertController.getAllAlerts);
router.patch('/:id/read', verifyAdmin, listingAlertController.markAsRead);
router.delete('/:id', verifyAdmin, listingAlertController.deleteAlert);

export const listingAlertRoutes = router;
