import type { ReactNode } from "react";
import { Typography } from "@/shared/ui";
import { HERO_SEARCH_INPUT_ID } from "../../constants";
import type { OrgHeroLabels } from "./hero-labels";

/** Buscador del hero, justo bajo la frase: es la vía rápida de quien ya juega aquí (la mayoría de
 * las visitas). El título es un `<label>` del campo. Sin CTA (`hasCta=false`) el título sube de
 * jerarquía («Encuentra tu equipo»). `search` lo arma `page.tsx` con `HERO_SEARCH_INPUT_ID`; no va
 * dentro de un contenedor con `overflow-hidden` (su dropdown absoluto se recortaría). */
export function HeroSearchBlock({
	search,
	hasCta,
	labels,
}: {
	search: ReactNode;
	hasCta: boolean;
	labels: OrgHeroLabels;
}) {
	return (
		<div className="flex w-full max-w-[520px] flex-col gap-2.5">
			<label htmlFor={HERO_SEARCH_INPUT_ID}>
				<Typography as="span" variant={hasCta ? "bodySm" : "h4"} weight="semibold">
					{hasCta ? labels.search.title : labels.search.titleNoCta}
				</Typography>
			</label>
			{search}
		</div>
	);
}
