import express from 'express';
import usersControllers from '../controllers/user.controllers.js';
import requireAuth from '../../middleware/requireAuth.js';

const router = express.Router();

// Auth routes
router.post('/signup', usersControllers.signup);
router.post('/login', usersControllers.login);
router.post('/verify-mfa', usersControllers.verifyMfa);
router.post('/forgot-password', usersControllers.forgotPassword);
router.post('/reset-password', usersControllers.resetPassword);
router.post('/toggle-mfa', requireAuth, usersControllers.toggleMfa);
router.post('/logout', usersControllers.logout);
router.get('/check-auth', requireAuth, usersControllers.checkAuth);

export default router;

