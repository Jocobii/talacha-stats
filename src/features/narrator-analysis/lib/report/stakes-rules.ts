import type { NarratorAnalysis, PositionScenario } from "@/entities/narrator/model";
import type { MessageView, StakeOutcome, StakeRowView } from "../../types";
import { SIDES, isPresent, msg, teamOf } from "./report-helpers";

/** Posición resultante vs la actual. Sin escenario → `null` (la UI muestra "—"). */
export function toOutcome(next: number | null, current: number | null): StakeOutcome {
	if (next === null) return null;
	if (current === null) return { kind: "at", position: next };
	if (next === current) return { kind: "stay" };
	return next < current ? { kind: "up", position: next } : { kind: "down", position: next };
}

function scenarioOf(a: NarratorAnalysis, side: "a" | "b"): PositionScenario {
	return side === "a" ? a.positionSimulator.teamA : a.positionSimulator.teamB;
}

export function stakeRows(a: NarratorAnalysis): StakeRowView[] {
	return SIDES.map((side) => {
		const s = scenarioOf(a, side);
		const cur = s.currentPosition;
		return {
			side,
			team: teamOf(a, side).team.name,
			win: toOutcome(s.ifWin, cur),
			draw: toOutcome(s.ifDraw, cur),
			loss: toOutcome(s.ifLoss, cur),
		};
	});
}

function stakeMessage(row: StakeRowView, s: PositionScenario): MessageView | null {
	const outcomes = [row.win, row.draw, row.loss];
	if (outcomes.every((o) => o?.kind === "stay")) return msg("stakes.safe", { team: row.team });
	if (row.win?.kind === "up" && s.ifWin !== null) {
		return msg("stakes.climb", { team: row.team, pos: s.ifWin });
	}
	return null;
}

export function stakeMessages(a: NarratorAnalysis, rows: StakeRowView[]): MessageView[] {
	return rows.map((row) => stakeMessage(row, scenarioOf(a, row.side))).filter(isPresent);
}
