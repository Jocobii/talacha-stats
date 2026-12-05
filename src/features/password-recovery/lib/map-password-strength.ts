import {
	PASSWORD_STRENGTH_LABELS,
	scorePasswordStrength,
	type PasswordScore,
} from "@/shared/lib/password-strength";

/** Mismos colores que el medidor de /register. */
const BAR_CLASS: Record<PasswordScore, string> = {
	0: "bg-line",
	1: "bg-rose",
	2: "bg-amber",
	3: "bg-blue",
	4: "bg-brand",
};

const LABEL_CLASS: Record<PasswordScore, string> = {
	0: "text-ink-3",
	1: "text-rose",
	2: "text-amber",
	3: "text-blue",
	4: "text-brand",
};

export const STRENGTH_BAR_COUNT = 4;

export type PasswordStrengthView = {
	isVisible: boolean;
	score: PasswordScore;
	label: string;
	/** Clase por barra (STRENGTH_BAR_COUNT barras): encendida o apagada. */
	barClassNames: string[];
	labelClassName: string;
};

export function mapPasswordStrength(password: string): PasswordStrengthView {
	const score = scorePasswordStrength(password);
	const barClassNames = Array.from({ length: STRENGTH_BAR_COUNT }, (_, index) =>
		index < score ? BAR_CLASS[score] : BAR_CLASS[0],
	);
	return {
		isVisible: password.length > 0,
		score,
		label: PASSWORD_STRENGTH_LABELS[score],
		barClassNames,
		labelClassName: LABEL_CLASS[score],
	};
}
