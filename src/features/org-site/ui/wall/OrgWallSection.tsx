import { Link } from "@/shared/i18n/navigation";
import { Typography } from "@/shared/ui";
import type { WallOfFameView } from "../../types";
import { SiteSection } from "../SiteSection";
import { WallOfFameLeader } from "./WallOfFameLeader";
import { WallOfFameCard } from "./WallOfFameCard";

export type OrgWallLabels = {
	eyebrow: string;
	title: string;
	goals: string;
	ctaQuestion: string;
	ctaLink: string;
	emptyTitle: string;
	emptyBody: string;
};

/** Zona 2 — Muro de la Fama (§8.4). */
export function OrgWallSection({
	view,
	rankingHref,
	labels,
}: {
	view: WallOfFameView;
	rankingHref: string;
	labels: OrgWallLabels;
}) {
	const cta = (
		<div className="rounded-xl border border-dashed border-skin-accent/40 bg-skin-accent/[0.06] px-4 py-3">
			<Typography variant="bodySm" tone="ink-2" className="leading-snug">
				{labels.ctaQuestion}{" "}
				<Link href={rankingHref} className="font-bold text-skin-accent">
					{labels.ctaLink}
				</Link>
			</Typography>
		</div>
	);

	if (view.isEmpty) {
		return (
			<SiteSection eyebrow={labels.eyebrow} title={labels.title} action={cta}>
				<Typography variant="bodySm" tone="ink-2" className="text-center py-8">
					{labels.emptyTitle} · {labels.emptyBody}
				</Typography>
			</SiteSection>
		);
	}

	return (
		<SiteSection eyebrow={labels.eyebrow} title={labels.title} action={cta}>
			<div className="grid gap-3 sm:grid-cols-[1.4fr_repeat(4,1fr)]">
				{view.leader && (
					<div className="sm:row-span-1">
						<WallOfFameLeader scorer={view.leader} goalsLabel={labels.goals} />
					</div>
				)}
				{view.rest.map((scorer) => (
					<WallOfFameCard key={scorer.playerId || scorer.position} scorer={scorer} />
				))}
			</div>
		</SiteSection>
	);
}
