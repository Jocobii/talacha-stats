import { z } from "zod";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../constants";

/**
 * Schemas únicos de recuperación de contraseña (AGENTS.md §7.2): los usan los
 * formularios vía `zodResolver` y los routes vía `safeParse`. Client-safe.
 */

export const ForgotPasswordSchema = z.object({
	email: z.string().trim().toLowerCase().email("Escribe un correo válido"),
});

const NewPasswordSchema = z
	.string()
	.min(PASSWORD_MIN_LENGTH, `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`)
	.max(PASSWORD_MAX_LENGTH, `Máximo ${PASSWORD_MAX_LENGTH} caracteres`);

/** Body de POST /api/auth/reset-password. El token viaja en cookie httpOnly, no aquí. */
export const ResetPasswordSchema = z.object({
	password: NewPasswordSchema,
});

/** Formulario: igual que el body + confirmación (solo vive en el cliente). */
export const ResetPasswordFormSchema = ResetPasswordSchema.extend({
	confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
	message: "Las contraseñas no coinciden",
	path: ["confirmPassword"],
});

export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof ResetPasswordFormSchema>;
