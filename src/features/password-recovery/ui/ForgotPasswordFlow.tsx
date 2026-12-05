"use client";

import { useForgotPasswordForm } from "../model/useForgotPasswordForm";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { ForgotPasswordSent } from "./ForgotPasswordSent";

/** Orquestador de /forgot-password: formulario → "revisa tu correo". */
export function ForgotPasswordFlow({ initialEmail }: { initialEmail: string }) {
	const { form, onValid, sentTo, resend, useOtherEmail, isPending } =
		useForgotPasswordForm(initialEmail);

	if (sentTo) {
		return (
			<ForgotPasswordSent
				email={sentTo}
				onResend={resend}
				onUseOtherEmail={useOtherEmail}
				isPending={isPending}
			/>
		);
	}

	return <ForgotPasswordForm form={form} onValid={onValid} isPending={isPending} />;
}
