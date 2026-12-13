import type { ReactNode } from "react";
import { Typography } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { OrgHeroLabels } from "./hero-labels";

/** Buscador del hero con su título. Sin CTA (`hasCta=false`) sube de jerarquía: el título pasa
 * a «Encuentra tu equipo» y el bloque se vuelve la acción principal. `search` lo arma `page.tsx`;
 * no va dentro de un contenedor con `overflow-hidden` (su dropdown absoluto se recortaría). */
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
		<div className={cn("flex flex-col gap-2.5", !hasCta && "lg:max-w-[520px]")}>
			<Typography variant={hasCta ? "bodySm" : "h4"} weight="semibold">
				{hasCta ? labels.search.title : labels.search.titleNoCta}
			</Typography>
			{search}
		</div>
	);
}
