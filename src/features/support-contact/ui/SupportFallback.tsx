"use client";

import { Check, Copy } from "lucide-react";
import { Button, Inline, Stack, Typography } from "@/shared/ui";
import { useCopySupportEmail } from "../model/useCopySupportEmail";

type SupportFallbackProps = {
	email: string;
	mailtoHref: string;
};

/** Alternativa al formulario: correo visible, copiarlo o abrir la app de correo. */
export function SupportFallback({ email, mailtoHref }: SupportFallbackProps) {
	const { copied, copy } = useCopySupportEmail(email);

	return (
		<Stack gap="xs">
			<Typography variant="caption" tone="ink-3" as="p">
				¿Prefieres tu correo? Escríbenos a
			</Typography>
			<Inline gap="sm" align="center" wrap>
				<a href={mailtoHref} className="text-sm font-semibold text-brand-ink hover:underline">
					{email}
				</a>
				<Button variant="ghost" size="sm" icon={copied ? Check : Copy} onClick={copy}>
					{copied ? "Copiado" : "Copiar"}
				</Button>
			</Inline>
		</Stack>
	);
}
