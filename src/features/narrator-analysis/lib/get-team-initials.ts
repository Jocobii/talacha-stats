const MAX_INITIALS = 2;

/** Iniciales para el escudo placeholder: "tecos fc" → "TF"; una palabra → sus 2 primeras letras. */
export function getTeamInitials(name: string): string {
	const words = name.trim().split(/\s+/).filter(Boolean);
	if (words.length === 0) return "?";
	if (words.length === 1) return words[0].slice(0, MAX_INITIALS).toUpperCase();
	return words
		.slice(0, MAX_INITIALS)
		.map((w) => w[0])
		.join("")
		.toUpperCase();
}
