/**
 * features/org-site/lib/split-hero-name.ts
 *
 * Parte el nombre de la organización en dos tonos para el wordmark del hero y
 * elige su escala por longitud (H1 del hero). Nunca inventa una partición:
 *   - una palabra con mayúscula tras una minúscula ("NovoFut") → "Novo" + "Fut";
 *   - varias palabras → la última lleva el acento;
 *   - una palabra sin frontera ("Tijuana", "FMF") → un solo tono.
 */

import { titleCase } from "@/shared/lib/normalize";
import { HERO_NAME_TIERS } from "../constants";
import type { HeroNameView } from "../types";

const CAMEL_BOUNDARY = /^(\p{L}*\p{Ll})(\p{Lu}\p{Ll}+)$/u;

type NameParts = Pick<HeroNameView, "lead" | "accent">;

function resolveTier(length: number): HeroNameView["tier"] {
	if (length <= HERO_NAME_TIERS.lg) return "lg";
	return length <= HERO_NAME_TIERS.md ? "md" : "sm";
}

function splitSingleWord(word: string): NameParts {
	const match = CAMEL_BOUNDARY.exec(word);
	if (match) return { lead: match[1], accent: match[2] };
	// Todo en minúsculas se capitaliza; siglas o mayúsculas intermedias se respetan.
	return { lead: word === word.toLowerCase() ? titleCase(word) : word, accent: null };
}

function splitWords(words: string[]): NameParts {
	const titled = titleCase(words.join(" ")).split(" ");
	const accent = titled[titled.length - 1];
	return { lead: `${titled.slice(0, -1).join(" ")} `, accent };
}

export function splitHeroName(rawName: string): HeroNameView {
	const words = rawName.trim().split(/\s+/).filter(Boolean);
	const length = words.join(" ").length;
	if (words.length === 0) return { lead: "", accent: null, tier: "lg" };
	const parts = words.length === 1 ? splitSingleWord(words[0]) : splitWords(words);
	return { ...parts, tier: resolveTier(length) };
}
