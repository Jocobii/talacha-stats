/**
 * features/org-site/ui/league/LeagueStandingsTable.tsx
 *
 * Tabla de posiciones de la página de liga, restyle Fase 7 (docs/ORG-SITE-
 * IMPLEMENTATION-PLAN.md §10.3.2): agrega leyenda de zonas ("Liguilla (1–6)
 * · Descenso (9–10)"), escudos (`TeamShield`) y las columnas GF/GC/DG que la
 * versión anterior no mostraba (los datos ya venían en `getLatestStandings`,
 * solo no se pintaban). Columnas completas en una sola plantilla, envueltas
 * en un contenedor con scroll horizontal en mobile en vez de dos plantillas
 * de grid distintas (§10.3.2 "mobile ... + scroll").
 *
 * Mantiene la barra lateral de color por zona (`tokens.leftBorder`) y la
 * etiqueta de inicio de zona que ya existía — ninguna de las dos es nueva.
 */

import { TeamShield } from "@/shared/ui";
import { findZone, getZoneTokens } from "@/shared/lib/zone-colors";
import type { PublicZone } from "@/entities/organization";

export type StandingsRow = {
	id: string;
	team: { id: string; name: string };
	played: number;
	wins: number;
	draws: number;
	losses: number;
	goalsFor: number;
	goalsAgainst: number;
	points: number;
};

const COLS = "grid-cols-[2rem_1fr_2.5rem_2.5rem_2.5rem_2.5rem_2.5rem_2.5rem_2.5rem_3rem]";

function ZonesLegend({ zones }: { zones: PublicZone[] }) {
	if (zones.length === 0) return null;
	return (
		<div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-[11px] text-ink-3">
			{zones.map((zone) => {
				const tokens = getZoneTokens(zone.color);
				return (
					<span key={zone.id} className="flex items-center gap-1.5">
						<span className={`w-1.5 h-1.5 rounded-full ${tokens.dot}`} />
						{zone.name} ({zone.fromPosition}–{zone.toPosition})
					</span>
				);
			})}
		</div>
	);
}

function HeaderRow() {
	const cells = ["#", "Equipo", "PJ", "G", "E", "P", "GF", "GC", "DG", "PTS"];
	return (
		<div className={`grid ${COLS} gap-1 px-3 py-2 border-b border-line min-w-[480px]`}>
			{cells.map((label, idx) => (
				<span
					key={label}
					className={`text-[10px] font-bold ${idx === 0 || idx > 1 ? "text-center" : ""} ${
						idx === cells.length - 1 ? "text-brand-ink text-right" : "text-ink-3"
					}`}
				>
					{label}
				</span>
			))}
		</div>
	);
}

export function LeagueStandingsTable({
	standings,
	zones,
}: {
	standings: StandingsRow[];
	zones: PublicZone[];
}) {
	return (
		<div className="bg-surface-2 border border-line rounded-2xl overflow-hidden">
			<ZonesLegend zones={zones} />
			<div className="overflow-x-auto">
				<HeaderRow />
				{standings.map((row, idx) => {
					const pos = idx + 1;
					const zone = findZone(zones, pos);
					const tokens = zone ? getZoneTokens(zone.color) : null;
					const isZoneFirstRow = zone !== null && pos === zone.fromPosition;
					const isTop3 = idx < 3;
					const goalDiff = row.goalsFor - row.goalsAgainst;

					return (
						<div key={row.id} className="min-w-[480px]">
							{isZoneFirstRow && tokens && zone && (
								<div
									className={`flex items-center gap-1.5 px-3 py-1 border-b border-line ${tokens.rowBg}`}
								>
									<span className={`w-1.5 h-1.5 rounded-full ${tokens.dot}`} />
									<span
										className={`text-[10px] font-bold uppercase tracking-wider ${tokens.badgeText}`}
									>
										{zone.name}
									</span>
								</div>
							)}
							<div
								className={`grid ${COLS} gap-1 px-3 py-2.5 border-b border-line last:border-0 border-l-4 items-center ${
									tokens
										? `${tokens.leftBorder} ${tokens.rowBg}`
										: `border-l-transparent ${isTop3 ? "bg-brand/4" : ""}`
								}`}
							>
								<span
									className={`font-display font-black text-sm text-center ${tokens ? tokens.badgeText : "text-ink-3"}`}
								>
									{pos}
								</span>
								<div className="flex items-center gap-2 min-w-0">
									<TeamShield teamId={row.team.id} name={row.team.name} color={null} size="xs" />
									<span
										className={`text-sm font-semibold truncate ${isTop3 && !zone ? "text-ink" : "text-ink-2"}`}
									>
										{row.team.name}
									</span>
								</div>
								<span className="text-xs text-ink-3 text-center">{row.played}</span>
								<span className="text-xs text-ink-3 text-center">{row.wins}</span>
								<span className="text-xs text-ink-3 text-center">{row.draws}</span>
								<span className="text-xs text-ink-3 text-center">{row.losses}</span>
								<span className="text-xs text-ink-3 text-center">{row.goalsFor}</span>
								<span className="text-xs text-ink-3 text-center">{row.goalsAgainst}</span>
								<span
									className={`text-xs text-center font-semibold ${goalDiff > 0 ? "text-brand-ink" : goalDiff < 0 ? "text-rose-400" : "text-ink-3"}`}
								>
									{goalDiff > 0 ? `+${goalDiff}` : goalDiff}
								</span>
								<span
									className={`text-sm font-black text-right ${isTop3 && !zone ? "text-brand-ink" : "text-ink"}`}
								>
									{row.points}
								</span>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
