/**
 * Validation Schemas - Input validation with Zod
 */
import { z } from 'zod';

// ════════════════════════════════════════════════════════════
// AUTH SCHEMAS
// ════════════════════════════════════════════════════════════

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  accountType: z.enum(['club', 'team']),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

// ════════════════════════════════════════════════════════════
// CLUB SCHEMAS
// ════════════════════════════════════════════════════════════

export const CreateClubSchema = z.object({
  name: z.string().min(2, 'Club name must be at least 2 characters'),
  website: z.string().url().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const UpdateClubSchema = CreateClubSchema.partial();

export type CreateClubInput = z.infer<typeof CreateClubSchema>;
export type UpdateClubInput = z.infer<typeof UpdateClubSchema>;

// ════════════════════════════════════════════════════════════
// TEAM SCHEMAS
// ════════════════════════════════════════════════════════════

export const CreateTeamSchema = z.object({
  clubId: z.string().uuid(),
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  colorPrimary: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  colorSecondary: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
});

export const UpdateTeamSchema = z.object({
  name: z.string().min(2).optional(),
  colorPrimary: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
  colorSecondary: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
});

export type CreateTeamInput = z.infer<typeof CreateTeamSchema>;
export type UpdateTeamInput = z.infer<typeof UpdateTeamSchema>;

// ════════════════════════════════════════════════════════════
// TEAM MEMBER SCHEMAS
// ════════════════════════════════════════════════════════════

export const AddTeamMemberSchema = z.object({
  teamId: z.string().uuid(),
  userId: z.string(),
  shirtNumber: z.number().min(0).max(99).optional(),
  position: z.enum(['goalkeeper', 'defender', 'midfielder', 'forward']).optional(),
  role: z.enum(['player', 'coach', 'captain']).optional(),
});

export const UpdateTeamMemberSchema = z.object({
  shirtNumber: z.number().min(0).max(99).optional(),
  position: z.enum(['goalkeeper', 'defender', 'midfielder', 'forward']).optional(),
  role: z.enum(['player', 'coach', 'captain']).optional(),
});

export type AddTeamMemberInput = z.infer<typeof AddTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof UpdateTeamMemberSchema>;

// ════════════════════════════════════════════════════════════
// EVENT SCHEMAS
// ════════════════════════════════════════════════════════════

export const CreateEventSchema = z.object({
  teamId: z.string().uuid(),
  type: z.enum(['match', 'training']),
  title: z.string().min(2, 'Title must be at least 2 characters'),
  eventDate: z.string().datetime(),
  location: z.string().optional(),
  opponent: z.string().optional(),
});

export const UpdateEventSchema = z.object({
  title: z.string().min(2).optional(),
  eventDate: z.string().datetime().optional(),
  location: z.string().optional(),
  opponent: z.string().optional(),
  status: z.enum(['upcoming', 'completed', 'cancelled']).optional(),
});

export type CreateEventInput = z.infer<typeof CreateEventSchema>;
export type UpdateEventInput = z.infer<typeof UpdateEventSchema>;

// ════════════════════════════════════════════════════════════
// AVAILABILITY SCHEMAS
// ════════════════════════════════════════════════════════════

export const SetAvailabilitySchema = z.object({
  eventId: z.string().uuid(),
  userId: z.string(),
  availability: z.enum(['dispo', 'pas_dispo', 'incertain']),
  absenceReason: z.string().optional(),
});

export type SetAvailabilityInput = z.infer<typeof SetAvailabilitySchema>;

// ════════════════════════════════════════════════════════════
// MATCH STATS SCHEMAS
// ════════════════════════════════════════════════════════════

export const CreateMatchStatsSchema = z.object({
  eventId: z.string().uuid(),
  playerId: z.string(),
  goals: z.number().min(0).optional(),
  assists: z.number().min(0).optional(),
  yellowCards: z.number().min(0).max(2).optional(),
  rating: z.number().min(1).max(10).optional(),
});

export type CreateMatchStatsInput = z.infer<typeof CreateMatchStatsSchema>;

// ════════════════════════════════════════════════════════════
// LICENSE SCHEMAS
// ════════════════════════════════════════════════════════════

export const CreateLicenseSchema = z.object({
  clubId: z.string().uuid(),
  playerId: z.string(),
  licenseNumber: z.string(),
  category: z.enum(['youth', 'senior', 'veterain']).optional(),
  expiresAt: z.string().date(),
});

export type CreateLicenseInput = z.infer<typeof CreateLicenseSchema>;

// ════════════════════════════════════════════════════════════
// VALIDATION MIDDLEWARE
// ════════════════════════════════════════════════════════════

export function validateRequest<T>(schema: z.ZodSchema<T>) {
  return (req: any, res: any, next: any) => {
    try {
      const validated = schema.parse(req.body);
      req.validated = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation error',
          issues: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }
      next(error);
    }
  };
}
