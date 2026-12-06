/**
 * app/(public)/org/[slug]/[leagueSlug]/MatchdayMatchCard.tsx
 *
 * Tarjeta de un partido dentro de la vista de jornada (extraído de
 * MatchdayPublicView.tsx en la Fase 9, docs/ORG-SITE-IMPLEMENTATION-PLAN.md
 * §15, para respetar el límite de 150 líneas/archivo — §3.5 AGENTS.md).
 */

import { Clock, MapPin } from "lucide-react";
import { TeamShield, Typography } from "@/shared/ui";
import type { PublicMatchday } from "@/entities/organization";

function fmtKickoff(kickoffAt: Date): string {
	return new Date(kickoffAt).toLocaleTimeString("es-MX", {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	});
}

export function MatchCard({ match }: { match: PublicMatchday["matches"][0] }) {
	return (
		<div className="bg-surface-2 border border-line rounded-xl p-3.5 flex flex-col gap-2.5">
			{/* Teams row */}
			<div className="flex items-center gap-3">
				{/* Home */}
				<div className="flex-1 flex items-center gap-2 min-w-0">
					<TeamShield
						teamId={match.homeTeamId}
						name={match.homeTeamName}
						color={match.homeTeamColor}
						size="sm"
					/>
					<Typography variant="bodySm" weight="semibold" truncate>
						{match.homeTeamName}
					</Typography>
				</div>

				{/* VS */}
				<span className="text-xs font-bold text-ink-3 shrink-0">vs</span>

				{/* Away */}
				<div className="flex-1 flex items-center gap-2 min-w-0 justify-end">
					<Typography variant="bodySm" weight="semibold" truncate className="text-right">
						{match.awayTeamName}
					</Typography>
					<TeamShield
						teamId={match.awayTeamId}
						name={match.awayTeamName}
						color={match.awayTeamColor}
						size="sm"
					/>
				</div>
			</div>

			{/* Meta row */}
			{(match.kickoffAt || match.venueName) && (
				<div className="flex items-center gap-3 flex-wrap">
					{match.kickoffAt && (
						<span className="flex items-center gap-1 text-[11px] text-ink-3">
							<Clock size={11} className="shrink-0" />
							{fmtKickoff(new Date(match.kickoffAt))}
						</span>
					)}
					{match.venueName && (
						<span className="flex items-center gap-1 text-[11px] text-ink-3">
							<MapPin size={11} className="shrink-0" />
							{match.venueName}
						</span>
					)}
				</div>
			)}
		</div>
	);
}
