import { Typography } from "@/shared/ui";
import type { OrgHeroView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";

type Cell = { key: string; value: number; label: string };

function visibleCells(view: OrgHeroView, labels: OrgHeroLabels): Cell[] {
	return [
		{ key: "teams", value: view.counts.teams, label: labels.teams },
		{ key: "players", value: view.counts.players, label: labels.players },
		{ key: "venues", value: view.counts.venues, label: labels.venues },
	].filter((cell) => cell.value > 0);
}

/** Marcador: equipos / jugadores / sedes, sin caja — solo líneas arriba y abajo y divisores entre
 * columnas (mockup). Una cifra en 0 no se muestra; sin ninguna, el bloque entero se omite (nunca
 * "0 equipos"). Los goles de temporada viven en el Muro de la Fama. */
export function HeroStats({ view, labels }: { view: OrgHeroView; labels: OrgHeroLabels }) {
	const cells = visibleCells(view, labels);
	if (cells.length === 0) return null;

	return (
		<dl className="grid grid-flow-col auto-cols-fr border-y border-line">
			{cells.map((cell, index) => (
				<div
					key={cell.key}
					className={`flex flex-col gap-1 py-3.5 ${index > 0 ? "border-l border-line pl-4" : ""}`}
				>
					<Typography as="dd" variant="stat" size="heroStat" weight="bold">
						{cell.value.toLocaleString("es-MX")}
					</Typography>
					<Typography as="dt" variant="caption" tone="ink-2" className="order-last">
						{cell.label}
					</Typography>
				</div>
			))}
		</dl>
	);
}
