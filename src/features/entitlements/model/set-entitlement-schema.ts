/**
 * features/entitlements/model/set-entitlement-schema.ts
 *
 * Schema Zod ÚNICO de conceder/editar un módulo: valida el form (cliente) y el
 * API route (safeParse). Client-safe: solo `import type` de @/db (se borra al
 * compilar), así no arrastra el driver de la DB al bundle del cliente.
 */

import { z } from "zod";
import type { EntitlementEffectValue, EntitlementSource } from "@/db/schema";

export const ENTITLEMENT_EFFECT_OPTIONS = [
	"grant",
	"revoke",
] as const satisfies readonly EntitlementEffectValue[];
export const ENTITLEMENT_SOURCE_OPTIONS = [
	"manual",
	"pilot",
	"trial",
] as const satisfies readonly EntitlementSource[];

export const SetEntitlementSchema = z
	.object({
		effect: z.enum(ENTITLEMENT_EFFECT_OPTIONS, { error: "Efecto inválido" }),
		source: z.enum(ENTITLEMENT_SOURCE_OPTIONS, { error: "Origen inválido" }),
		startsAt: z.coerce.date().optional(), // default: ahora (lo pone la feature)
		endsAt: z.coerce.date().nullable(), // null = sin vencimiento
		note: z.string().trim().max(280, "La nota admite hasta 280 caracteres").nullable(),
	})
	.refine((v) => !v.endsAt || !v.startsAt || v.endsAt > v.startsAt, {
		message: "La fecha de fin debe ser posterior a la de inicio.",
		path: ["endsAt"],
	});

export type SetEntitlementInput = z.infer<typeof SetEntitlementSchema>;
