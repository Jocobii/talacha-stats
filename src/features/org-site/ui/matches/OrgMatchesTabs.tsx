"use client";

import { useState, type ReactNode } from "react";
import { Inline } from "@/shared/ui/layout";
import { cn } from "@/shared/lib/cn";
import type { MatchesTab } from "../../types";

export type OrgMatchesTabsLabels = { today: string; upcoming: string; results: string };

/** Client-only — guarda `activeTab`, nada más. Las tres listas llegan ya
 * renderizadas server-side como slots (§8.2 del plan: "el client solo
 * guarda activeTab"). */
export function OrgMatchesTabs({
	defaultTab,
	labels,
	today,
	upcoming,
	recent,
}: {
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
		<div>
			<div role="tablist" className="flex gap-1 border-b border-line mb-4">
				{tabs.map((tab) => (
					<button
						key={tab.id}
						role="tab"
						aria-selected={activeTab === tab.id}
						onClick={() => setActiveTab(tab.id)}
						className={cn(
							"px-3 py-2 text-sm font-semibold border-b-2 -mb-px transition-colors",
							activeTab === tab.id
								? "border-brand text-brand-ink"
								: "border-transparent text-ink-3 hover:text-ink-2",
						)}
					>
						{tab.label}
					</button>
				))}
			</div>
			{tabs.map((tab) => (
				<div key={tab.id} role="tabpanel" hidden={activeTab !== tab.id}>
					<Inline
						gap="sm"
						className="overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory sm:grid sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] sm:overflow-visible"
					>
						{tab.panel}
					</Inline>
				</div>
			))}
		</div>
	);
}
