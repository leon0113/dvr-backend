import express from 'express';
import { authController } from './user.controller';

const router = express.Router();

router.post('/login', authController.loginUser);
router.post('/logout', authController.logoutUser);

export const authRoutes = router;
