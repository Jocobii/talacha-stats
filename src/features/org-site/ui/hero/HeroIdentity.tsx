import type { ReactNode } from "react";
import { BadgeCheck } from "lucide-react";
import { Typography } from "@/shared/ui";
import type { OrgHeroView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";
import { HeroCta } from "./HeroCta";
import { HeroStats } from "./HeroStats";
import { HeroTagline } from "./HeroTagline";
import { HeroWordmark } from "./HeroWordmark";

function HeroEyebrow({ view, labels }: { view: OrgHeroView; labels: OrgHeroLabels }) {
	return (
		<Typography
			variant="eyebrow"
			tone="ink-2"
			className="flex items-center gap-2 tracking-[0.18em]"
		>
			{view.city}
			{view.isVerified && (
				<>
					<span aria-hidden="true" className="size-[3px] rounded-full bg-ink-2" />
					<span className="flex items-center gap-1.5 tracking-[0.08em] text-brand-ink">
						<BadgeCheck size={14} strokeWidth={2.2} aria-hidden="true" />
						{labels.verifiedShort}
					</span>
				</>
			)}
		</Typography>
	);
}

/** Bloque «qué es» + «qué hago»: «Ciudad · Verificada», nombre, frase, buscador, marcador y el
 * único CTA primario. Cada pieza se omite si su dato es null (sin huecos ni placeholders). */
export function HeroIdentity({
	view,
	tagline,
	search,
	labels,
}: {
	view: OrgHeroView;
	tagline: string | null;
	/** Bloque del buscador: va justo después de la frase, antes del marcador y del CTA. */
	search: ReactNode;
	labels: OrgHeroLabels;
}) {
	return (
		<div className="flex flex-col gap-[22px]">
			<div className="flex flex-col gap-3.5">
				<HeroEyebrow view={view} labels={labels} />
				<HeroWordmark name={view.wordmark} />
				{tagline && <HeroTagline text={tagline} />}
			</div>
			{search}
			<HeroStats view={view} labels={labels} />
			{view.cta && <HeroCta cta={view.cta} labels={labels} />}
		</div>
	);
}
