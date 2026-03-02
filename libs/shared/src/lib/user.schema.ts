import { z } from 'zod';

const baseUserSchema = z.object({
  id: z.number().optional(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.email('Invalid email'),
});

const adminSchema = baseUserSchema.extend({
  role: z.literal('admin'),
  phoneNumber: z.string().min(1, 'Phone number is required for admin'),
  birthDate: z.string().min(1, 'Birth date is required for admin'),
});

const editorSchema = baseUserSchema.extend({
  role: z.literal('editor'),
  phoneNumber: z.string().min(1, 'Phone number is required for editor'),
  birthDate: z.string().optional(),
});

const viewerSchema = baseUserSchema.extend({
  role: z.literal('viewer'),
  phoneNumber: z.string().optional(),
  birthDate: z.string().optional(),
});

export const userSchema = z.discriminatedUnion('role', [
  adminSchema,
  editorSchema,
  viewerSchema,
]);

export type CreateUserDto = z.infer<typeof userSchema>;
export type UserRole = 'admin' | 'editor' | 'viewer';
export interface User extends z.infer<typeof baseUserSchema> {
  id: number;
  role: UserRole;
  phoneNumber?: string;
  birthDate?: string;
}
