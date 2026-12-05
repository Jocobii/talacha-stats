"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ForgotPasswordSchema, type ForgotPasswordInput } from "./password-recovery-form-schema";
import { useRequestPasswordReset } from "./useRequestPasswordReset";

/**
 * Estado de /forgot-password: formulario → "revisa tu correo" → reenvío.
 * `sentTo` sale de la mutación (sin useState extra): si hay respuesta, ya se envió.
 */
export function useForgotPasswordForm(initialEmail: string) {
	const mutation = useRequestPasswordReset();
	const form = useForm<ForgotPasswordInput>({
		resolver: zodResolver(ForgotPasswordSchema),
		mode: "onSubmit",
		defaultValues: { email: initialEmail },
	});

	const sentTo = mutation.data?.email ?? null;

	function onValid(values: ForgotPasswordInput) {
		mutation.mutate(values);
	}

	function resend(onSent: () => void) {
		if (!sentTo) return;
		mutation.mutate({ email: sentTo }, { onSuccess: onSent });
	}

	return {
		form,
		onValid,
		sentTo,
		resend,
		useOtherEmail: mutation.reset,
		isPending: mutation.isPending,
	};
}
