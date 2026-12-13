import type { TeamOption } from "../types";

/** Minúsculas y sin acentos, para buscar "águilas" escribiendo "aguilas". */
function fold(text: string): string {
	return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** Filtra equipos por nombre (insensible a acentos y mayúsculas). Query vacío → todos. */
export function filterTeamOptions(teams: TeamOption[], query: string): TeamOption[] {
	const q = fold(query);
	if (!q) return teams;
	return teams.filter((t) => fold(t.name).includes(q));
}
