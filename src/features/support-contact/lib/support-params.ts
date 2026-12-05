import { z } from "zod";
import { SUPPORT_FROM_MAX_LENGTH, SUPPORT_TOPICS, type SupportTopicValue } from "../constants";
import type { SupportContext } from "../types";

const DEFAULT_TOPIC: SupportTopicValue = "general";
const DEFAULT_FROM_PATH = "/admin/soporte";

/**
 * Solo se aceptan rutas internas que empiecen con "/admin" — nada de URLs
 * absolutas ni protocolo-relativas ("//evil.com"), para que no se pueda meter
 * texto arbitrario al cuerpo del correo vía el parámetro `from`.
 */
const fromPathSchema = z
	.string()
	.max(SUPPORT_FROM_MAX_LENGTH)
	.refine((value) => value.startsWith("/admin") && !value.startsWith("//"), {
		message: "from debe ser una ruta interna de /admin",
	});

const topicSchema = z.enum(SUPPORT_TOPICS);

type RawSupportParams = {
	from?: string | string[] | null;
	topic?: string | string[] | null;
};

function firstValue(value?: string | string[] | null): string | undefined {
	return Array.isArray(value) ? value[0] : (value ?? undefined);
}

/**
 * Normaliza los `searchParams` de `/admin/soporte` a un `SupportContext`
 * seguro. Cualquier valor ausente, inválido o fuera de catálogo cae al
 * default — nunca se propaga texto no validado al mailto.
 */
export function parseSupportParams(raw: RawSupportParams): SupportContext {
	const fromCandidate = firstValue(raw.from);
	const topicCandidate = firstValue(raw.topic);

	const fromResult = fromCandidate ? fromPathSchema.safeParse(fromCandidate) : undefined;
	const topicResult = topicCandidate ? topicSchema.safeParse(topicCandidate) : undefined;

	return {
		fromPath: fromResult?.success ? fromResult.data : DEFAULT_FROM_PATH,
		topic: topicResult?.success ? topicResult.data : DEFAULT_TOPIC,
	};
}
