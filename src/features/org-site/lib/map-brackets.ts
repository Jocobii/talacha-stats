/**
 * features/org-site/lib/map-brackets.ts
 *
 * Bracket real de liguilla (playoff_brackets/slots) → columnas por ronda
 * nombradas como el mockup B2 (Cuartos / Semifinales / Final) + el partido
 * por el 3er lugar aparte. El nombre sale de cuántas rondas faltan para la
 * final, no del número de ronda (un bracket de 4 empieza en semis).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { BracketRoundView, BracketSlotView, BracketView } from "../league-page-types";

export type BracketInputSlot = {
	id: string;
	round: number;
	slotIndex: number;
	isThirdPlace: boolean;
	isBye: boolean;
	homeTeam: { id: string; name: string; color: string | null } | null;
	awayTeam: { id: string; name: string; color: string | null } | null;
	winnerId: string | null;
};

export type BracketInput = { id: string; zoneName: string; slots: BracketInputSlot[] };

const LABEL_FROM_FINAL: BracketRoundView["labelKey"][] = ["final", "semis", "quarters"];

function team(t: BracketInputSlot["homeTeam"]) {
	return t ? { id: t.id, name: titleCase(t.name), color: t.color } : null;
}

function toSlot(s: BracketInputSlot): BracketSlotView {
	return {
		id: s.id,
		isBye: s.isBye,
		home: team(s.homeTeam),
		away: team(s.awayTeam),
		winnerId: s.winnerId,
	};
}

function toRounds(slots: BracketInputSlot[]): BracketRoundView[] {
	const numbers = [...new Set(slots.map((s) => s.round))].sort((a, b) => a - b);
	const last = numbers.at(-1) ?? 0;
	return numbers.map((round) => ({
		round,
		labelKey: LABEL_FROM_FINAL[Math.min(last - round, 2)],
		slots: slots
			.filter((s) => s.round === round)
			.sort((a, b) => a.slotIndex - b.slotIndex)
			.map(toSlot),
	}));
}

export function mapBracket(bracket: BracketInput): BracketView {
	const third = bracket.slots.find((s) => s.isThirdPlace);
	return {
		id: bracket.id,
		zoneName: bracket.zoneName,
		rounds: toRounds(bracket.slots.filter((s) => !s.isThirdPlace)),
		thirdPlace: third ? toSlot(third) : null,
	};
}
