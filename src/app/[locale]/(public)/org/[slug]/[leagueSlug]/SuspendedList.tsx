"use client";

/**
 * app/(public)/org/[slug]/[leagueSlug]/SuspendedList.tsx
 *
 * Lista pública de sancionados vigentes — solo lectura, sin acciones de
 * administración (eso vive en features/discipline/ui, admin-only). Restyle
 * Fase 9 (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §15): primitivos del slice
 * (`TeamShield`, `Chip`, `Typography`, `Avatar`) en vez de spans sueltos, y
 * texto 100% i18n (antes hardcodeado en español — V1, nunca pasó por el
 * rediseño). Mismos datos que antes + `playerId`/`teamId`/`teamColor`, ya
 * disponibles en el join existente (sin query nueva, ver queries.ts).
 */

import { Ban } from "lucide-react";
import { useTranslations } from "next-intl";
import { titleCase } from "@/shared/lib/normalize";
import { Avatar, Chip, TeamShield, Typography } from "@/shared/ui";
import {
	fmtIsoDate,
	initialsFromName,
	weeksLeft,
} from "@/features/discipline/lib/format-suspension";
import type { PublicSuspensionListItem } from "@/entities/suspension/queries";

type Props = { suspensions: PublicSuspensionListItem[] };
type Translator = ReturnType<typeof useTranslations>;

function reasonLabel(s: PublicSuspensionListItem, t: Translator): string {
	if (s.reason === "red_card") return t("league.suspensions.reason.redCard");
	if (s.reason === "yellow_accumulation") return t("league.suspensions.reason.yellowAccumulation");
	return t("league.suspensions.reason.manual");
}

/** Duración restante — misma rama permanent/time/matches que antes, solo
 * con los primitivos nuevos y texto i18n. */
function DurationInfo({ s, t }: { s: PublicSuspensionListItem; t: Translator }) {
	if (s.durationType === "permanent") {
		return (
			<Chip tone="rose" size="sm" icon={Ban} className="shrink-0">
				{t("league.suspensions.duration.indefinite")}
			</Chip>
		);
	}
	if (s.durationType === "time" && s.endsOn) {
		return (
			<span className="text-right shrink-0">
				<Typography variant="caption" weight="semibold" tone="warn" as="span" className="block">
					{t("league.suspensions.duration.until", { date: fmtIsoDate(s.endsOn) })}
				</Typography>
				<Typography variant="caption" tone="ink-3" as="span" className="block mt-0.5">
					{t("league.suspensions.duration.weeksLeft", { count: weeksLeft(s.endsOn) })}
				</Typography>
			</span>
		);
	}
	const total = s.matchesTotal ?? 0;
	const remaining = Math.max(total - s.matchesServed, 0);
	return (
		<span className="text-right shrink-0">
			<Typography variant="caption" weight="semibold" tone="brand" as="span" className="block">
				{t("league.suspensions.duration.matchesLeft", { count: remaining })}
			</Typography>
			<Typography variant="caption" tone="ink-3" as="span" className="block mt-0.5">
				{t("league.suspensions.duration.matchesServed", { served: s.matchesServed, total })}
			</Typography>
		</span>
	);
}

function SuspendedRow({ s, t }: { s: PublicSuspensionListItem; t: Translator }) {
	return (
		<div className="flex items-center gap-3 bg-surface-2 border border-line rounded-2xl px-4 py-3">
			<Avatar initials={initialsFromName(s.playerName)} shape="circle" tone="neutral" size="md" />
			<div className="flex-1 min-w-0">
				<Typography variant="bodySm" weight="semibold" truncate>
					{titleCase(s.playerName)}
				</Typography>
				<div className="flex items-center gap-1.5 mt-0.5 min-w-0">
					<TeamShield teamId={s.teamId} name={s.teamName} color={s.teamColor} size="xs" />
					<Typography variant="caption" tone="ink-3" truncate>
						{titleCase(s.teamName)}
					</Typography>
					<Typography variant="caption" tone="ink-3" as="span" className="shrink-0">
						· {reasonLabel(s, t)}
					</Typography>
				</div>
			</div>
			<DurationInfo s={s} t={t} />
		</div>
	);
}

/** El estado vacío lo maneja page.tsx (mismo patrón que standings/scorers). */
export default function SuspendedList({ suspensions }: Props) {
	const t = useTranslations("org");
	return (
		<div className="space-y-1.5">
			{suspensions.map((s) => (
				<SuspendedRow key={s.id} s={s} t={t} />
			))}
		</div>
	);
}
