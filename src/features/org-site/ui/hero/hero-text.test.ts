import { describe, expect, it } from "vitest";
import type { HeroTaglineView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";
import { deadlineText, liveText, splitTagline, taglineText, teamsText } from "./hero-text";

const labels = {
	live: {
		todayOne: "Hoy · {count} partido",
		todayMany: "Hoy · {count} partidos",
		since: "desde las {time}",
		next: "Próxima jornada · {date}",
		idle: "Temporada por arrancar",
	},
	tagline: {
		generated: "Ligas {categories} los {days} en {city}.",
		generatedPlain: "Ligas los {days} en {city}.",
		venuesOne: "{count} cancha.",
		venuesMany: "{count} canchas.",
	},
	cta: {
		register: "",
		contact: "",
		deadline: "Inscripciones hasta la jornada {matchday} · {league}",
	},
	rail: {
		title: "",
		registrationOpen: "",
		teamsOne: "{count} equipo",
		teamsMany: "{count} equipos",
		seeAll: "",
	},
	days: {
		lunes: "lunes",
		martes: "martes",
		miercoles: "miércoles",
		jueves: "jueves",
		viernes: "viernes",
		sabado: "sábado",
		domingo: "domingo",
	},
} as unknown as OrgHeroLabels;

describe("liveText", () => {
	it("hoy con hora, singular y plural", () => {
		expect(liveText({ kind: "today", count: 8, firstTimeLabel: "19:40" }, labels.live)).toBe(
			"Hoy · 8 partidos desde las 19:40",
		);
		expect(liveText({ kind: "today", count: 1, firstTimeLabel: null }, labels.live)).toBe(
			"Hoy · 1 partido",
		);
	});

	it("próxima jornada con y sin hora; idle", () => {
		expect(liveText({ kind: "next", dateLabel: "Martes", timeLabel: "19:40" }, labels.live)).toBe(
			"Próxima jornada · Martes · 19:40",
		);
		expect(liveText({ kind: "next", dateLabel: "Martes", timeLabel: null }, labels.live)).toBe(
			"Próxima jornada · Martes",
		);
		expect(liveText({ kind: "idle" }, labels.live)).toBe("Temporada por arrancar");
	});
});

describe("taglineText", () => {
	it("usa el «Acerca de» tal cual", () => {
		expect(taglineText({ kind: "about", text: "Hola. Soy yo." }, labels, "es")).toBe(
			"Hola. Soy yo.",
		);
	});

	it("genera con categorías en minúsculas, días y sedes", () => {
		const view: HeroTaglineView = {
			kind: "generated",
			categories: ["Libre", "Varonil"],
			days: ["martes", "jueves"],
			city: "Tijuana",
			venues: 2,
		};
		expect(taglineText(view, labels, "es")).toBe(
			"Ligas libre y varonil los martes y jueves en Tijuana. 2 canchas.",
		);
	});

	it("sin categorías ni sedes", () => {
		const view: HeroTaglineView = {
			kind: "generated",
			categories: [],
			days: ["lunes"],
			city: "Tijuana",
			venues: 0,
		};
		expect(taglineText(view, labels, "es")).toBe("Ligas los lunes en Tijuana.");
	});
});

describe("helpers", () => {
	it("splitTagline separa la primera oración", () => {
		expect(splitTagline("Una. Dos y tres.")).toEqual({ first: "Una.", rest: "Dos y tres." });
		expect(splitTagline("Sin punto")).toEqual({ first: "Sin punto", rest: "" });
	});

	it("deadlineText solo con inscripción y corte", () => {
		const cta = {
			kind: "register",
			href: "x",
			deadline: { league: "Liga Martes", cutoffMatchday: 4 },
		} as const;
		expect(deadlineText(cta, labels.cta)).toBe("Inscripciones hasta la jornada 4 · Liga Martes");
		expect(deadlineText({ kind: "contact", href: "x", deadline: null }, labels.cta)).toBeNull();
	});

	it("teamsText singular/plural", () => {
		expect(teamsText(1, labels.rail)).toBe("1 equipo");
		expect(teamsText(12, labels.rail)).toBe("12 equipos");
	});
});
