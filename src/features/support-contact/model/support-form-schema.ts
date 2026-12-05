import { z } from "zod";
import {
	SUPPORT_FROM_MAX_LENGTH,
	SUPPORT_MESSAGE_MAX_LENGTH,
	SUPPORT_MESSAGE_MIN_LENGTH,
	SUPPORT_TOPICS,
} from "../constants";

/**
 * Schema único del formulario de soporte (§7.2): lo usa el form vía
 * `zodResolver` y el route `POST /api/support` vía `safeParse`. Client-safe —
 * sin imports de `@/db`.
 */
export const SupportRequestSchema = z.object({
	topic: z.enum(SUPPORT_TOPICS, { error: "Elige un tema" }),
	message: z
		.string()
		.trim()
		.min(
			SUPPORT_MESSAGE_MIN_LENGTH,
			`Cuéntanos un poco más (mínimo ${SUPPORT_MESSAGE_MIN_LENGTH} caracteres).`,
		)
		.max(SUPPORT_MESSAGE_MAX_LENGTH, `Máximo ${SUPPORT_MESSAGE_MAX_LENGTH} caracteres.`),
	/** Pantalla de origen. El server la vuelve a validar (solo rutas /admin). */
	fromPath: z.string().max(SUPPORT_FROM_MAX_LENGTH).optional(),
});

export type SupportRequestInput = z.infer<typeof SupportRequestSchema>;
