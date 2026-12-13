"use client";

import { useReducer } from "react";
import type { TeamOption } from "../types";
import {
	createInitialSelection,
	matchupSelectionReducer,
	type MatchupSelectionState,
} from "./matchup-selection-reducer";

type Params = { teams: TeamOption[]; initialA: string; initialB: string };

export function useMatchupSelection({ teams, initialA, initialB }: Params) {
	const [state, dispatch] = useReducer(matchupSelectionReducer, undefined, () =>
		createInitialSelection(
			teams.map((t) => t.id),
			initialA,
			initialB,
		),
	);
	const pick = (teamId: string) => dispatch({ type: "pick", teamId });
	const swap = () => dispatch({ type: "swap" });
	return { state: state as MatchupSelectionState, pick, swap };
}
