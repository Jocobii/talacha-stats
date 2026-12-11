import { describe, expect, it } from "vitest";
import type { PublicSuspensionListItem } from "@/entities/suspension/queries";
import { mapSuspension } from "./map-suspensions";

function suspension(overrides: Partial<PublicSuspensionListItem> = {}): PublicSuspensionListItem {
	return {
		id: "s1",
		reason: "red_card",
		reasonDetail: null,
		durationType: "matches",
		matchesTotal: 2,
		matchesServed: 1,
		durationValue: null,
		durationUnit: null,
		endsOn: null,
		status: "active",
		playerName: "oscar villalobos",
		teamName: "toros insurgentes",
		playerId: "p1",
		teamId: "t1",
		teamColor: "#9f1239",
		...overrides,
	};
}

describe("mapSuspension", () => {
	it("por fechas: cumplidas de total, motivo e iniciales", () => {
		expect(mapSuspension(suspension())).toMatchObject({
			playerName: "Oscar Villalobos",
			initials: "OV",
			reason: "redCard",
			team: { name: "Toros Insurgentes", color: "#9f1239" },
			duration: { kind: "matches", served: 1, total: 2 },
		});
	});

	it("por tiempo usa la fecha de fin", () => {
		const view = mapSuspension(suspension({ durationType: "time", endsOn: "2027-01-15" }));
		expect(view.duration).toEqual({ kind: "time", endsOn: "2027-01-15" });
	});

	it("permanente y motivo de acumulación", () => {
		const view = mapSuspension(
			suspension({ durationType: "permanent", reason: "yellow_accumulation" }),
		);
		expect(view.duration).toEqual({ kind: "permanent" });
		expect(view.reason).toBe("yellowAccumulation");
	});
});
