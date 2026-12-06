"use client";

/**
 * app/(public)/org/[slug]/[leagueSlug]/MatchdayPublicView.tsx
 *
 * Vista pública de jornadas: selector de jornada + tarjetas de partidos.
 * Solo lectura. Restyle Fase 9 (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §15):
 * `MatchCard` ahora usa `TeamShield` en vez del badge de iniciales hecho a
 * mano (mismo primitivo que `UpcomingMatchCard` del home) — datos ya
 * disponibles en `PublicMatchInfo` (`homeTeamId`/`homeTeamColor`, etc.), sin
 * query nueva. `MatchCard`/`RecentlyUpdatedBanner` se partieron a archivos
 * propios para respetar el límite de 150 líneas (§3.5 AGENTS.md).
 */

import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PublicMatchday } from "@/entities/organization";
import { MatchCard } from "./MatchdayMatchCard";
import { RecentlyUpdatedBanner } from "./MatchdayUpdatedBanner";

type Props = {
	matchdays: PublicMatchday[];
};

/** Etiqueta de una jornada para el <select>: "J{n}" en fase regular, "Fase Final" en playoff. */
function matchdayLabel(md: PublicMatchday, t: ReturnType<typeof useTranslations>): string {
	return md.phase === "regular" ? `J${md.number}` : t("matchdayView.playoffPhase");
}

export default function MatchdayPublicView({ matchdays }: Props) {
	const t = useTranslations("org");
	// Por default se muestra la última jornada (la más reciente / la fase
	// actual), no la primera — matchdays ya viene ordenado de la fase
	// regular más antigua a la más nueva, con la fase final (si existe)
	// siempre al final sin importar su `number` sentinel (ver queries.ts).
	const [selectedIdx, setSelectedIdx] = useState(() => Math.max(matchdays.length - 1, 0));

	if (matchdays.length === 0) {
		return (
			<div className="bg-surface-2 border border-line rounded-2xl p-6 text-center text-ink-3 text-sm">
				{t("matchdayView.empty")}
			</div>
		);
	}

	const selected = matchdays[selectedIdx]!;

	return (
		<div className="flex flex-col gap-4">
			{/* Selector de jornada — un <select> nativo en vez de chips: en la
			    versión anterior los chips no daban scroll lateral en algunos
			    navegadores/dispositivos, dejando jornadas inalcanzables. */}
			<div className="relative">
				<select
					value={selectedIdx}
					onChange={(e) => setSelectedIdx(Number(e.target.value))}
					className="w-full appearance-none bg-surface-2 border border-line rounded-xl pl-3.5 pr-9 py-2.5 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-brand/30"
				>
					{matchdays.map((md, i) => (
						<option key={md.id} value={i}>
							{matchdayLabel(md, t)}
						</option>
					))}
				</select>
				<ChevronDown
					size={16}
					className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-3"
				/>
			</div>

			{/* Banner de actualización reciente */}
			{selected.recentlyUpdated && selected.lastConfirmedAt && (
				<RecentlyUpdatedBanner lastConfirmedAt={new Date(selected.lastConfirmedAt)} />
			)}

			{/* Fecha y estado de la jornada */}
			<div className="flex items-center gap-2">
				<CalendarDays size={13} className="text-ink-3 shrink-0" />
				<span className="text-[12px] text-ink-3">
					{new Date(selected.scheduledDate + "T12:00:00").toLocaleDateString("es-MX", {
						weekday: "long",
						day: "numeric",
						month: "long",
					})}
				</span>
			</div>

			{/* Tarjetas de partidos */}
			{selected.matches.length === 0 ? (
				<div className="bg-surface-2 border border-line rounded-xl p-4 text-center text-ink-3 text-sm">
					{t("matchdayView.noMatches")}
				</div>
			) : (
				<div className="flex flex-col gap-2">
					{selected.matches.map((match) => (
						<MatchCard key={match.matchId} match={match} />
					))}
				</div>
			)}
		</div>
	);
}
