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
	actions: { table: string; scorers: string; matchday: string; analysis: string };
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
				"flex h-full flex-col bg-surface border border-line border-t-[3px] rounded-[14px] p-[18px] sm:p-[22px]",
				STATUS_BORDER[labels.statusTone],
			)}
		>
			<Stack gap="none" className="h-full gap-4">
				<Typography variant="siteTitle" size="md" clamp={2} className="min-h-[57px]">
					{league.name}
				</Typography>
				<Inline gap="xs" wrap>
					{league.chips.map((chip) => (
						<Chip key={chip} tone="neutral" size="sm">
							{chip}
						</Chip>
					))}
				</Inline>
				<div className="rounded-xl bg-[#1e1e1e] px-3.5 py-3">
					<Inline justify="between" align="center">
						<Inline gap="sm" align="center">
							<Typography variant="eyebrow" tone="ink-2">
								{labels.matchday}
							</Typography>
							<Typography variant="stat" size="time">
								{league.lastJornada ?? "—"}
							</Typography>
						</Inline>
						<Chip tone={labels.statusTone} size="sm" dot>
							{labels.statusLabel}
						</Chip>
					</Inline>
				</div>
				{league.leader && (
					<Inline gap="xs" align="center">
						<Trophy size={16} strokeWidth={2} className="text-skin-accent" />
						<Typography variant="bodySm" tone="ink-2" truncate>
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
						<CircleDot size={16} strokeWidth={2} className="text-brand" />
						<Typography variant="bodySm" tone="ink-2" truncate>
							{labels.topScorer} · {league.topScorer.fullName} · {league.topScorer.goals}
						</Typography>
					</Inline>
				)}
				<Inline gap="xs" align="center">
					<Users size={16} strokeWidth={2} className="text-ink-3" />
					<Typography variant="bodySm" tone="ink-2">
						{league.teamsCount} {labels.teams}
					</Typography>
				</Inline>
				{league.links && (
					<Inline gap="xs" className="mt-auto pt-1">
						<Link
							href={league.links.table}
							className="flex h-11 flex-1 items-center justify-center rounded-[10px] bg-brand text-sm font-bold text-[#0a0a0a]"
						>
							{labels.actions.table}
						</Link>
						<Link
							href={league.links.scorers}
							className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-[#353535] bg-[#1e1e1e] text-sm font-semibold text-ink"
						>
							{labels.actions.scorers}
						</Link>
						<Link
							href={league.links.matchday}
							className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-[#353535] bg-[#1e1e1e] text-sm font-semibold text-ink"
						>
							{labels.actions.matchday}
						</Link>
						<Link
							href={league.links.analysis}
							className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-[#353535] bg-[#1e1e1e] text-sm font-semibold text-ink"
						>
							{labels.actions.analysis}
						</Link>
					</Inline>
				)}
			</Stack>
		</div>
	);
}
