import { Link } from "@/shared/i18n/navigation";
import { Typography } from "@/shared/ui";
import type { MatchesSectionView } from "../../types";
import { SiteSection } from "../SiteSection";
import { OrgMatchesTabs, type OrgMatchesTabsLabels } from "./OrgMatchesTabs";
import { UpcomingMatchCard } from "./UpcomingMatchCard";
import { ResultMatchCard } from "./ResultMatchCard";

export type OrgMatchesLabels = {
	title: string;
	tabs: OrgMatchesTabsLabels;
	todayEmpty: string;
	emptyTitle: string;
	emptyBody: string;
	walkover: string;
	note: { final: string; draw: string; walkover: string };
	allMatchdays: string;
};

function TodayEmptyNotice({ label }: { label: string }) {
	return (
		<Typography variant="bodySm" tone="ink-2" className="py-6 text-center w-full">
			{label}
		</Typography>
	);
}

/** Zona 2 del home (§8.2). Server Component: resuelve los `noteKey` de cada
 * resultado a texto i18n y pasa las tres listas ya renderizadas a
 * `OrgMatchesTabs` (client) como slots. */
export function OrgMatchesSection({
	view,
	labels,
}: {
	view: MatchesSectionView;
	labels: OrgMatchesLabels;
}) {
	if (view.isEmpty) {
		return (
			<SiteSection title={labels.title}>
				<Typography variant="bodySm" tone="ink-2" className="text-center py-8">
					{labels.emptyTitle} · {labels.emptyBody}
				</Typography>
			</SiteSection>
		);
	}

	const noteByKey = {
		final: labels.note.final,
		draw: labels.note.draw,
		walkover: labels.note.walkover,
	};

	return (
		<section className="scroll-mt-6">
			<OrgMatchesTabs
				title={labels.title}
				footer={
					<Link href="/jornadas" className="text-sm font-semibold text-brand-ink hover:underline">
						{labels.allMatchdays}
					</Link>
				}
				defaultTab={view.defaultTab}
				labels={labels.tabs}
				today={
					view.today.length === 0 ? (
						<TodayEmptyNotice label={labels.todayEmpty} />
					) : (
						view.today.map((m) => <UpcomingMatchCard key={m.id} match={m} />)
					)
				}
				upcoming={view.upcoming.map((m) => (
					<UpcomingMatchCard key={m.id} match={m} />
				))}
				recent={view.recent.map((m) => (
					<ResultMatchCard
						key={m.id}
						match={m}
						noteLabel={noteByKey[m.noteKey]}
						walkoverLabel={labels.walkover}
					/>
				))}
			/>
		</section>
	);
}
