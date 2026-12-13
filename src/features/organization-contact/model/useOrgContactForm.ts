"use client";

/**
 * features/organization-contact/model/useOrgContactForm.ts
 *
 * Estado del formulario de contacto. Sin react-hook-form (AGENTS.md §11) y sin
 * React Query: el dato inicial viene del Server Component y el servidor es la
 * autoridad (revalida con el mismo schema al guardar).
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/shared/api/client";
import { notify } from "@/shared/lib/notify";
import type { SaveStatus } from "@/shared/ui/SaveButton";
import { orgContactUrl } from "../constants";
import { collectFieldErrors } from "../lib/collect-field-errors";
import type { OrgContactFieldErrors, OrgContactFieldName, OrgContactFormValues } from "../types";
import { ContactFormSchema } from "./contact-schema";

export function useOrgContactForm(organizationId: string, initial: OrgContactFormValues) {
	const router = useRouter();
	const [values, setValues] = useState<OrgContactFormValues>(initial);
	const [errors, setErrors] = useState<OrgContactFieldErrors>({});
	const [status, setStatus] = useState<SaveStatus>("idle");
	const [serverError, setServerError] = useState<string | null>(null);

	function setField(name: OrgContactFieldName, value: string) {
		setValues((previous) => ({ ...previous, [name]: value }));
		setStatus("idle");
	}

	async function submit() {
		const parsed = ContactFormSchema.safeParse(values);
		if (!parsed.success) {
			setErrors(collectFieldErrors(parsed.error));
			return;
		}
		setErrors({});
		setStatus("pending");
		try {
			const result = await apiFetch<OrgContactFormValues>(orgContactUrl(organizationId), {
				method: "PUT",
				body: values,
			});
			if (!result.ok) {
				setServerError(result.error);
				setStatus("error");
				notify.error(result.error);
				return;
			}
			setValues(result.data);
			setStatus("success");
			notify.success("Contacto guardado.");
			router.refresh();
		} catch (networkError) {
			console.error("[useOrgContactForm]", networkError);
			setServerError("Error de red. Intenta de nuevo.");
			setStatus("error");
		}
	}

	return { values, errors, status, serverError, setField, submit };
}
