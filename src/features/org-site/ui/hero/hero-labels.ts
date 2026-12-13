import type { DayOfWeek } from "@/db/schema";

/** Textos del hero (`org.site.hero.*`). Las plantillas usan `{marcador}` simple (los labels
 * llegan por `t.raw`, sin ICU); `hero-text.ts` las rellena. */
export type OrgHeroLabels = {
	verified: string;
	verifiedShort: string;
	teams: string;
	players: string;
	venues: string;
	live: { todayOne: string; todayMany: string; since: string; next: string; idle: string };
	tagline: { generated: string; generatedPlain: string; venuesOne: string; venuesMany: string };
	cta: { register: string; contact: string; deadline: string };
	rail: {
		title: string;
		registrationOpen: string;
		teamsOne: string;
		teamsMany: string;
		seeAll: string;
	};
	search: { title: string; titleNoCta: string; placeholder: string; suggestions: string };
	info: {
		directions: string;
		hours: string;
		follow: string;
		instagram: string;
		facebook: string;
		tiktok: string;
	};
	days: Record<DayOfWeek, string>;
	dayShort: Record<DayOfWeek, string>;
};
