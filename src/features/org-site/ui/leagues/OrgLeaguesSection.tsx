import { Typography } from "@/shared/ui";
import ShareButton from "@/shared/ui/ShareButton";
import type { LeagueCardView } from "../../types";
import { resolveLeagueStatusTone } from "../../lib/resolve-league-status-tone";
import { SiteSection } from "../SiteSection";
import { LeagueCard, type LeagueCardLabels } from "./LeagueCard";

export type OrgLeaguesLabels = {
	title: string;
	matchday: string;
	leader: string;
	topScorer: string;
	teams: string;
	actions: { table: string; scorers: string; matchday: string; analysis: string };
	status: Record<LeagueCardView["status"]["key"], string>;
	emptyTitle: string;
	emptyBody: string;
	orgName: string;
};

/** Zona 3 — Directorio de ligas (§8.5). `id="ligas"` para el anchor del
 * cierre/footer. */
export function OrgLeaguesSection({
	leagues,
	labels,
}: {
	leagues: LeagueCardView[];
	labels: OrgLeaguesLabels;
}) {
	if (leagues.length === 0) {
		return (
			<SiteSection id="ligas" title={labels.title}>
				<div className="text-center py-8">
					<Typography variant="bodySm" tone="ink-2">
						{labels.emptyTitle} · {labels.emptyBody}
					</Typography>
					<div className="mt-3 inline-flex">
						<ShareButton title={labels.orgName} variant="full" />
					</div>
				</div>
			</SiteSection>
		);
	}

	return (
		<SiteSection id="ligas" title={labels.title}>
			<div className="grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
				{leagues.map((league) => {
					const cardLabels: LeagueCardLabels = {
						matchday: labels.matchday,
						leader: labels.leader,
						topScorer: labels.topScorer,
						teams: labels.teams,
						actions: labels.actions,
						statusLabel: labels.status[league.status.key],
						statusTone: resolveLeagueStatusTone(league.status.key),
					};
					return <LeagueCard key={league.id} league={league} labels={cardLabels} />;
				})}
			</div>
		</SiteSection>
	);
}
