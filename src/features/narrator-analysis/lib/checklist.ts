/**
 * features/narrator-analysis/lib/checklist.ts
 *
 * Helpers PUROS de "tachar lo ya dicho": llave de almacenamiento, id estable de cada
 * frase y (de)serialización de la lista de ids tachados.
 */

import type { MessageView } from "../types";

const STORAGE_PREFIX = "narrador";

/** Misma llave sin importar el orden A/B: el narrador no pierde lo tachado al invertir el cruce. */
export function checklistStorageKey(leagueId: string, teamA: string, teamB: string): string {
	return `${STORAGE_PREFIX}:${leagueId}:${[teamA, teamB].sort().join(":")}`;
}

/** Id estable de una frase: su llave + sus valores (ordenados). Cambia si cambian los datos. */
export function messageId(message: MessageView): string {
	const values = Object.keys(message.values)
		.sort()
		.map((k) => `${k}=${message.values[k]}`)
		.join("|");
	return `${message.key}|${values}`;
}

/** Lee la lista guardada; ante cualquier dato corrupto devuelve vacío. */
export function parseChecked(raw: string | null): string[] {
	if (!raw) return [];
	try {
		const parsed: unknown = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
	} catch {
		return [];
	}
}

export function toggleId(ids: readonly string[], id: string): string[] {
	return ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id];
}
