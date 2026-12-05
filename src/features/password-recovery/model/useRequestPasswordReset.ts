"use client";

import { useMutation } from "@tanstack/react-query";
import type { PasswordResetRequestedResponse } from "@/entities/user";
import { apiFetch } from "@/shared/api/client";
import { notify } from "@/shared/lib/notify";
import { FORGOT_PASSWORD_API_URL } from "../constants";
import type { ForgotPasswordInput } from "./password-recovery-form-schema";

/** Pide el enlace de recuperación. Sin caché que invalidar. Feedback obligatorio (§7.2b). */
export function useRequestPasswordReset() {
	return useMutation<PasswordResetRequestedResponse, Error, ForgotPasswordInput>({
		mutationFn: async (input) => {
			const res = await apiFetch<PasswordResetRequestedResponse>(FORGOT_PASSWORD_API_URL, {
				method: "POST",
				body: input,
			});
			if (!res.ok) throw new Error(res.error);
			return res.data;
		},
		onSuccess: () => {
			notify.success("Enlace enviado. Revisa tu correo.");
		},
		onError: (error) => {
			notify.error(error.message || "No se pudo enviar el enlace");
		},
	});
}
