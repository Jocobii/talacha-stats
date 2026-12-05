"use client";

import Link from "next/link";
import { CheckCircle2, Mail } from "lucide-react";
import { Inline, Stack, Typography } from "@/shared/ui";
import { LOGIN_PATH, RESET_LINK_EXPIRES_LABEL } from "../constants";
import { RecoveryHeading } from "./RecoveryHeading";
import { ResendResetLink } from "./ResendResetLink";

type ForgotPasswordSentProps = {
	email: string;
	onResend: (onSent: () => void) => void;
	onUseOtherEmail: () => void;
	isPending: boolean;
};

const TIPS = [
	"Revisa tu bandeja de entrada y también la carpeta de spam.",
	`El enlace dura ${RESET_LINK_EXPIRES_LABEL} y solo sirve una vez.`,
];

/** Paso 2: "revisa tu correo". Mensaje neutro: no confirma si la cuenta existe. */
export function ForgotPasswordSent({
	email,
	onResend,
	onUseOtherEmail,
	isPending,
}: ForgotPasswordSentProps) {
	return (
		<Stack gap="lg" align="center">
			<RecoveryHeading icon={Mail} title="Revisa tu correo">
				Si hay una cuenta con este correo, ya te llegó un enlace para crear tu nueva contraseña.
			</RecoveryHeading>

			<Inline
				gap="sm"
				align="center"
				className="rounded-full border border-line bg-surface py-1.5 pl-3.5 pr-4 text-sm text-ink"
			>
				<span className="h-2 w-2 rounded-full bg-brand" />
				{email}
			</Inline>

			<Stack gap="md" className="w-full rounded-2xl border border-line bg-surface p-6">
				{TIPS.map((tip) => (
					<Inline key={tip} gap="sm" align="start">
						<CheckCircle2 size={20} strokeWidth={2} className="mt-0.5 shrink-0 text-brand-ink" />
						<Typography variant="bodySm" tone="ink-2">
							{tip}
						</Typography>
					</Inline>
				))}
			</Stack>

			<ResendResetLink onResend={onResend} isPending={isPending} />

			<Inline gap="md" justify="center" className="text-[13px]">
				<button
					type="button"
					onClick={onUseOtherEmail}
					className="font-medium text-ink-2 hover:text-ink"
				>
					Usar otro correo
				</button>
				<Link href={LOGIN_PATH} className="font-semibold text-brand-ink hover:text-brand-dim">
					Volver a iniciar sesión
				</Link>
			</Inline>
		</Stack>
	);
}
