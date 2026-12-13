/**
 * Estado del selector de partido: dos slots (A y B). PURO.
 * Reglas de `pick`: tocar un equipo ya elegido lo quita; si no, llena A, luego B;
 * con ambos llenos reemplaza B.
 */

export type MatchupSelectionState = { a: string; b: string };

export type MatchupSelectionAction = { type: "pick"; teamId: string } | { type: "swap" };

export function createInitialSelection(
	validIds: string[],
	rawA: string,
	rawB: string,
): MatchupSelectionState {
	const valid = new Set(validIds);
	const a = valid.has(rawA) ? rawA : "";
	const b = valid.has(rawB) && rawB !== a ? rawB : "";
	return { a, b };
}

export function matchupSelectionReducer(
	state: MatchupSelectionState,
	action: MatchupSelectionAction,
): MatchupSelectionState {
	if (action.type === "swap") return { a: state.b, b: state.a };

	const { teamId } = action;
	if (state.a === teamId) return { ...state, a: "" };
	if (state.b === teamId) return { ...state, b: "" };
	if (!state.a) return { ...state, a: teamId };
	return { ...state, b: teamId };
}
