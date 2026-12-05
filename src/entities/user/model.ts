/**
 * entities/user/model.ts
 * Tipos del dominio para usuarios del panel admin.
 *
 * Roles:
 *  - "owner"     -> superadmin, ve y edita todo sin restriccion
 *  - "organizer" -> solo gestiona las ligas de su organizacion
 *  - "player"    -> reservado para el futuro acceso de jugadores
 */
import { z } from "zod";

export type UserRole = "owner" | "organizer";

export type UserPublic = {
	id: string;
	email: string;
	name: string;
	role: UserRole;
	active: boolean;
	emailVerified: boolean;
	organizationId: string | null;
	createdAt: Date;
};

// -- Schemas Zod --------------------------------------------------------------

export const CreateUserSchema = z.object({
	email: z.string().email("Email invalido").toLowerCase(),
	password: z.string().min(8, "Minimo 8 caracteres"),
	name: z.string().min(2).max(80),
	role: z.enum(["owner", "organizer"]).default("organizer"),
});

export const UpdateUserSchema = z.object({
	name: z.string().min(2).max(80).optional(),
	role: z.enum(["owner", "organizer"]).optional(),
	active: z.boolean().optional(),
	password: z.string().min(8).optional(),
});

export const LoginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(1),
	remember: z.boolean().default(true),
});

export const RegisterSchema = z.object({
	name: z.string().min(2, "Minimo 2 caracteres").max(80),
	email: z.string().email("Email invalido").toLowerCase(),
	password: z.string().min(8, "Minimo 8 caracteres"),
});

export const ResendVerificationSchema = z.object({
	email: z.string().email("Email invalido").toLowerCase(),
});

// -- Recuperacion de contrasena (contratos de respuesta, AGENTS.md §7.4) -------

/** POST /api/auth/forgot-password — respuesta neutra, exista o no la cuenta. */
export type PasswordResetRequestedResponse = { email: string };

/** POST /api/auth/reset-password — la cookie de sesion viaja en Set-Cookie. */
export type PasswordResetCompletedResponse = { redirect: string };

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type ResendVerificationInput = z.infer<typeof ResendVerificationSchema>;
