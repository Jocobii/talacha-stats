/**
 * features/site-services/model/service-schema.ts
 *
 * Contrato de un servicio. Client-safe (sin DB): el formulario lo usa para mostrar
 * errores y el servidor lo vuelve a correr como autoridad.
 * Entrada: textos ("" = vacío). Salida: normalizado (null = vacío).
 */

import { z } from "zod";
import { SERVICE_ICON_IDS } from "@/shared/site-services/icons";
import { SERVICE_LIMITS } from "../constants";

function optionalText(max: number) {
	return z
		.string()
		.trim()
		.max(max, `Máximo ${max} caracteres.`)
		.transform((raw) => (raw === "" ? null : raw));
}

export const ServiceFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(2, "Escribe al menos 2 caracteres.")
		.max(SERVICE_LIMITS.title, `Máximo ${SERVICE_LIMITS.title} caracteres.`),
	description: optionalText(SERVICE_LIMITS.description),
	icon: z.enum(SERVICE_ICON_IDS, { message: "Elige un ícono." }),
	priceLabel: optionalText(SERVICE_LIMITS.priceLabel),
	isActive: z.boolean(),
});
