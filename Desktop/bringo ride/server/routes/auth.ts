import { Router } from 'express';
import { sendOtp, verifyOtp, register } from '../controllers/auth';

const router = Router();

// Route declarations matching API spec
router.post('/otp/send', sendOtp);
router.post('/otp/verify', verifyOtp);
router.post('/register', register);

export default router;
