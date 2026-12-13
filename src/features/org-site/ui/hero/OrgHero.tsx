import type { ReactNode } from "react";
import { getLocale } from "next-intl/server";
import type { OrgHeroView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";
import { taglineText } from "./hero-text";
import { HeroBackdrop } from "./HeroBackdrop";
import { HeroIdentity } from "./HeroIdentity";
import { HeroInfoList } from "./HeroInfoList";
import { HeroLeagueRail } from "./HeroLeagueRail";
import { HeroLivePill } from "./HeroLivePill";
import { HeroSearchBlock } from "./HeroSearchBlock";

export type { OrgHeroLabels } from "./hero-labels";

/** Zona 1 del home. Orden de lectura (móvil, una columna): qué hay hoy → qué es → buscar →
 * cifras → qué hago → dónde juego → datos prácticos. Escritorio (`lg`): píldora a todo el ancho; izquierda
 * identidad (con el buscador); derecha ligas + datos. Cada bloque se omite si su dato es null.
 * `search` lo arma `page.tsx` y NO va dentro de un contenedor con `overflow-hidden` (el recorte
 * de las líneas de cancha vive en `HeroBackdrop`). */
export async function OrgHero({
	view,
	labels,
	search,
}: {
	view: OrgHeroView;
	labels: OrgHeroLabels;
	search: ReactNode;
}) {
	const locale = await getLocale();
	const tagline = view.tagline ? taglineText(view.tagline, labels, locale) : null;

	return (
		<section className="org-hero-bg relative border-b border-line">
			<HeroBackdrop />
			<div className="relative mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)] gap-y-6 px-5 pb-8 pt-6 sm:px-10 sm:pb-14 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-x-12">
				{view.live && (
					<div className="lg:col-span-2">
						<HeroLivePill live={view.live} labels={labels} />
					</div>
				)}
				<div className="lg:col-start-1 lg:row-span-2">
					<HeroIdentity
						view={view}
						tagline={tagline}
						search={<HeroSearchBlock search={search} hasCta={view.cta !== null} labels={labels} />}
						labels={labels}
					/>
				</div>
				{view.leagues.length > 0 && (
					<div className="lg:col-start-2">
						<HeroLeagueRail leagues={view.leagues} hasMore={view.hasMoreLeagues} labels={labels} />
					</div>
				)}
				{view.info && (
					<div className="lg:col-start-2">
						<HeroInfoList info={view.info} labels={labels} />
					</div>
				)}
			</div>
		</section>
	);
}
