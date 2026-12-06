/**
 * features/org-site/ui/league/LeagueHeader.tsx
 *
 * Encabezado de la página de una liga individual (Fase 7, docs/ORG-SITE-
 * IMPLEMENTATION-PLAN.md §10.3.1): breadcrumb "Ligas / {nombre}", nombre,
 * chips, jornada + estado (mismo `LeagueStatusChip`/tono que `LeagueCard`
 * del home, Fase 4 — ningún estilo nuevo), líder y goleador, slot de
 * compartir (el `ShareLeagueButton` existente, inyectado por el caller).
 *
 * Recibe `LeagueCardView` (mismo ViewModel de las tarjetas del home, §7.3) —
 * `getPublicLeagueHeader` + `mapLeagueCard` reusan el mismo DTO/mapper, sin
 * contrato nuevo.
 */

import type { ReactNode } from "react";
import { Trophy, CircleDot } from "lucide-react";
import { Stack, Inline } from "@/shared/ui/layout";
import { Typography, Chip, TeamShield } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import type { LeagueCardView } from "../../types";
import { resolveLeagueStatusTone } from "../../lib/resolve-league-status-tone";

export type LeagueHeaderLabels = {
	breadcrumbLigas: string;
	matchday: string;
	leader: string;
	topScorer: string;
	status: Record<LeagueCardView["status"]["key"], string>;
};

export function LeagueHeader({
	league,
	labels,
	share,
}: {
	league: LeagueCardView;
	labels: LeagueHeaderLabels;
	share: ReactNode;
}) {
	return (
		<header className="flex flex-col gap-3">
			<nav className="text-xs text-ink-3">
				<Link href="/#ligas" className="hover:text-ink transition">
					{labels.breadcrumbLigas}
				</Link>{" "}
				/ <span className="text-ink">{league.name}</span>
			</nav>

			<Inline justify="between" align="start" gap="sm">
				<Stack gap="xs">
					<Typography variant="siteTitle" size="lg">
						{league.name}
					</Typography>
					<Inline gap="xs" wrap>
						{league.chips.map((chip) => (
							<Chip key={chip} tone="neutral" size="sm">
								{chip}
							</Chip>
						))}
					</Inline>
				</Stack>
				{share}
			</Inline>

			<div className="bg-surface-2 rounded-lg px-3 py-2">
				<Inline justify="between" align="center">
					<Typography variant="bodySm">
						{labels.matchday} <strong>{league.status.cutoffMatchday ?? "—"}</strong>
					</Typography>
					<Chip tone={resolveLeagueStatusTone(league.status.key)} size="sm" dot>
						{labels.status[league.status.key]}
					</Chip>
				</Inline>
			</div>

			{league.leader && (
				<Inline gap="xs" align="center">
					<Trophy size={14} strokeWidth={2} className="text-skin-accent" />
					<Typography variant="caption" tone="ink-2" truncate>
						{labels.leader} ·{" "}
						<TeamShield
							teamId={league.leader.team.id}
							name={league.leader.team.name}
							color={league.leader.team.color}
							size="xs"
						/>{" "}
						{league.leader.team.name} · {league.leader.points} pts
					</Typography>
				</Inline>
			)}

			{league.topScorer && (
				<Inline gap="xs" align="center">
					<CircleDot size={14} strokeWidth={2} className="text-brand" />
					<Typography variant="caption" tone="ink-2" truncate>
						{labels.topScorer} · {league.topScorer.fullName} · {league.topScorer.goals}
					</Typography>
				</Inline>
			)}
		</header>
	);
}
