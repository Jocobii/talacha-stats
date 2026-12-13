"use client";

import { useState } from "react";
import { Stack } from "@/shared/ui/layout";
import { Typography } from "@/shared/ui/Typography";
import { buildReportHref } from "../../lib/build-report-href";
import { filterTeamOptions } from "../../lib/filter-team-options";
import { useMatchupSelection } from "../../model/useMatchupSelection";
import type { TeamOption } from "../../types";
import { SelectionBar } from "./SelectionBar";
import { TeamPickRow } from "./TeamPickRow";
import { TeamSearch } from "./TeamSearch";
import type { SelectorLabels } from "./types";

type Props = {
	teams: TeamOption[];
	initialA: string;
	initialB: string;
	basePath: string;
	labels: SelectorLabels;
};

/** Alto de 5 filas (5 × 3.5rem + 4 huecos de 0.25rem + 0.25rem de aire para el focus ring); más equipos → scroll. */
const TEAM_LIST_CLASS = "max-h-[18.75rem] overflow-y-auto overscroll-contain p-0.5";

function nameOf(teams: TeamOption[], id: string): string {
	return teams.find((t) => t.id === id)?.name ?? "";
}

export function MatchupSelector({ teams, initialA, initialB, basePath, labels }: Props) {
	const { state, pick, swap } = useMatchupSelection({ teams, initialA, initialB });
	const [query, setQuery] = useState("");
	const visible = filterTeamOptions(teams, query);
	const ready = Boolean(state.a && state.b);
	const hint = ready ? labels.hintReady : state.a ? labels.hintPickB : labels.hintPickA;
	const href = ready ? buildReportHref(basePath, state.a, state.b) : null;

	return (
		<Stack gap="sm">
			<TeamSearch
				value={query}
				label={labels.searchLabel}
				placeholder={labels.searchPlaceholder}
				onChange={setQuery}
			/>
			<Stack as="ul" gap="xs" aria-label={labels.teamsList} className={TEAM_LIST_CLASS}>
				{visible.map((team) => (
					<li key={team.id}>
						<TeamPickRow
							team={team}
							slot={team.id === state.a ? "a" : team.id === state.b ? "b" : null}
							slotLabel={team.id === state.a ? labels.teamA : labels.teamB}
							ptsSuffix={labels.ptsSuffix}
							onPick={pick}
						/>
					</li>
				))}
				{visible.length === 0 && (
					<Typography variant="bodySm" tone="ink-3" as="li">
						{labels.noResults}
					</Typography>
				)}
			</Stack>
			<SelectionBar
				nameA={nameOf(teams, state.a)}
				nameB={nameOf(teams, state.b)}
				href={href}
				hint={hint}
				labels={labels}
				onSwap={swap}
			/>
		</Stack>
	);
}
