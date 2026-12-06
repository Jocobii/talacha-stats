import type { ReactNode } from "react";
import { Typography } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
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
		<div className="bg-surface border border-line rounded-xl p-4 text-center">
			{value && (
				<Typography variant="stat" size="sm" className={TONE_CLASS[tile.tone]}>
					{value}
				</Typography>
			)}
			<Typography variant="caption" tone="ink-2">
				{resolveCaption(tile.key, raw, labels)}
			</Typography>
		</div>
	);
}

function RulesHeader({ labels }: { labels: OrgRulesLabels }) {
	return (
		<div className="flex items-end justify-between gap-2 flex-wrap">
			<Typography variant="siteTitle" size="lg">
				{labels.title}
			</Typography>
			<Link href="/reglamento" className="text-xs font-semibold text-brand-ink">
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
		<section className="flex flex-col gap-4">
			<RulesHeader labels={labels} />
			<div className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
				{view.tiles.map((tile) => (
					<RuleTile key={tile.key} tile={tile} raw={view.raw} labels={labels} />
				))}
			</div>
		</section>
	);
}
