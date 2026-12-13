import { describe, expect, it } from "vitest";
import type { OrgPublicVenueDto } from "@/entities/organization";
import { pickLeagueVenue } from "./pick-league-venue";

function venue(id: string, leagueId: string | null): OrgPublicVenueDto {
	return {
		id,
		name: "cancha pipila",
		address: "Blvd. Pípila 1234",
		city: "Tijuana",
		color: "#60a5fa",
		capacity: 3,
		isRentable: false,
		pricePerHour: null,
		amenities: [],
		schedule: leagueId
			? [
					{
						leagueId,
						leagueName: "liga martes",
						leagueSlug: "liga-martes",
						dayOfWeek: "martes",
						startTime: "19:40",
						endTime: "22:10",
					},
				]
			: [],
	};
}

describe("pickLeagueVenue", () => {
	it("toma la cancha con horario de la liga", () => {
		expect(pickLeagueVenue([venue("v0", "otra"), venue("v1", "l1")], "l1")).toEqual({
			name: "Cancha Pipila",
			address: "Blvd. Pípila 1234",
			schedule: "Martes 19:40–22:10",
		});
	});

	it("null si ninguna cancha tiene horario de la liga", () => {
		expect(pickLeagueVenue([venue("v0", null)], "l1")).toBeNull();
	});
});
