"use client";

import { useMutation } from "@tanstack/react-query";
import type { SupportRequestSent } from "@/entities/support";
import { apiFetch } from "@/shared/api/client";
import { notify } from "@/shared/lib/notify";
import { SUPPORT_API_URL } from "../constants";
import type { SupportRequestInput } from "./support-form-schema";

/**
 * Envía la solicitud de soporte. Sin invalidación de caché: no hay ninguna
 * query que dependa de esto. Feedback obligatorio (§7.2b).
 */
export function useSendSupportRequest() {
	return useMutation<SupportRequestSent, Error, SupportRequestInput>({
		mutationFn: async (input) => {
			const res = await apiFetch<SupportRequestSent>(SUPPORT_API_URL, {
				method: "POST",
				body: input,
			});
			if (!res.ok) throw new Error(res.error);
			return res.data;
		},
		onSuccess: () => {
			notify.success("Mensaje enviado. Te respondemos a tu correo.");
		},
		onError: (error) => {
			notify.error(error.message || "No se pudo enviar tu mensaje");
		},
	});
}
