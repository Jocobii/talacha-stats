/**
 * features/org-site/ui/league/LeagueHeroCards.tsx
 *
 * Tarjetas "Líder" y "Goleo" del encabezado de liga (mockup B1: 2 columnas
 * compactas; B2: tarjetas horizontales con escudo grande y cifra de 40px).
 */

import { useTranslations } from "next-intl";
import { TeamShield } from "@/shared/ui";
import type { LeagueCardView } from "../../types";
import { getPlayerInitials } from "../../lib/get-player-initials";
import { PlayerDisc } from "./PlayerDisc";

const CARD =
	"flex min-w-0 flex-col gap-2 rounded-[14px] border border-line bg-surface p-3 lg:flex-row lg:items-center lg:gap-3.5 lg:px-[18px] lg:py-3.5";

function HeroCard({
	eyebrow,
	badge,
	name,
	value,
}: {
	eyebrow: string;
	badge: React.ReactNode;
	name: string;
	value: number;
}) {
	return (
		<div className={CARD}>
			<span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-skin-accent lg:hidden">
				{eyebrow}
			</span>
			<span className="flex min-w-0 items-center gap-2 lg:contents">
				{badge}
				<span className="flex min-w-0 flex-1 flex-col gap-1">
					<span className="hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-skin-accent lg:block">
						{eyebrow}
					</span>
					<span className="truncate text-[13px] font-semibold lg:text-base">{name}</span>
				</span>
				<span className="font-display text-2xl font-extrabold tabular-nums leading-[0.9] text-brand lg:ml-2 lg:text-[40px]">
					{value}
				</span>
			</span>
		</div>
	);
}

export function LeagueHeroCards({ league }: { league: LeagueCardView }) {
	const t = useTranslations("org");
	const { leader, topScorer } = league;
	if (!leader && !topScorer) return null;
	return (
		<div className="grid grid-cols-2 gap-2 lg:flex lg:gap-3">
			{leader && (
				<HeroCard
					eyebrow={t("site.leagues.leader")}
					badge={
						<TeamShield
							teamId={leader.team.id}
							name={leader.team.name}
							color={leader.team.color}
							size="hero"
						/>
					}
					name={leader.team.name}
					value={leader.points}
				/>
			)}
			{topScorer && (
				<HeroCard
					eyebrow={t("site.leagues.topScorer")}
					badge={
						<PlayerDisc
							initials={getPlayerInitials(topScorer.fullName)}
							color={topScorer.teamColor}
							teamId={topScorer.teamId}
							className="h-6 w-6 text-[9px] lg:h-10 lg:w-10 lg:text-sm"
						/>
					}
					name={topScorer.fullName}
					value={topScorer.goals}
				/>
			)}
		</div>
	);
}
