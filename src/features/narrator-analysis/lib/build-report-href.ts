import type { ReportTab, Side } from "../types";

type HrefOptions = { editing?: boolean; vista?: ReportTab; yo?: Side };

/**
 * Arma el URL compartible del reporte: `${basePath}?a=&b=` (+ `vista`/`yo` del reporte y `editar=1` para volver
 * al selector con los equipos ya elegidos). PURO.
 */
export function buildReportHref(
	basePath: string,
	teamA: string,
	teamB: string,
	options: HrefOptions = {},
): string {
	const params = new URLSearchParams();
	if (teamA) params.set("a", teamA);
	if (teamB) params.set("b", teamB);
	if (options.vista) params.set("vista", options.vista);
	if (options.yo === "b") params.set("yo", "b");
	if (options.editing) params.set("editar", "1");
	const qs = params.toString();
	return qs ? `${basePath}?${qs}` : basePath;
}
