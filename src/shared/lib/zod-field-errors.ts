import type { ZodError } from "zod";

/** Un mensaje por campo (el primero que reporte Zod), indexado por el primer segmento del path. */
export function collectZodFieldErrors<Field extends string>(
	error: ZodError,
): Partial<Record<Field, string>> {
	const errors: Partial<Record<Field, string>> = {};
	for (const issue of error.issues) {
		const field = issue.path[0] as Field | undefined;
		if (field !== undefined && !errors[field]) errors[field] = issue.message;
	}
	return errors;
}
