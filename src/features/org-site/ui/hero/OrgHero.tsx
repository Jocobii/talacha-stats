import type { ReactNode } from "react";
import { Check, MapPin } from "lucide-react";
import { Typography, Chip } from "@/shared/ui";
import type { OrgHeroView } from "../../types";
import { HeroPitchLines } from "./HeroPitchLines";
import { HeroStats } from "./HeroStats";

export type OrgHeroLabels = {
	verified: string;
	seasonGoals: string;
	activeLeagues: string;
	teams: string;
	players: string;
	venues: string;
	emptyTitle: string;
	emptyBody: string;
};

function HeroLogo({ view }: { view: OrgHeroView }) {
	return (
		<span
			aria-hidden="true"
			className="org-logo-tile [grid-area:logo] grid size-[76px] place-items-center overflow-hidden rounded-[20px] sm:size-[112px] sm:rounded-[28px]"
		>
			{view.logoUrl ? (
				// eslint-disable-next-line @next/next/no-img-element
				<img src={view.logoUrl} alt="" className="size-full object-cover" />
			) : (
				<Typography variant="stat" size="logo" tone="primary">
					{view.initial}
				</Typography>
			)}
		</span>
	);
}

/** Zona 1 del home (§8.1), fiel al mockup: ancho completo, líneas de cancha y
 * dos composiciones — móvil (logo, nombre, panel de cifras, buscador) y
 * escritorio (logo+datos, nombre gigante y buscador a la izquierda; cifras a la
 * derecha). `search` lo arma `page.tsx` (composición en la capa app, §1 del plan). */
export function OrgHero({
	view,
	labels,
	search,
}: {
	view: OrgHeroView;
	labels: OrgHeroLabels;
	search: ReactNode;
}) {
	return (
		// Sin overflow-hidden en el contenedor del buscador: su dropdown absoluto se
		// recortaría (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §12, punto 7). El recorte
		// de las líneas de cancha vive en su propio wrapper.
		<section className="org-hero-bg relative border-b border-line">
			<div className="pointer-events-none absolute inset-0 overflow-hidden">
				<HeroPitchLines />
			</div>
			<div className="relative mx-auto grid max-w-[1280px] gap-y-3.5 px-5 pb-7 pt-8 sm:px-10 sm:pb-14 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-x-12 lg:gap-y-[22px]">
				<div className="grid gap-y-2 [grid-template-areas:'logo'_'eyebrow'_'title'_'chip'] sm:[grid-template-areas:'logo_eyebrow'_'logo_chip'_'title_title'] sm:grid-cols-[auto_1fr] sm:grid-rows-[1fr_1fr_auto] sm:gap-x-6 sm:gap-y-0">
					<HeroLogo view={view} />
					<Typography
						variant="eyebrow"
						tone="ink-2"
						className="mt-1.5 flex items-center gap-1.5 [grid-area:eyebrow] sm:mt-0 sm:self-end sm:pb-[5px]"
					>
						<MapPin size={13} strokeWidth={2.2} />
						{view.city}
					</Typography>
					<Typography
						variant="siteTitle"
						size="hero"
						as="h1"
						className="text-[#f0f4f2] [grid-area:title] sm:mt-[22px]"
					>
						{view.name}
					</Typography>
					{view.isVerified && (
						<Chip
							tone="brand"
							size="sm"
							icon={Check}
							className="w-fit justify-self-start [grid-area:chip] sm:mt-[5px] sm:self-start sm:pt-0"
						>
							{labels.verified}
						</Chip>
					)}
				</div>
				<div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-end">
					<HeroStats view={view} labels={labels} />
				</div>
				<div className="lg:col-start-1 lg:row-start-2">{search}</div>
			</div>
		</section>
	);
}
