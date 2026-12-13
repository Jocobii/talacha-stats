/**
 * Lee `?vista=&yo=&editar=` del URL. Cualquier valor inválido, ausente o repetido
 * (Next entrega `string[]` si el parámetro aparece más de una vez) cae al default.
 */

import type { ReportParams } from "../types";

type RawParam = string | string[] | undefined;
type RawParams = { vista?: RawParam; yo?: RawParam; editar?: RawParam };

function first(value: RawParam): string | undefined {
	return Array.isArray(value) ? value[0] : value;
}

export function resolveReportParams(raw: RawParams): ReportParams {
	return {
		tab: first(raw.vista) === "tecnico" ? "tecnico" : "narrador",
		me: first(raw.yo) === "b" ? "b" : "a",
		editing: first(raw.editar) === "1",
	};
}
