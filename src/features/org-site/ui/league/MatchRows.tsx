/**
 * features/org-site/ui/league/MatchRows.tsx
 *
 * Renglones de partido de la pestaña "Jornada" (mockup B1/B2). Móvil: una
 * tarjeta por partido (hora/cancha a la izquierda, equipos con marcador a la
 * derecha). Escritorio: fila de 4 columnas dentro de la tarjeta de jornada.
 * Las recuperaciones llevan fondo #111 y la etiqueta azul.
 */

import { useTranslations } from "next-intl";
import { TeamShield } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { MatchRowView, MatchSideView } from "../../league-page-types";

const NUM = "font-display font-extrabold leading-[0.9] tabular-nums";
const DESKTOP_GRID =
	"grid h-16 grid-cols-[120px_minmax(0,1fr)_110px_minmax(0,1fr)] items-center gap-3 px-[18px]";

function nameClass(side: MatchSideView) {
	return side.isLoser ? "font-medium text-[#8a8a8a]" : "font-bold text-ink";
}

function WalkoverTag() {
	const t = useTranslations("org.leaguePage.matchday");
	return (
		<span className="text-[10px] font-bold tracking-[0.08em] text-amber-400">{t("walkover")}</span>
	);
}

function MakeupLabel({ match, short }: { match: MatchRowView; short: boolean }) {
	const t = useTranslations("org.leaguePage.matchday");
	const from = match.makeup?.fromMatchday;
	const date = match.makeup?.dateLabel ?? "";
	return (
		<span className="flex flex-col gap-1">
			<span
				className={cn(
					"font-bold uppercase tracking-[0.06em] text-blue-400",
					short
						? "text-[9px]"
						: "inline-flex h-5 self-start items-center rounded-full border border-blue-400/40 bg-surface-2 px-2.5 text-[10px]",
				)}
			>
				{short ? t("makeupShort") : t("makeup")}
			</span>
			<span className="text-[11px] text-ink-2 lg:text-xs">
				{from ? t("makeupFrom", { number: from, date }) : date}
			</span>
		</span>
	);
}

function MobileSide({ side }: { side: MatchSideView }) {
	return (
		<span className="flex items-center gap-2">
			<TeamShield teamId={side.team.id} name={side.team.name} color={side.team.color} size="list" />
			<span className={cn("flex-1 truncate text-sm", nameClass(side))}>{side.team.name}</span>
			{side.score !== null && (
				<span className={cn(NUM, "text-[22px]", side.isLoser ? "text-[#8a8a8a]" : "text-ink")}>
					{side.score}
				</span>
			)}
		</span>
	);
}

export function MatchCardMobile({ match }: { match: MatchRowView }) {
	return (
		<div
			className={cn(
				"flex items-center gap-3 rounded-[14px] border border-line px-3.5 py-3",
				match.makeup ? "bg-[#111]" : "bg-surface",
			)}
		>
			<div className="flex w-12 shrink-0 flex-col gap-0.5">
				{match.makeup ? (
					<MakeupLabel match={match} short />
				) : (
					<>
						<span className="text-[13px] font-semibold">{match.time ?? "—"}</span>
						{match.venue && <span className="truncate text-[11px] text-ink-2">{match.venue}</span>}
					</>
				)}
			</div>
			<div className="flex min-w-0 flex-1 flex-col gap-2 border-l border-line pl-3">
				<MobileSide side={match.home} />
				<MobileSide side={match.away} />
			</div>
			{match.isWalkover && <WalkoverTag />}
		</div>
	);
}

function DesktopTeam({ side, align }: { side: MatchSideView; align: "end" | "start" }) {
	const shield = (
		<TeamShield teamId={side.team.id} name={side.team.name} color={side.team.color} size="list" />
	);
	return (
		<span className={cn("flex min-w-0 items-center gap-2.5", align === "end" && "justify-end")}>
			{align === "start" && shield}
			<span className={cn("truncate", nameClass(side))}>{side.team.name}</span>
			{align === "end" && shield}
		</span>
	);
}

export function MatchRowDesktop({ match }: { match: MatchRowView }) {
	const played = match.home.score !== null;
	return (
		<div
			className={cn(
				DESKTOP_GRID,
				"border-b border-surface-2 last:border-0",
				match.makeup && "bg-[#111]",
			)}
		>
			{match.makeup ? (
				<MakeupLabel match={match} short={false} />
			) : (
				<span className="flex flex-col gap-0.5">
					<span className="text-sm font-semibold">{match.time ?? "—"}</span>
					{match.venue && <span className="truncate text-xs text-ink-2">{match.venue}</span>}
				</span>
			)}
			<DesktopTeam side={match.home} align="end" />
			<span className="flex flex-col items-center gap-0.5">
				<span className={cn(NUM, "text-[30px]", !played && "text-xl text-ink-3")}>
					{played ? `${match.home.score} – ${match.away.score}` : "vs"}
				</span>
				{match.isWalkover && <WalkoverTag />}
			</span>
			<DesktopTeam side={match.away} align="start" />
		</div>
	);
}
