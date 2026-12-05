"use client";

import { RefreshCw } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { RESEND_COOLDOWN_SECONDS } from "../constants";
import { useResendCooldown } from "../model/useResendCooldown";

function formatTime(seconds: number): string {
	const minutes = Math.floor(seconds / 60);
	return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

type ResendResetLinkProps = {
	onResend: (onSent: () => void) => void;
	isPending: boolean;
};

/** Reenviar con cooldown de 45s (mismo comportamiento que ResendVerification). */
export function ResendResetLink({ onResend, isPending }: ResendResetLinkProps) {
	const { remaining, canResend, restart } = useResendCooldown(RESEND_COOLDOWN_SECONDS);

	if (!canResend) {
		return (
			<span className="text-sm text-ink-3">
				Reenviar en <b className="text-ink-2">{formatTime(remaining)}</b>
			</span>
		);
	}

	return (
		<button
			type="button"
			onClick={() => onResend(restart)}
			disabled={isPending}
			className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-ink hover:text-brand disabled:opacity-50"
		>
			<RefreshCw size={13} strokeWidth={2.25} className={cn(isPending && "animate-spin")} />
			{isPending ? "Enviando…" : "Reenviar correo"}
		</button>
	);
}
