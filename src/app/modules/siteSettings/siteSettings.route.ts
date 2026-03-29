import express from 'express';
import { siteSettingsController } from './siteSettings.controller';
import { verifyAdmin } from '../../../helpers/verifyAdmin';

const router = express.Router();

router.get('/',   siteSettingsController.get);
router.patch('/', verifyAdmin, siteSettingsController.update);

export const siteSettingsRoutes = router;
