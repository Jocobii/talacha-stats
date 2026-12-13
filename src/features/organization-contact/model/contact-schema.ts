/**
 * features/organization-contact/model/contact-schema.ts
 *
 * Contrato del contacto público. Client-safe (sin imports de DB): el formulario
 * lo usa para mostrar errores y el servidor lo vuelve a correr como autoridad.
 * Entrada: textos ("" = vacío). Salida: valores normalizados (null = vacío).
 */

import { z } from "zod";
import { normalizeMxPhone } from "@/shared/lib/phone";
import { CONTACT_HOSTS, CONTACT_LIMITS } from "../constants";
import { parseHostUrl } from "../lib/parse-host-url";

const phone = z
	.string()
	.trim()
	.transform((raw, ctx) => {
		if (raw === "") return null;
		const normalized = normalizeMxPhone(raw);
		if (normalized) return normalized;
		ctx.addIssue({
			code: "custom",
			message: "Escribe un número de 10 dígitos (ej. 664 123 4567).",
		});
		return z.NEVER;
	});

const email = z
	.string()
	.trim()
	.toLowerCase()
	.max(CONTACT_LIMITS.email, "Correo demasiado largo.")
	.transform((raw, ctx) => {
		if (raw === "") return null;
		if (z.email().safeParse(raw).success) return raw;
		ctx.addIssue({ code: "custom", message: "Escribe un correo válido." });
		return z.NEVER;
	});

function socialUrl(label: string, hosts: readonly string[]) {
	return z
		.string()
		.trim()
		.max(CONTACT_LIMITS.url, "Enlace demasiado largo.")
		.transform((raw, ctx) => {
			if (raw === "") return null;
			const url = parseHostUrl(raw, hosts);
			if (url) return url;
			ctx.addIssue({ code: "custom", message: `Pega el enlace completo de ${label} (https://…).` });
			return z.NEVER;
		});
}

function shortText(max: number) {
	return z
		.string()
		.trim()
		.max(max, `Máximo ${max} caracteres.`)
		.transform((raw) => (raw === "" ? null : raw));
}

export const ContactFormSchema = z.object({
	whatsapp: phone,
	phone,
	email,
	facebookUrl: socialUrl("tu página de Facebook", CONTACT_HOSTS.facebook),
	instagramUrl: socialUrl("tu perfil de Instagram", CONTACT_HOSTS.instagram),
	tiktokUrl: socialUrl("tu perfil de TikTok", CONTACT_HOSTS.tiktok),
	mapsUrl: socialUrl("Google Maps", CONTACT_HOSTS.maps),
	about: shortText(CONTACT_LIMITS.about),
	businessHours: shortText(CONTACT_LIMITS.businessHours),
});
