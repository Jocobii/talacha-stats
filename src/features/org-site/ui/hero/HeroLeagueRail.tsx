import { Link } from "@/shared/i18n/navigation";
import { Typography } from "@/shared/ui";
import type { HeroLeagueView } from "../../types";
import { HeroLeagueCard } from "./HeroLeagueCard";
import type { OrgHeroLabels } from "./hero-labels";

/** «¿Dónde juegas?»: máx. 4 ligas (`ORG_SITE_LIMITS.heroLeagues`), las de inscripción abierta
 * primero (orden ya resuelto en H1). Móvil: carrusel con snap que sangra al borde; escritorio:
 * lista vertical. «Ver todas» solo si hay más ligas que las mostradas (`hasMore`). */
export function HeroLeagueRail({
	leagues,
	hasMore,
	labels,
}: {
	leagues: HeroLeagueView[];
	hasMore: boolean;
	labels: OrgHeroLabels;
}) {
	if (leagues.length === 0) return null;

	return (
		<section aria-labelledby="hero-leagues-title" className="flex flex-col gap-3">
			<div className="flex items-baseline justify-between gap-3">
				<Typography variant="siteTitle" size="md" as="h2" id="hero-leagues-title">
					{labels.rail.title}
				</Typography>
				{hasMore && (
					<Link href="/ligas" className="min-h-11 shrink-0 content-center whitespace-nowrap">
						<Typography variant="bodySm" tone="brand" weight="semibold" as="span">
							{labels.rail.seeAll} →
						</Typography>
					</Link>
				)}
			</div>
			<ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-10 sm:scroll-px-10 sm:px-10 lg:mx-0 lg:scroll-px-0 lg:flex-col lg:overflow-visible lg:px-0">
				{leagues.map((league) => (
					<li key={league.id} className="w-[216px] flex-none snap-start lg:w-auto">
						<HeroLeagueCard league={league} labels={labels} />
					</li>
				))}
			</ul>
		</section>
	);
}
