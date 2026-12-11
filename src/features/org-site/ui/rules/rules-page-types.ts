/**
 * features/org-site/ui/rules/rules-page-types.ts
 *
 * Tipo de labels de `/reglamento` (Fase 6, docs/ORG-SITE-IMPLEMENTATION-PLAN.md
 * §10.2), compartido por `RulesPage.tsx` y sus secciones. Separado de los
 * componentes para que cada archivo de sección importe solo lo que usa.
 *
 * `cards.yellow` / `.red` / `.blueTemp` / `reinforcements.limited` son
 * funciones `(n) => string` (mismo patrón que `VenueCardLabels.capacity`,
 * Fase 4) porque dependen de un número real para el plural ICU — se
 * resuelven en `page.tsx` con `t()` + el valor real.
 */

export type RulesPageLabels = {
	title: string;
	subtitle: string;
	share: string;
	anchors: { points: string; tiebreakers: string; cards: string; reinforcements: string };
	points: { title: string; win: string; draw: string; loss: string; ptsSuffix: string };
	tiebreakers: {
		title: string;
		points: string;
		head_to_head: string;
		goal_diff: string;
		goals_for: string;
	};
	cards: {
		title: string;
		yellowLabel: string;
		redLabel: string;
		blueLabel: string;
		yellow: (n: number) => string;
		red: (n: number) => string;
		blueTemp: (n: number) => string;
		blueYellow: string;
	};
	reinforcements: { title: string; limited: (n: number) => string; unlimited: string };
};
