import { Link } from "@/shared/i18n/navigation";
import { Typography } from "@/shared/ui";
import type { WallOfFameView } from "../../types";
import { WallOfFameLeader } from "./WallOfFameLeader";
import { WallOfFameCard } from "./WallOfFameCard";

export type OrgWallLabels = {
	eyebrow: string;
	title: string;
	goals: string;
	king: string;
	goalsSeason: string;
	ctaQuestion: string;
	ctaLink: string;
	emptyTitle: string;
	emptyBody: string;
};

/** Zona — Muro de la Fama (§8.4). Encabezado propio (eyebrow en acento + título
 * grande + CTA punteado) y rejilla: #1 a la izquierda en dos filas, #2–#5 en 2×2. */
export function OrgWallSection({
	view,
	rankingHref,
	labels,
}: {
	view: WallOfFameView;
	rankingHref: string;
	labels: OrgWallLabels;
}) {
	return (
		<section className="flex scroll-mt-6 flex-col gap-4 sm:gap-8">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<div className="flex flex-col gap-2">
					<Typography variant="eyebrow" className="text-skin-accent">
						{labels.eyebrow}
					</Typography>
					<Typography variant="siteTitle" size="xl">
						{labels.title}
					</Typography>
				</div>
				<div className="rounded-xl border border-dashed border-skin-accent/40 bg-skin-accent/[0.06] px-4 py-3 sm:px-5 sm:py-3.5">
					<Typography variant="bodySm" tone="ink-2" className="leading-snug sm:text-base">
						{labels.ctaQuestion}{" "}
						<Link
							href={rankingHref}
							className="font-display font-extrabold uppercase tracking-[0.01em] text-skin-accent"
						>
							{labels.ctaLink}
						</Link>
					</Typography>
				</div>
			</div>
			{view.isEmpty ? (
				<Typography variant="bodySm" tone="ink-2" className="py-8 text-center">
					{labels.emptyTitle} · {labels.emptyBody}
				</Typography>
			) : (
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.05fr_1fr_1fr] lg:gap-4">
					{view.leader && (
						<div className="sm:col-span-2 lg:col-span-1 lg:row-span-2">
							<WallOfFameLeader
								scorer={view.leader}
								goalsLabel={labels.goalsSeason}
								kingLabel={labels.king}
							/>
						</div>
					)}
					{view.rest.map((scorer) => (
						<WallOfFameCard key={scorer.playerId || scorer.position} scorer={scorer} />
					))}
				</div>
			)}
		</section>
	);
}
