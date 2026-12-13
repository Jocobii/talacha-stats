import { Link } from "@/shared/i18n/navigation";
import { Typography } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { HeroLeagueView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";
import { teamsText } from "./hero-text";

const CARD =
	"flex h-[156px] flex-col justify-between rounded-[18px] border p-4 transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none lg:h-auto lg:flex-row lg:items-center lg:justify-start lg:gap-4 lg:rounded-2xl";
const CARD_OPEN =
	"border-brand/60 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--color-brand)_18%,var(--color-surface)),var(--color-surface)_70%)]";
const CARD_IDLE = "border-line bg-surface hover:border-line-2";

function LeagueText({ league, labels }: { league: HeroLeagueView; labels: OrgHeroLabels }) {
	const meta = [league.category, teamsText(league.teamsCount, labels.rail)].filter(Boolean);
	return (
		<div className="flex min-w-0 flex-col gap-1">
			{league.registrationOpen && (
				<span className="mb-1 flex h-[22px] w-fit items-center rounded-full bg-brand px-2.5">
					<Typography variant="caption" weight="bold" tone="on-brand" as="span">
						{labels.rail.registrationOpen}
					</Typography>
				</span>
			)}
			<Typography variant="body" weight="bold" clamp={2} className="leading-tight">
				{league.name}
			</Typography>
			<Typography variant="caption" tone="ink-2" truncate>
				{meta.join(" · ")}
			</Typography>
		</div>
	);
}

/** Tarjeta de liga del carrusel/panel: día arriba y texto abajo (móvil, 156px); en escritorio,
 * fila con el día a la izquierda. Con inscripción abierta: borde y degradado de marca + etiqueta. */
export function HeroLeagueCard({
	league,
	labels,
}: {
	league: HeroLeagueView;
	labels: OrgHeroLabels;
}) {
	const className = cn(CARD, league.registrationOpen ? CARD_OPEN : CARD_IDLE);
	const content = (
		<>
			<Typography
				variant="stat"
				size="leagueDay"
				tone={league.registrationOpen ? "brand" : "ink-2"}
			>
				{labels.dayShort[league.day]}
			</Typography>
			<LeagueText league={league} labels={labels} />
		</>
	);

	return league.href ? (
		<Link href={league.href} className={className}>
			{content}
		</Link>
	) : (
		<div className={className}>{content}</div>
	);
}
