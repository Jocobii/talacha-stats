import { titleCase } from "./normalize";

/**
 * "Liga corta" = lo que hay antes de " — " en el nombre completo de la liga
 * (convención de features/org-hub/stories.ts); sin separador, el nombre completo.
 */
export function shortLeagueName(leagueName: string): string {
	const [short] = leagueName.split(" — ");
	return titleCase(short);
}
