import { describe, expect, it } from "vitest";
import { mapBracket, type BracketInputSlot } from "./map-brackets";

function slot(id: string, round: number, slotIndex: number, extra: Partial<BracketInputSlot> = {}) {
	return {
		id,
		round,
		slotIndex,
		isThirdPlace: false,
		isBye: false,
		homeTeam: { id: `${id}h`, name: "tigres del valle", color: null },
		awayTeam: null,
		winnerId: null,
		...extra,
	};
}

describe("mapBracket", () => {
	it("bracket de 8: cuartos, semis y final; 3er lugar aparte", () => {
		const view = mapBracket({
			id: "b",
			zoneName: "Liguilla",
			slots: [
				slot("q1", 1, 1),
				slot("q0", 1, 0),
				slot("s0", 2, 0),
				slot("f", 3, 0),
				slot("t", 3, 1, { isThirdPlace: true }),
			],
		});
		expect(view.rounds.map((r) => r.labelKey)).toEqual(["quarters", "semis", "final"]);
		expect(view.rounds[0].slots.map((s) => s.id)).toEqual(["q0", "q1"]);
		expect(view.thirdPlace?.id).toBe("t");
		expect(view.rounds[0].slots[0].home?.name).toBe("Tigres del Valle");
	});

	it("bracket de 4 empieza en semis", () => {
		const view = mapBracket({
			id: "b",
			zoneName: "Copa",
			slots: [slot("s", 1, 0), slot("f", 2, 0)],
		});
		expect(view.rounds.map((r) => r.labelKey)).toEqual(["semis", "final"]);
		expect(view.thirdPlace).toBeNull();
	});
});
