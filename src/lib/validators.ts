import { z } from 'zod';

export const loginSchema = z.object({
    identifier: z.string().min(1, 'Badge ID or email is required'),
    password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});

export const incidentSchema = z.object({
    description: z.string().min(10, 'Describe the incident (min 10 characters)').max(2000),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
export type IncidentForm = z.infer<typeof incidentSchema>;
