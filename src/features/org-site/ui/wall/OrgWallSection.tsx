import { Link } from "@/shared/i18n/navigation";
import { Typography } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { WallOfFameView } from "../../types";
import { WallOfFameLeader } from "./WallOfFameLeader";
import { WallOfFameCard } from "./WallOfFameCard";

export type OrgWallLabels = {
	eyebrow: string;
	title: string;
	goals: string;
	king: string;
	goalsSeason: string;
	/** Plantilla con `{count}`: goles totales de la temporada (antes vivía en el hero). */
	seasonTotal: string;
	ctaQuestion: string;
	ctaLink: string;
	emptyTitle: string;
	emptyBody: string;
};

/** Zona — Muro de la Fama (§8.4), versión compacta: encabezado con título `lg` y CTA en
 * línea, y una sola fila en escritorio: #1 + dos filas compactas (#2 y #3) apiladas. El
 * ranking completo vive en /ranking. */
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
		<section className="flex scroll-mt-6 flex-col gap-4 sm:gap-5">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div className="flex flex-col gap-2">
					<Typography variant="eyebrow" className="text-skin-accent">
						{labels.eyebrow}
					</Typography>
					<Typography variant="siteTitle" size="lg">
						{labels.title}
					</Typography>
					{view.seasonGoals > 0 && (
						<Typography variant="bodySm" tone="ink-2">
							{labels.seasonTotal.replace("{count}", view.seasonGoals.toLocaleString("es-MX"))}
						</Typography>
					)}
				</div>
				<div className="rounded-xl border border-dashed border-skin-accent/40 bg-skin-accent/[0.06] px-4 py-2.5">
					<Typography variant="bodySm" tone="ink-2" className="leading-snug">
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
				<div className={cn("grid gap-3 lg:gap-4", view.rest.length > 0 && "lg:grid-cols-2")}>
					{view.leader && (
						<WallOfFameLeader
							scorer={view.leader}
							goalsLabel={labels.goalsSeason}
							kingLabel={labels.king}
						/>
					)}
					{view.rest.length > 0 && (
						<div className="flex flex-col gap-3 lg:grid lg:auto-rows-fr lg:gap-4">
							{view.rest.map((scorer) => (
								<WallOfFameCard key={scorer.playerId || scorer.position} scorer={scorer} />
							))}
						</div>
					)}
				</div>
			)}
		</section>
	);
}
