/**
 * shared/lib/get-team-initials.ts
 *
 * Deriva 1-2 iniciales de un nombre de equipo para `TeamShield`/`Avatar`.
 * Ignora stopwords y sufijos de persona moral salvo que sean la única
 * palabra restante (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §5.1).
 */

const STOPWORDS = new Set(["de", "del", "la", "los", "las", "y"]);
const SUFFIXES = new Set(["fc", "cf", "f.c.", "c.f."]);

function normalizeWord(word: string): string {
	return word.toLowerCase().replace(/[.,]/g, "");
}

/**
 * "Tigres del Valle" → "TV" · "Unidos FC" → "UF" · "Real Otay" → "RO" ·
 * "Santos del Norte FC" → "SN" · "Rayos" → "RA" (una sola palabra → sus
 * primeras 2 letras).
 */
export function getTeamInitials(name: string): string {
	const words = name
		.trim()
		.split(/\s+/)
		.filter((word) => word.length > 0);

	if (words.length === 0) return "";
	if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

	const meaningful = words.filter((word) => {
		const normalized = normalizeWord(word);
		return !STOPWORDS.has(normalized) && !SUFFIXES.has(normalized);
	});

	// Si filtrar stopwords/sufijos deja 0 o 1 palabra, usa la lista original
	// para no perder información (ej. "La Liga" no debe colapsar a "L").
	const source = meaningful.length >= 2 ? meaningful : words;

	return source
		.slice(0, 2)
		.map((word) => word[0]!.toUpperCase())
		.join("");
}
