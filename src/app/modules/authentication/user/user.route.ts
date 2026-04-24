import express from 'express';
import { authController } from './user.controller';

const router = express.Router();

router.post('/login', authController.loginUser);
router.post('/signup', authController.signupUser);
router.post('/logout', authController.logoutUser);
router.get('/users', authController.listUsers);

export const authRoutes = router;
