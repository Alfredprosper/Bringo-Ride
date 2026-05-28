import { z } from 'zod';

// Regex for international phone numbers, supporting country codes like +232
const phoneRegex = /^\+?[1-9]\d{1,14}$/;

export const sendOtpValidator = z.object({
  phone: z.string().regex(phoneRegex, {
    message: 'Invalid phone number format. Must follow E.164 standard (e.g., +23277123456).',
  }),
  role: z.enum(['rider', 'driver'], {
    message: 'Role is required and must be either rider or driver.',
  }),
});

export const verifyOtpValidator = z.object({
  phone: z.string().regex(phoneRegex, {
    message: 'Invalid phone number format.',
  }),
  otpCode: z.string().length(6, {
    message: 'OTP Code must be exactly 6 characters.',
  }),
  role: z.enum(['rider', 'driver']),
});

export const signupValidator = z.object({
  phone: z.string().regex(phoneRegex, {
    message: 'Invalid phone number format.',
  }),
  name: z.string().min(2, {
    message: 'Name must be at least 2 charaters long.',
  }),
  email: z.string().email({
    message: 'Must be a valid email address.',
  }),
  role: z.enum(['rider', 'driver']),
  
  // Driver specific optional registration parameters
  vehicleModel: z.string().optional(),
  vehiclePlate: z.string().optional(),
  vehicleType: z.enum(['boda', 'standard', 'comfort']).optional(),
}).refine((data) => {
  // If role is driver, vehicle info holds higher priority
  if (data.role === 'driver') {
    return !!data.vehicleModel && !!data.vehiclePlate && !!data.vehicleType;
  }
  return true;
}, {
  message: 'Driver profile requires vehicleModel, vehiclePlate, and vehicleType.',
  path: ['vehicleModel'],
});

export type SendOtpInput = z.infer<typeof sendOtpValidator>;
export type VerifyOtpInput = z.infer<typeof verifyOtpValidator>;
export type SignupInput = z.infer<typeof signupValidator>;
