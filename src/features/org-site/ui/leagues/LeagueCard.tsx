import { Trophy, CircleDot, Users } from "lucide-react";
import { Stack, Inline } from "@/shared/ui/layout";
import { Typography, Chip, TeamShield } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import type { LeagueCardView } from "../../types";
import type { LeagueStatusChipTone } from "../../lib/resolve-league-status-tone";

export type LeagueCardLabels = {
	matchday: string;
	leader: string;
	topScorer: string;
	teams: string;
	actions: { table: string; scorers: string; matchday: string };
	statusLabel: string;
	statusTone: LeagueStatusChipTone;
};

const STATUS_BORDER: Record<LeagueStatusChipTone, string> = {
	brand: "border-t-brand",
	amber: "border-t-amber-400",
	blue: "border-t-blue-400",
	neutral: "border-t-ink-3",
};

export function LeagueCard({
	league,
	labels,
}: {
	league: LeagueCardView;
	labels: LeagueCardLabels;
}) {
	return (
		<div
			className={cn(
				"bg-surface border border-line border-t-[3px] rounded-xl p-4",
				STATUS_BORDER[labels.statusTone],
			)}
		>
			<Stack gap="sm">
				<Typography variant="siteTitle" size="md" clamp={2} className="min-h-[2.4em]">
					{league.name}
				</Typography>
				<Inline gap="xs" wrap>
					{league.chips.map((chip) => (
						<Chip key={chip} tone="neutral" size="sm">
							{chip}
						</Chip>
					))}
				</Inline>
				<div className="bg-surface-2 rounded-lg px-3 py-2">
					<Inline justify="between" align="center">
						<Typography variant="bodySm">
							{labels.matchday} <strong>{league.status.cutoffMatchday ?? "—"}</strong>
						</Typography>
						<Chip tone={labels.statusTone} size="sm" dot>
							{labels.statusLabel}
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
				<Inline gap="xs" align="center">
					<Users size={14} strokeWidth={2} className="text-ink-3" />
					<Typography variant="caption" tone="ink-3">
						{league.teamsCount} {labels.teams}
					</Typography>
				</Inline>
				{league.links && (
					<Inline gap="xs" wrap>
						<Link
							href={league.links.table}
							className="flex-1 text-center text-xs font-semibold rounded-lg py-2 bg-brand text-pitch"
						>
							{labels.actions.table}
						</Link>
						<Link
							href={league.links.scorers}
							className="flex-1 text-center text-xs font-semibold rounded-lg py-2 border border-line text-ink-2"
						>
							{labels.actions.scorers}
						</Link>
						<Link
							href={league.links.matchday}
							className="flex-1 text-center text-xs font-semibold rounded-lg py-2 border border-line text-ink-2"
						>
							{labels.actions.matchday}
						</Link>
					</Inline>
				)}
			</Stack>
		</div>
	);
}
