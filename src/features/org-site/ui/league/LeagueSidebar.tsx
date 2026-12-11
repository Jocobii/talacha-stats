/**
 * features/org-site/ui/league/LeagueSidebar.tsx
 *
 * Barra lateral de escritorio de la página de liga (mockup B2): "Próxima
 * jornada" con sus partidos y la tarjeta de la cancha de la liga. Sin
 * número de cancha (decisión E1, plan §16.1).
 */

import { useTranslations } from "next-intl";
import { TeamShield } from "@/shared/ui";
import type { LeagueVenueView, MatchdayView, MatchSideView } from "../../league-page-types";

const CARD = "flex flex-col rounded-[14px] border border-line bg-surface p-[18px]";
const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-2";

function Side({ side }: { side: MatchSideView }) {
	return (
		<span className="flex items-center gap-2">
			<TeamShield teamId={side.team.id} name={side.team.name} color={side.team.color} size="tiny" />
			<span className="truncate text-[13px]">{side.team.name}</span>
		</span>
	);
}

function NextMatchday({ md }: { md: MatchdayView }) {
	const t = useTranslations("org.leaguePage.sidebar");
	return (
		<div className={`${CARD} gap-3`}>
			<div className="flex items-center justify-between">
				<span className={EYEBROW}>{t("nextMatchday", { number: md.number })}</span>
				<span className="text-xs text-ink-2">{md.dateLabel}</span>
			</div>
			{md.matches.map((m) => (
				<div key={m.id} className="flex items-center gap-2.5 border-t border-surface-2 py-2.5">
					<span className="w-[52px] font-display text-xl font-extrabold tabular-nums leading-[0.9] text-brand">
						{m.time ?? "—"}
					</span>
					<div className="flex min-w-0 flex-1 flex-col gap-1.5">
						<Side side={m.home} />
						<Side side={m.away} />
					</div>
				</div>
			))}
		</div>
	);
}

function VenueCard({ venue }: { venue: LeagueVenueView }) {
	const t = useTranslations("org.leaguePage.sidebar");
	const detail = [venue.address, venue.schedule].filter(Boolean).join(" · ");
	return (
		<div className={`${CARD} gap-2.5`}>
			<span className={EYEBROW}>{t("venue")}</span>
			<span className="font-semibold">{venue.name}</span>
			{detail && <span className="text-[13px] text-ink-2">{detail}</span>}
		</div>
	);
}

/** null si no hay nada que mostrar (sin próxima jornada ni cancha). */
export function LeagueSidebar({
	next,
	venue,
}: {
	next: MatchdayView | null;
	venue: LeagueVenueView | null;
}) {
	if (!next && !venue) return null;
	return (
		<>
			{next && next.matches.length > 0 && <NextMatchday md={next} />}
			{venue && <VenueCard venue={venue} />}
		</>
	);
}
