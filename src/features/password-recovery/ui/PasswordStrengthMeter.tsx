import { Inline, Stack } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { PasswordStrengthView } from "../lib/map-password-strength";

/** Barras de fuerza de contraseña (mismo look que /register). Componente tonto. */
export function PasswordStrengthMeter({ strength }: { strength: PasswordStrengthView }) {
	if (!strength.isVisible) return null;

	return (
		<Stack gap="xs" className="-mt-2" aria-live="polite">
			<Inline gap="xs">
				{strength.barClassNames.map((barClassName, index) => (
					<i
						key={index}
						className={cn("h-1 flex-1 rounded-full transition-colors", barClassName)}
					/>
				))}
			</Inline>
			<span
				className={cn("font-mono text-[10.5px] uppercase tracking-wider", strength.labelClassName)}
			>
				{strength.label}
			</span>
		</Stack>
	);
}
