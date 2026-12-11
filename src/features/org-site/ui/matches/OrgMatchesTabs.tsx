"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { Typography } from "@/shared/ui";
import type { MatchesTab } from "../../types";

export type OrgMatchesTabsLabels = { today: string; upcoming: string; results: string };

/** Client-only — guarda `activeTab`, nada más. Las tres listas llegan ya
 * renderizadas server-side como slots (§8.2 del plan: "el client solo
 * guarda activeTab"). El título vive aquí porque el mockup lo pone en la misma
 * fila que el control segmentado (móvil: título arriba, tabs en 3 columnas). */
export function OrgMatchesTabs({
	title,
	footer,
	defaultTab,
	labels,
	today,
	upcoming,
	recent,
}: {
	title: string;
	footer?: ReactNode;
	defaultTab: MatchesTab;
	labels: OrgMatchesTabsLabels;
	today: ReactNode;
	upcoming: ReactNode;
	recent: ReactNode;
}) {
	const [activeTab, setActiveTab] = useState<MatchesTab>(defaultTab);
	const tabs: { id: MatchesTab; label: string; panel: ReactNode }[] = [
		{ id: "today", label: labels.today, panel: today },
		{ id: "upcoming", label: labels.upcoming, panel: upcoming },
		{ id: "recent", label: labels.results, panel: recent },
	];

	return (
		<div className="flex flex-col gap-4 sm:gap-5">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<Typography variant="siteTitle" size="lg">
					{title}
				</Typography>
				<div
					role="tablist"
					className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface p-1 sm:flex"
				>
					{tabs.map((tab) => (
						<button
							key={tab.id}
							role="tab"
							aria-selected={activeTab === tab.id}
							onClick={() => setActiveTab(tab.id)}
							className={cn(
								"h-10 rounded-[9px] px-5 text-sm font-semibold transition-colors",
								activeTab === tab.id ? "bg-brand text-[#0a0a0a]" : "text-[#b5b5b5] hover:text-ink",
							)}
						>
							{tab.label}
						</button>
					))}
				</div>
			</div>
			{tabs.map((tab) => (
				<div key={tab.id} role="tabpanel" hidden={activeTab !== tab.id}>
					<div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(320px,1fr))] sm:gap-4 sm:overflow-visible sm:px-0">
						{tab.panel}
					</div>
				</div>
			))}
			{footer}
		</div>
	);
}
