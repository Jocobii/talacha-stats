/**
 * features/org-site/ui/league/LeagueHero.tsx
 *
 * Contenido del encabezado de la página de liga (mockup B1/B2): breadcrumb
 * + "Cambiar liga", nombre, chips, jornada + estado, líder/goleo y botón de
 * compartir. El fondo, el ancho y la barra de pestañas los pone
 * `LeaguePageShell` (las pestañas viven dentro del mismo bloque visual).
 * Móvil por defecto; el acomodo de escritorio entra en `lg`.
 */

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import type { LeagueCardView } from "../../types";
import type { LeagueSwitcherItemView } from "../../league-page-types";
import { resolveLeagueStatusTone } from "../../lib/resolve-league-status-tone";
import { LEAGUES_INDEX_HREF } from "../../constants";
import { LeagueSwitcher } from "./LeagueSwitcher";
import { LeagueHeroCards } from "./LeagueHeroCards";
import { STATUS_DOT_CLASS, STATUS_TEXT_CLASS } from "./status-dot";

const CHIP =
	"inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface-2 px-2.5 text-xs font-medium text-[#d4d4d4] lg:h-[26px] lg:px-[11px]";

function StatusChip({ league }: { league: LeagueCardView }) {
	const t = useTranslations("org");
	const tone = resolveLeagueStatusTone(league.status.key);
	return (
		<span className={cn(CHIP, STATUS_TEXT_CLASS[tone])}>
			<span className={cn("h-[7px] w-[7px] rounded-full", STATUS_DOT_CLASS[tone])} />
			{t(`site.leagues.status.${league.status.key}`)}
		</span>
	);
}

function Breadcrumb({ name, switcher }: { name: string; switcher: LeagueSwitcherItemView[] }) {
	const t = useTranslations("org");
	return (
		<div className="relative flex items-center justify-between gap-2.5 lg:flex-wrap lg:justify-start lg:gap-4">
			<nav aria-label="Breadcrumb" className="min-w-0 truncate text-[13px] text-ink-2">
				<Link href={LEAGUES_INDEX_HREF} className="text-ink-2 hover:text-ink">
					{t("nav.ligas")}
				</Link>{" "}
				/ <span className="text-[#d4d4d4]">{name}</span>
			</nav>
			<LeagueSwitcher items={switcher} />
		</div>
	);
}

/** Móvil: "Jornada 5" grande a la izquierda y estado a la derecha. */
function JornadaRow({ league }: { league: LeagueCardView }) {
	const t = useTranslations("org");
	return (
		<div className="flex items-center justify-between gap-2.5 lg:hidden">
			<span className="flex items-baseline gap-2">
				<span className="text-xs text-ink-2">{t("site.leagues.matchday")}</span>
				<span className="font-display text-[30px] font-extrabold tabular-nums leading-[0.9]">
					{league.lastJornada ?? "—"}
				</span>
			</span>
			<StatusChip league={league} />
		</div>
	);
}

/** Escritorio: separador + chip "Jornada 5" + estado, en la fila de chips. */
function JornadaChips({ league }: { league: LeagueCardView }) {
	const t = useTranslations("org");
	return (
		<span className="hidden items-center gap-2 lg:inline-flex">
			<span className="mx-1 h-5 w-px bg-line" />
			<span className={cn(CHIP, "bg-transparent")}>
				{t("site.leagues.matchday")}
				<b className="font-display text-lg font-extrabold leading-[0.9] text-ink">
					{league.lastJornada ?? "—"}
				</b>
			</span>
			<StatusChip league={league} />
		</span>
	);
}

export function LeagueHero({
	league,
	switcher,
	share,
}: {
	league: LeagueCardView;
	switcher: LeagueSwitcherItemView[];
	share: ReactNode;
}) {
	return (
		<>
			<Breadcrumb name={league.name} switcher={switcher} />
			<div className="flex flex-col gap-3.5 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between lg:gap-8">
				<div className="flex min-w-0 flex-col gap-3.5 lg:flex-[1_1_520px]">
					<Typography variant="siteTitle" size="league" as="h1">
						{league.name}
					</Typography>
					<div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
						{league.chips.map((chip) => (
							<span key={chip} className={CHIP}>
								{chip}
							</span>
						))}
						<JornadaChips league={league} />
					</div>
					<JornadaRow league={league} />
				</div>
				<div className="flex flex-col gap-3.5 lg:flex-row lg:flex-wrap lg:items-stretch lg:gap-3">
					<LeagueHeroCards league={league} />
					{share}
				</div>
			</div>
		</>
	);
}
