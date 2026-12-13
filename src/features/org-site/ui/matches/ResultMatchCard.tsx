import { ArrowRight } from "lucide-react";
import { Inline } from "@/shared/ui/layout";
import { Typography, TeamShield, Chip } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import type { ResultMatchView } from "../../types";

function ScoreRow({
	team,
	score,
	isWinner,
}: {
	team: ResultMatchView["home"];
	score: number;
	isWinner: boolean;
}) {
	return (
		<Inline justify="between" align="center" gap="sm">
			<Inline gap="sm" align="center" className="min-w-0">
				<TeamShield teamId={team.id} name={team.name} color={team.color} size="match" />
				<Typography
					variant="bodySm"
					weight={isWinner ? "bold" : "semibold"}
					className={isWinner ? "text-ink sm:text-base" : "text-[#8a8a8a] sm:text-base"}
					truncate
				>
					{team.name}
				</Typography>
			</Inline>
			<Typography
				variant="stat"
				size="score"
				tone={isWinner ? "primary" : undefined}
				className={isWinner ? undefined : "text-[#666]"}
			>
				{score}
			</Typography>
		</Inline>
	);
}

/** Pestaña de la página de liga que lista todas sus jornadas y resultados. */
const LEAGUE_RESULTS_TAB = "jornada";

/** Tarjeta de resultado reciente (§8.2): el último resultado de una liga y un botón a su detalle.
 * `noteLabel` y `seeAllLabel` ya vienen traducidos por el Server Component padre (i18n no vive
 * en este componente). Sin `leagueHref` (liga sin slug) no hay botón. */
export function ResultMatchCard({
	match,
	noteLabel,
	walkoverLabel,
	seeAllLabel,
}: {
	match: ResultMatchView;
	noteLabel: string;
	walkoverLabel: string;
	seeAllLabel: string;
}) {
	return (
		<div className="flex w-[276px] shrink-0 snap-start flex-col gap-3.5 rounded-[14px] border border-line bg-surface p-[18px] sm:w-auto sm:px-5">
			<Inline justify="between" align="center">
				<Typography variant="eyebrow" tone="ink-2" truncate>
					{match.leagueLabel}
				</Typography>
				{match.isWalkover && (
					<Chip tone="rose" size="sm">
						{walkoverLabel}
					</Chip>
				)}
			</Inline>
			<div className="flex flex-col gap-2.5">
				<ScoreRow team={match.home} score={match.homeScore} isWinner={match.outcome === "home"} />
				<ScoreRow team={match.away} score={match.awayScore} isWinner={match.outcome === "away"} />
			</div>
			<Typography
				variant="caption"
				tone="ink-2"
				className="block border-t border-[#222] pt-3 text-[13px]"
			>
				{noteLabel} · {match.dateLabel}
			</Typography>
			{match.leagueHref && (
				<Link
					href={`${match.leagueHref}?tab=${LEAGUE_RESULTS_TAB}`}
					className="flex min-h-11 items-center justify-between gap-2 rounded-[10px] border border-line px-3.5 transition-colors hover:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
				>
					<Typography variant="bodySm" weight="semibold" as="span">
						{seeAllLabel}
					</Typography>
					<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" className="text-ink-2" />
				</Link>
			)}
		</div>
	);
}
