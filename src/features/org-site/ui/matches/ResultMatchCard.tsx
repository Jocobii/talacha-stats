import { Stack, Inline } from "@/shared/ui/layout";
import { Typography, TeamShield, Chip } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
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
		<Inline justify="between" align="center">
			<Inline gap="sm" align="center" className="min-w-0">
				<TeamShield teamId={team.id} name={team.name} color={team.color} size="sm" />
				<Typography
					variant="bodySm"
					weight={isWinner ? "bold" : "normal"}
					tone={isWinner ? "ink" : "ink-3"}
					truncate
				>
					{team.name}
				</Typography>
			</Inline>
			<Typography variant="stat" size="sm" tone={isWinner ? "brand" : "ink-2"}>
				{score}
			</Typography>
		</Inline>
	);
}

/** Tarjeta de resultado reciente (§8.2). `noteLabel` ya viene traducido por
 * el Server Component padre (i18n no vive en este componente). */
export function ResultMatchCard({
	match,
	noteLabel,
	walkoverLabel,
}: {
	match: ResultMatchView;
	noteLabel: string;
	walkoverLabel: string;
}) {
	const card = (
		<div className="shrink-0 w-[280px] sm:w-auto bg-surface border border-line rounded-xl p-4 snap-start">
			<Inline justify="between" align="center" className="mb-3">
				<Typography variant="eyebrow" tone="ink-2" truncate>
					{match.leagueLabel}
				</Typography>
				{match.isWalkover && (
					<Chip tone="rose" size="sm">
						{walkoverLabel}
					</Chip>
				)}
			</Inline>
			<Stack gap="sm">
				<ScoreRow team={match.home} score={match.homeScore} isWinner={match.outcome === "home"} />
				<ScoreRow team={match.away} score={match.awayScore} isWinner={match.outcome === "away"} />
			</Stack>
			<Typography
				variant="caption"
				tone="ink-3"
				className={cn("mt-3 pt-3 border-t border-line block")}
			>
				{noteLabel} · {match.dateLabel}
			</Typography>
		</div>
	);

	return match.leagueHref ? (
		<Link href={match.leagueHref} className="contents">
			{card}
		</Link>
	) : (
		card
	);
}
