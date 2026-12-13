import type { ZodError } from "zod";
import type { OrgContactFieldErrors, OrgContactFieldName } from "../types";

/** Un mensaje por campo (el primero que reporte Zod). */
export function collectFieldErrors(error: ZodError): OrgContactFieldErrors {
	const errors: OrgContactFieldErrors = {};
	for (const issue of error.issues) {
		const field = issue.path[0] as OrgContactFieldName | undefined;
		if (field && !errors[field]) errors[field] = issue.message;
	}
	return errors;
}
