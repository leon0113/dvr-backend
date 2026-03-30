import express from 'express';
import { propertiesController } from './properties.controller';

const router = express.Router();

router.get('/',               propertiesController.getProperties);
router.get('/:listingKey',    propertiesController.getPropertyByKey);

export const propertiesRoutes = router;
