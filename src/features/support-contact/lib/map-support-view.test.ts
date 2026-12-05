import { describe, it, expect } from "vitest";
import { mapSupportView } from "./map-support-view";
import { SUPPORT_TOPICS } from "../constants";

describe("mapSupportView", () => {
	it("arma el SupportView con tema inicial, pantalla, opciones y mailto de respaldo", () => {
		const view = mapSupportView({
			supportEmail: "adalbertojocobi@gmail.com",
			user: { id: "u1", email: "org@example.com", role: "organizer" },
			organization: { id: "org-1", name: "Liga Casablanca" },
			context: { fromPath: "/admin/leagues/liga-1/reglamento", topic: "reglamento" },
		});

		expect(view.email).toBe("adalbertojocobi@gmail.com");
		expect(view.initialTopic).toBe("reglamento");
		expect(view.fromPath).toBe("/admin/leagues/liga-1/reglamento");
		expect(view.topicOptions.map((o) => o.value)).toEqual([...SUPPORT_TOPICS]);
		expect(view.topicOptions.find((o) => o.value === "reglamento")?.label).toBe(
			"Reglamento de la liga",
		);
		expect(view.mailtoHref).toContain("mailto:adalbertojocobi@gmail.com");
		expect(view.mailtoHref).toContain(encodeURIComponent("Liga Casablanca"));
	});

	it("funciona sin organización (owner sin org)", () => {
		const view = mapSupportView({
			supportEmail: "adalbertojocobi@gmail.com",
			user: { id: "u1", email: "owner@example.com", role: "owner" },
			organization: null,
			context: { fromPath: "/admin/soporte", topic: "general" },
		});

		expect(view.mailtoHref).toContain(encodeURIComponent("Sin organización"));
	});
});
