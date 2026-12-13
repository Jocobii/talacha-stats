/**
 * GET /api/narrator/export?format=pdf|png&org={slug}&league={leagueSlug}&a={teamId}&b={teamId}
 *
 * Genera y devuelve el análisis pre-partido como archivo descargable.
 * - format=pdf → application/pdf  (pdfkit)
 * - format=png → image/png        (next/og ImageResponse + satori)
 *
 * La liga se identifica por org + slug y se valida con `getPublicLeague`: desde el
 * sitio de una org no se puede exportar el análisis de una liga de otra.
 */

import { z } from "zod";
import { ImageResponse } from "next/og";
import { getPublicLeague } from "@/entities/organization";
import { getMatchupAnalysis } from "@/features/narrator-analysis/lib/get-matchup-analysis";
import { buildNarratorPdf } from "@/features/narrator-analysis/export-pdf";
import { buildNarratorPngElement } from "@/features/narrator-analysis/export-png";
import { parseQueryParams } from "@/shared/lib/query-filters";
import { apiError } from "@/types";

export const runtime = "nodejs"; // necesario para pdfkit y pg

const ExportQuerySchema = z.object({
	format: z.enum(["pdf", "png"]).default("pdf"),
	org: z.string().min(1).max(100),
	league: z.string().min(1).max(100),
	a: z.string().uuid(),
	b: z.string().uuid(),
});

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const parsed = parseQueryParams(searchParams, ExportQuerySchema);
	if (!parsed.success) return apiError("Se requieren org, league, a y b válidos", 400);
	const { format, org, league: leagueSlug, a, b } = parsed.data;

	if (a === b) return apiError("Los dos equipos deben ser diferentes", 400);

	const result = await getPublicLeague(org, leagueSlug);
	if (!result) return apiError("No se encontraron los equipos o la liga", 404);

	const analysis = await getMatchupAnalysis(result.league.id, a, b);
	if (!analysis) return apiError("No se encontraron los equipos o la liga", 404);

	const filename = `${analysis.teamA.team.name}_vs_${analysis.teamB.team.name}`
		.replace(/\s+/g, "_")
		.replace(/[^a-zA-Z0-9_\-]/g, "");

	if (format === "pdf") {
		const buffer = await buildNarratorPdf(analysis);
		return new Response(new Uint8Array(buffer), {
			headers: {
				"Content-Type": "application/pdf",
				"Content-Disposition": `attachment; filename="${filename}.pdf"`,
			},
		});
	}

	return new ImageResponse(buildNarratorPngElement(analysis), {
		width: 800,
		height: 1900,
		headers: {
			"Content-Disposition": `attachment; filename="${filename}.png"`,
		},
	});
}
