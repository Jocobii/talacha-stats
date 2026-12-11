import type { ReactNode } from "react";
import { Typography } from "@/shared/ui";
import { Stack } from "@/shared/ui/layout";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import type { RuleTileView, RulesView } from "../../types";

export type OrgRulesLabels = {
	title: string;
	seeAll: string;
	win: string;
	draw: string;
	yellow: string;
	red: string;
	blueTemp: string;
	blueYellow: string;
	reinforcements: string;
	unlimited: string;
};

const TONE_CLASS: Record<RuleTileView["tone"], string> = {
	brand: "text-brand-ink",
	ink: "text-ink",
	amber: "text-amber-400",
	rose: "text-rose-400",
	blue: "text-blue-400",
};

/** Caption del tile (§8.7): fija por `key`, salvo "blue", que cambia según
 * `raw.blueCardMeaning` ("expulsión temporal" vs "cuenta como amarilla"). */
function resolveCaption(
	key: RuleTileView["key"],
	raw: RulesView["raw"],
	labels: OrgRulesLabels,
): string {
	if (key === "blue") return raw.blueCardMeaning === "yellow" ? labels.blueYellow : labels.blueTemp;
	if (key === "reinforcements") return labels.reinforcements;
	return labels[key];
}

/** Valor grande del tile: número crudo, o `unlimited`/vacío para los dos
 * casos sin cifra (reinforcementLimit null, blueCardMeaning "yellow"). */
function resolveValue(tile: RuleTileView, raw: RulesView["raw"], labels: OrgRulesLabels): string {
	if (tile.key === "reinforcements" && raw.reinforcementLimit == null) return labels.unlimited;
	return tile.value;
}

function RuleTile({
	tile,
	raw,
	labels,
}: {
	tile: RuleTileView;
	raw: RulesView["raw"];
	labels: OrgRulesLabels;
}) {
	const value = resolveValue(tile, raw, labels);

	return (
		// `Stack` (flex-col), no un <div> plano — los dos `Typography` de abajo
		// son `<span>` (inline): sin un contenedor de bloque que los apile,
		// quedan uno al lado del otro en la misma línea, comprimiendo toda la
		// sección (bug visto en QA manual, §12 punto 7 del plan). Mismo patrón
		// que `HeroStatTile` en OrgHero.tsx.
		<Stack
			gap="none"
			className="gap-2.5 rounded-[14px] border border-line bg-surface p-3.5 sm:p-[18px]"
		>
			<span
				aria-hidden="true"
				className="grid size-[38px] place-items-center rounded-[10px] bg-[#1e1e1e]"
			>
				<span className={cn("size-3.5 rounded-[3px] bg-current", TONE_CLASS[tile.tone])} />
			</span>
			{value && (
				<Typography variant="stat" size="time" className="text-[30px]" tone="ink">
					{value}
				</Typography>
			)}
			<Typography variant="caption" tone="ink-2" className="text-[13px]">
				{resolveCaption(tile.key, raw, labels)}
			</Typography>
		</Stack>
	);
}

function RulesHeader({ labels }: { labels: OrgRulesLabels }) {
	return (
		<div className="flex items-end justify-between gap-2 flex-wrap">
			<Typography variant="siteTitle" size="lg">
				{labels.title}
			</Typography>
			<Link href="/reglamento" className="text-sm font-semibold text-brand-ink">
				{labels.seeAll}
			</Link>
		</div>
	);
}

/** Reglamento en corto (§8.7). Siempre se renderiza — hay defaults. */
export function OrgRulesSection({
	view,
	labels,
}: {
	view: RulesView;
	labels: OrgRulesLabels;
}): ReactNode {
	return (
		<section className="flex flex-col gap-4 sm:gap-5">
			<RulesHeader labels={labels} />
			{/* `grid-cols-2` en mobile (antes: sin columnas → una sola, los tiles
			    se veían como una lista comprimida) */}
			<div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-3">
				{view.tiles.map((tile) => (
					<RuleTile key={tile.key} tile={tile} raw={view.raw} labels={labels} />
				))}
			</div>
		</section>
	);
}
