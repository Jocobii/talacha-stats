import type { RulesPageLabels } from "./rules-page-types";

/** Anclas de `/reglamento` (Puntos · Desempate · Tarjetas · Refuerzos). */
export function RulesAnchors({ labels }: { labels: RulesPageLabels["anchors"] }) {
	const items = [
		{ id: "puntos", label: labels.points },
		{ id: "desempate", label: labels.tiebreakers },
		{ id: "tarjetas", label: labels.cards },
		{ id: "refuerzos", label: labels.reinforcements },
	];

	return (
		<nav className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-brand-ink">
			{items.map((item, idx) => (
				<span key={item.id} className="flex items-center gap-4">
					{idx > 0 && <span className="text-ink-3 font-normal">·</span>}
					<a href={`#${item.id}`}>{item.label}</a>
				</span>
			))}
		</nav>
	);
}
