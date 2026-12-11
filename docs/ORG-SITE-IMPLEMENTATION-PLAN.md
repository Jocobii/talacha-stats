# Plan de implementación — Sitio público de la organización (`features/org-site`)

> **Para el agente que implemente:** lee primero `AGENTS.md` completo (es la fuente
> de verdad) y después este documento de principio a fin. Este plan **no
> reemplaza** las reglas de `AGENTS.md`; las aterriza para esta tarea. Si algo de
> aquí choca con `AGENTS.md`, manda `AGENTS.md` y deja nota en el PR.
>
> **Referencia visual:** `design/org-site-mockup/` (ver §2). **Contexto de
> producto:** `docs/ORG-SUBDOMAIN-HOME-DESIGN-PROMPT.md` (qué datos existen y
> cuáles no).

---

## 0. Resumen

Rediseñar el sitio público de cada organización (subdominio
`{slug}.talachastats.com` → rewrite a `src/app/[locale]/(public)/org/[slug]/`)
siguiendo el mockup aprobado. Se implementa como un **slice FSD nuevo,
`features/org-site`**, con ViewModels, mappers puros con tests y secciones
de UI "tontas", y se usan los tokens de tema por organización que ya existen.

### Decisiones cerradas (no re-discutir)

| #   | Decisión                                                                                                                                                                                                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Arquitectura **opción B**: slice `features/org-site` + una sección de UI por bloque. Contrato uniforme por sección para que en el futuro el orden/visibilidad pueda venir de DB (opción C) sin reescribir. |
| D2  | El **reglamento** que se muestra en el sitio es el **de la organización** (`organization_config`, con defaults), no el de cada liga (`league_config`).                                                     |
| D3  | **Cero migraciones.** Todo sale de tablas existentes. Si algo del mockup requiere un dato inexistente, se elimina del UI (ver §11).                                                                        |
| D4  | El tema (colores + fuente) **ya lo resuelve `OrgThemeScope`** en `org/[slug]/layout.tsx`. No se crea un sistema de theming nuevo.                                                                          |
| D5  | Rollout detrás de un flag (§4) hasta validar visualmente; después se elimina el home viejo.                                                                                                                |

### Alcance por fases

| Fase | Entregable                                             | Commit(s)       |
| ---- | ------------------------------------------------------ | --------------- |
| 0    | Flag + esqueleto del slice                             | 1               |
| 1    | Primitivos de `shared/ui`                              | 1 por primitivo |
| 2    | Queries/DTOs públicos en `entities/`                   | 1 por query     |
| 3    | `features/org-site`: tipos, mappers (+tests), loader   | 2–3             |
| 4    | Secciones del home + `page.tsx` + i18n                 | 1 por sección   |
| 5    | Shell (header/footer) restyle + nav de Reglamento      | 1               |
| 6    | Página `/reglamento`                                   | 1               |
| 7    | Página de liga (encabezado + sidebar)                  | 2               |
| 8    | Estados vacíos + limpieza del home viejo + quitar flag | 2               |

Un commit por paso (convención del repo, commitlint). Mensajes en español,
formato convencional (`feat(org-site): …`, `refactor(shared-ui): …`).

---

## 1. Reglas de `AGENTS.md` que esta tarea toca de lleno

Repásalas antes de escribir código. Son las que más fácil se rompen al portar
un mockup HTML:

- **§3.1 FSD:** `app → features → entities → shared`. **Nunca feature → feature.**
  `org-site` **no puede importar** `org-hub`, `global-search` ni
  `organization-rules`. La composición entre features ocurre en `app/` (§6.3).
- **§3.3** Server Components por defecto. `"use client"` solo para las tabs de
  partidos y el menú mobile.
- **§3.5** Componentes ≤ 150 líneas (orquestador ≤ 80), funciones ≤ 20 líneas,
  magic strings/números en `constants.ts`.
- **§7.2a** Nada de `style={{}}` para layout o tipografía. Layout con
  `Stack/Inline/Grid/Center/Box` (`@/shared/ui/layout`), texto con
  `Typography`, tarjetas con `Card`. `style` inline **solo** para valores
  dinámicos (color de equipo, color de cancha). Si falta una variante,
  **se amplía `shared/ui`**, no se resuelve local.
- **§7.4** DTOs nombrados en `entities/`, nunca inline.
- **§17** Thin client: cálculo de estados (líder, estado de liga, W.O.) en
  backend/mapper, nunca en el componente.
- **§19** Toda lectura pasa por un mapper puro DTO → `XView`. Los componentes
  solo reciben `XView`. `titleCase()` (§5) se aplica en el mapper.
- **§14 Data siloing:** jamás exponer `phone`, `curpHash`, `notes`,
  `venue_rentals.*`, `referee_observations`, etc. en DTOs públicos.
- **§20** Tests obligatorios: cada mapper y cada helper puro de derivación, con
  casos de borde (vacíos, nulls, W.O., empates).
- **Next 16 / Tailwind 4 / Zod 4:** no asumas APIs de tu entrenamiento; revisa
  `node_modules/next/dist/docs/` (p. ej. `params` y `searchParams` son
  `Promise`).

---

## 2. Referencia visual

Carpeta `design/org-site-mockup/` (generada desde el HTML de la IA de diseño):

| Archivo                                          | Qué es                                                                     |
| ------------------------------------------------ | -------------------------------------------------------------------------- |
| `A1-home-movil.html`                             | Home 390px — **frame principal**                                           |
| `A2-home-escritorio.html`                        | Home 1440px                                                                |
| `A3-home-rojinegro-marcador.html`                | Mismo home con preset Rojinegro + fuente Marcador (solo demuestra theming) |
| `B1-liga-movil.html` / `B2-liga-escritorio.html` | Página de liga                                                             |
| `C-reglamento-movil.html`                        | Página de reglamento                                                       |
| `D-estados-vacios-movil.html`                    | Home de una org recién creada                                              |
| `00-bundle-original.html`                        | El bundle original (se abre en navegador para verlo renderizado)           |

Cada `A*/B*/C*/D*.html` es **código fuente legible** del prototipo: markup con
`style` inline + un `<script type="text/x-dc">` al final con los **datos de
ejemplo** (`renderVals()`) y la lógica de presentación (p. ej. colores de
ganador/perdedor). `{{var}}`, `<sc-for>` y `<sc-if>` son el templating del
prototipo: equivalen a `.map()` y render condicional.

> ⚠️ **Es un prototipo, no código a copiar.** Se toma de ahí la estructura,
> jerarquía, tamaños relativos y copy. Los estilos se re-expresan con tokens y
> primitivos (§3). Los datos de ejemplo NO van al código.

---

## 3. Traducción de tokens del mockup → tokens de la app

El mockup usa dos variables propias: `--p` (primario de la org) y `--a` (acento
de la org), más hex fijos. Dentro de `OrgThemeScope` ya existen equivalentes
(ver `shared/org-theme/css-vars.ts → tokensToScopeCssVars`). Mapeo obligatorio:

| Mockup                                        | App (Tailwind 4 / CSS var)                                                    | Uso                                        |
| --------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------ |
| `var(--p)` como **fill** (botón, tab activa)  | `bg-brand` / `--color-brand`                                                  | Fills íntegros                             |
| `var(--p)` como **texto/cifra/borde**         | `text-brand-ink` / `border-brand`                                             | Texto legible (ya ajustado a contraste AA) |
| `color-mix(in srgb, var(--p) 10%, …)`         | `bg-brand/10`, o `--tint-brand`                                               | Tintes                                     |
| `color-mix(… var(--p) 45%, #2a2a2a)` (bordes) | `--tint-brand-bd` o `border-brand/40`                                         | Bordes tintados                            |
| `var(--a)`                                    | `--color-skin-accent` → exponer utilidad `text-accent`/`bg-accent` (ver §5.6) | Muro de la fama, ranking, líder            |
| `#0a0a0a`                                     | `bg-pitch`                                                                    | Fondo página                               |
| `#111814`                                     | `--color-skin-surface`                                                        | Superficie de marca (logo box, cierre)     |
| `#141414`                                     | `bg-surface`                                                                  | Tarjetas                                   |
| `#1e1e1e`                                     | `bg-surface-2`                                                                | Elevada, chips                             |
| `#262626`                                     | `bg-surface-3`                                                                | Hover/inputs                               |
| `#2a2a2a` / `#353535`                         | `border-line` / `border-line-2`                                               | Bordes                                     |
| `#f5f5f5` / `#999` / `#555`                   | `text-ink` / `text-ink-2` / `text-ink-3`                                      | Texto                                      |
| `#fbbf24` / `#f87171` / `#60a5fa`             | `amber` / `rose` / `blue` (tokens existentes en `globals.css`)                | Semáforo                                   |
| `--tf` / `--tw` (fuente y peso de títulos)    | `font-display` (ya la cambia `OrgThemeScope` según `fontId`)                  | Títulos y cifras                           |
| `'Space Grotesk'`                             | `font-body`                                                                   | Cuerpo                                     |

**Verifica** en `shared/org-theme/fonts.ts` que los 4 `fontId`
(`brand`, `marcador`, `moderna`, `slab`) correspondan a las familias del mockup
(Barlow Condensed, Bebas Neue, Outfit, Roboto Slab). Si el peso por fuente
difiere (Bebas solo tiene 400; el resto 800), resuélvelo en `fonts.ts`/el
scope (p. ej. var `--font-display-weight`), **no** en cada componente.

Clases utilitarias del mockup → primitivo:

| Mockup                              | Primitivo                                                             |
| ----------------------------------- | --------------------------------------------------------------------- |
| `.t` (título condensado, uppercase) | `Typography variant="h2                                               | h3  | display"`+ nueva variante`siteTitle` si hace falta uppercase (§5.2) |
| `.num` (cifra grande, tabular)      | **nueva** `Typography variant="stat"` + prop de tamaño (§5.2)         |
| `.eyebrow`                          | **nueva** `Typography variant="eyebrow"` (§5.2)                       |
| `.card`                             | `Card`                                                                |
| `.chip`                             | **nuevo** `Chip` (§5.3)                                               |
| `.sh` (escudo de equipo)            | **nuevo** `TeamShield` (§5.1)                                         |
| `.av` (avatar circular con color)   | ampliar `Avatar` (§5.4)                                               |
| `.trunc` / `.clamp2`                | `Typography truncate` / nueva prop `clamp={2}`                        |
| `.wrap` (max 1280, padding 40)      | **nuevo** `SiteContainer` en `org-site/ui` o `PageShell` si encaja    |
| `.sec` (padding-top 72, gap 20)     | **nuevo** `SiteSection` en `org-site/ui` (título + acción + children) |

Escalas de `gap`/`pad` existentes: `none/xs/sm/md/lg/xl` = 0/4/8/16/24/32px.
El mockup usa 10, 12, 14, 18, 22px: **redondea al token más cercano**. Solo si
un valor es imprescindible (p. ej. `2xl` = 48px para separar secciones),
agrégalo a `shared/ui/layout/scales.ts` con nota.

---

## 4. Fase 0 — Flag y esqueleto

1. `features/org-site/constants.ts`:
   ```ts
   /** Rollout del rediseño. `?v=2` lo fuerza en cualquier org (QA). */
   export const ORG_SITE_V2_QUERY = { key: "v", value: "2" } as const;
   /** Slugs con el sitio nuevo por default (vacío hasta validar). */
   export const ORG_SITE_V2_SLUGS: readonly string[] = [];
   export const ORG_SITE_LIMITS = {
   	upcoming: 6,
   	recent: 6,
   	today: 8,
   	topScorers: 5,
   	storiesPerLeague: 4,
   } as const;
   /** Orden de secciones del home. Futuro: vendrá de DB (opción C). */
   export const ORG_HOME_SECTIONS = [
   	"hero",
   	"matches",
   	"stories",
   	"wallOfFame",
   	"leagues",
   	"venues",
   	"rules",
   	"closing",
   ] as const;
   ```
2. `features/org-site/lib/is-org-site-v2.ts` (puro, con test): recibe
   `slug` y `searchParams`, devuelve boolean.
3. En `org/[slug]/page.tsx`: si `isOrgSiteV2(...)` → renderiza `<OrgHomeV2 />`,
   si no → el home actual sin cambios. Al terminar la Fase 8 se borra la rama vieja.
4. Esqueleto: `features/org-site/{index.ts,types.ts,constants.ts,lib/,ui/}`.

---

## 5. Fase 1 — Primitivos en `shared/ui`

Cada primitivo: test de render (patrón de `Card.test.tsx`/`Badge.test.tsx`),
exportado desde `shared/ui/index.ts`, Server Component salvo que necesite
estado.

### 5.1 `TeamShield` (nuevo, `shared/ui/TeamShield.tsx`)

Los equipos **no tienen logo**, solo `teams.color` (nullable). El mockup usa un
escudo (rectángulo con base redondeada:
`border-radius: 7px 7px 50% 50% / 7px 7px 42% 42%`) con iniciales.

```ts
type TeamShieldProps = {
	teamId: string; // fallback de color con teamColorFromId
	name: string; // para iniciales y aria-label
	color: string | null;
	initials?: string | null; // si no, se derivan
	size?: "xs" | "sm" | "md" | "lg" | "xl"; // 26/32/40/56/72 px aprox.
};
```

- Color: `color ?? teamColorFromId(teamId)` (`shared/lib/team-color.ts`).
- **Tinta automática por contraste** (texto blanco u oscuro): usa
  `relativeLuminance`/`ensureContrast` de `shared/org-theme/contrast.ts`; el
  mockup usa `#fff` o `#1a1200` según fondo.
- Iniciales: helper puro `getTeamInitials(name)` en `shared/lib/` (con test):
  "Tigres del Valle" → "TV", "Unidos FC" → "UF", "Real Otay" → "RO",
  "Santos del Norte FC" → "SN". Ignorar stopwords (`de`, `del`, `la`, `los`,
  `las`, `y`) y sufijos (`FC`, `CF`, `F.C.`) salvo que sea la única palabra
  restante; máximo 2 letras; nombres de 1 palabra → 2 primeras letras.
- La forma de escudo va como clase en `globals.css` (`.shape-shield`) o
  `rounded-*` arbitrario definido **una vez** dentro del componente.
- `color` dinámico va por `style={{ backgroundColor }}` (permitido: valor
  dinámico, §7.2a).
- `TeamBadge` existente (`"use client"` innecesario) **no se toca** en esta
  tarea; agrega nota de deuda técnica.

### 5.2 `Typography`: variantes nuevas (`shared/ui/typography-scales.ts`)

| Variante    | Rol                                                 | Clases base sugeridas                                                  |
| ----------- | --------------------------------------------------- | ---------------------------------------------------------------------- |
| `eyebrow`   | Etiqueta superior ("LIGA MARTES · J5")              | `text-[11px] uppercase tracking-[0.14em] font-semibold` + tone `ink-2` |
| `stat`      | Cifra protagonista                                  | `font-display tabular-nums leading-[0.9] font-black`                   |
| `siteTitle` | Títulos de sección del sitio (uppercase condensado) | `font-display uppercase leading-[0.95] tracking-[0.01em] font-black`   |

Para `stat` y `siteTitle` agrega prop `size` con escala propia en el mismo
archivo de escalas (los valores arbitrarios viven **solo** ahí):

- `stat`: `sm` 30px · `md` 36–44px · `lg` 52px · `xl` 112–120px · `2xl` 140px
  (responsive: en mobile ~60% del valor desktop).
- `siteTitle`: `md` 30px · `lg` 44px · `xl` 52px · `hero` 64px mobile / 104px desktop.

Agrega también `clamp?: 2` (line-clamp) si `truncate` no cubre el caso.

### 5.3 `Chip` (nuevo, `shared/ui/Chip.tsx`)

Revisa primero `Badge.tsx` (usa `cva`). Si `Badge` puede crecer con
`size="chip"` + `tone` sin romper sus usos, amplíalo; si no, crea `Chip`:

- Altura 26px (sm 22px), `rounded-full`, `bg-surface-2 border-line text-ink`.
- `tone`: `neutral | brand | accent | amber | blue | rose`
  (bordes al ~40%, fondo al ~10%).
- `dot?: boolean` (puntito de color a la izquierda, para estado de liga).
- `icon?` opcional.

### 5.4 `Avatar`: ampliar

Hoy: `rounded-md`, tonos `brand|neutral`, sin color libre. Agregar sin romper
usos existentes:

- `shape?: "rounded" | "circle"` (default `rounded`).
- `color?: string | null` (fondo dinámico; tinta por contraste como en 5.1).
- `src?: string | null` (foto; `next/image`, `alt` = nombre). Si falla o es
  null → iniciales.
- Tamaños nuevos si hacen falta: `2xl` (96px) para el #1 del muro.

### 5.5 `StatTile`

Revisa si sirve para las tiles del hero (cifra + label). Si no, no lo fuerces:
la tile del hero vive en `org-site/ui/OrgHeroStat.tsx`.

### 5.6 Utilidad de color de acento

Exponer el acento de la org como utilidad Tailwind en `globals.css`
(`@theme`: `--color-accent: var(--color-skin-accent)` o equivalente en Tailwind 4)
para poder escribir `text-accent`, `border-accent/50`, `bg-accent/10` en vez
de `style`. Verifica que fuera de `OrgThemeScope` el default siga siendo ámbar
(`--color-skin-accent: var(--color-amber)` ya existe en `globals.css`).

---

## 6. Fase 2 — Datos: `entities/`

**Todas** las funciones nuevas se exportan desde `entities/organization/index.ts`
(sección "Público — sitio"), con DTO nombrado y JSDoc que explique de dónde
sale cada campo. Lógica de derivación pura → `entities/organization/lib/*.ts`
con test (patrón `derive-arranque-state.ts`).

### 6.1 Ampliar `OrgFeedMatch` (aditivo, no rompe consumidores)

Hoy no trae ids/colores de equipo ni el tipo de resultado. Agregar:

```ts
homeTeamId: string;
homeTeamColor: string | null;
awayTeamId: string;
awayTeamColor: string | null;
/** "played" | "walkover_home" | "walkover_away" | "scheduled" | … (status crudo) */
status: string;
/** número de jornada (matchdays.number ?? matches.matchday), null si no hay */
matchdayNumber: number | null;
isMakeup: boolean;
```

Afecta `getOrgUpcomingMatches`, `getOrgRecentResults`, `getOrgMatchesToday`.
El marcador W.O. (3-0) **ya** lo resuelve `resolveFeedScore`; no duplicar.

### 6.2 Ampliar `OrgTopScorer` (aditivo)

```ts
teamId: string | null;
teamColor: string | null;
avatarUrl: string | null; // global_players.avatarUrl
leagueName: string | null;
```

Revisa `getMergedLeagueScorers` (`entities/player/live-stats.ts`) **completo**
antes de tocar (AGENTS §1.7). Si el row no trae `teamId`, agrégalo ahí con
cuidado de no romper el ranking.

### 6.3 `getOrgPublicCounts(orgId): Promise<OrgPublicCounts>` (nueva)

```ts
export type OrgPublicCounts = {
	activeLeagues: number; // leagues.status = 'active'
	teams: number; // teams.status = 'active' en ligas activas
	players: number; // DISTINCT global_player_id con inscription activa
	// en equipos de ligas activas (vía inscriptions →
	// league_members). Definir en JSDoc qué cuenta.
	venues: number; // venues de la org
	seasonGoals: number; // reutiliza getOrgHubStats(orgId).totalGoals
};
```

- Una sola ida a DB por conteo, en `Promise.all`. Respeta scope por organización.
- Revisa si `getOrgHubStats` barre ligas **no activas** (hoy no filtra
  `status`); decide y documenta si "goles esta temporada" debe ser solo de
  ligas activas (recomendado: sí → agrega el filtro en una función nueva, no
  cambies la existente sin revisar sus consumidores).

### 6.4 `getOrgLeagueCards(orgId): Promise<OrgLeagueCardDto[]>` (nueva)

Por cada liga activa (orden actual: `asc(name)`):

```ts
export type OrgLeagueCardDto = {
	id: string;
	slug: string | null;
	name: string;
	category: string | null;
	dayOfWeek: string;
	season: string;
	teamsCount: number;
	lastJornada: number | null;
	leader: {
		teamId: string;
		teamName: string;
		teamColor: string | null;
		points: number;
		wins: number;
		draws: number;
		losses: number;
		played: number;
	} | null;
	topScorer: { playerId: string | null; fullName: string; goals: number } | null;
	status: LeagueSiteStatus; // ver abajo
	registrationCutoffMatchday: number | null;
};
export type LeagueSiteStatus =
	"regular" | "playoffs" | "registration_open" | "finished" | "not_started";
```

- Reutiliza `getLatestStandings` y `getMergedLeagueScorers` (como
  `getLeagueSnapshot`). Evita N+1 donde sea razonable; si no, `Promise.all` por
  liga es aceptable (pocas ligas por org).
- **Derivación del estado** en `entities/organization/lib/derive-league-site-status.ts`
  (puro + test), prioridad:
  1. `leagues.status = 'finished'` → `finished`
  2. existe `playoff_brackets.status = 'active'` para la liga → `playoffs`
  3. `registrationCutoffMatchday != null && (lastJornada ?? 0) < registrationCutoffMatchday` → `registration_open`
  4. `lastJornada == null` → `not_started`
  5. → `regular`
- Tests: cada rama + combinaciones (bracket activo **y** inscripciones abiertas → gana `playoffs`).

### 6.5 `getOrgPublicVenues(orgId): Promise<OrgPublicVenueDto[]>` (nueva)

```ts
export type OrgPublicVenueDto = {
	id: string;
	name: string;
	address: string | null;
	city: string | null;
	color: string;
	capacity: number;
	schedule: {
		leagueId: string;
		leagueName: string;
		leagueSlug: string | null;
		dayOfWeek: string;
		startTime: string;
		endTime: string;
	}[];
};
```

- Fuente: `venues` (org) + `league_venues` + `venue_time_windows`
  (`isActive = true`) **solo de ligas activas**.
- Varias ventanas de la misma liga/día → se devuelven todas; el mapper las une.
- **Prohibido** leer/exponer `venue_rentals`, `venues.notes` (§14).
- Canchas sin ninguna liga → se devuelven igual (`schedule: []`).

### 6.6 `getPublicOrganizationRules(orgId): Promise<PublicOrgRulesDto>` (nueva, D2)

Vive en `entities/organization-config/` (ya existe
`findOrganizationConfigOrDefaults`). **No** importar
`features/organization-rules` (es feature de admin; sería feature→feature).

```ts
export type PublicOrgRulesDto = {
	pointsWin: number;
	pointsDraw: number;
	tiebreakers: string[]; // sin "name" (criterio interno)
	yellowThreshold: number;
	redCardMatches: number;
	blueCardMeaning: "temp" | "yellow" | "none";
	reinforcementLimit: number | null;
};
```

Excluye `financeLevel`, `updatedAt` (no públicos).
Duración de la azul: el mockup dice "5 min". Busca dónde está ese valor en
código (constante del módulo de cédula/disciplina); si no existe como
constante, créala en `entities/organization-config/constants.ts` y úsala en
ambos lados. **No la hardcodees en el componente.**

### 6.7 Lo que ya existe y se reutiliza tal cual

`getPublicOrganization` (cache), `getOrgUpcomingMatches`,
`getOrgRecentResults`, `getOrgMatchesToday` (tras 6.1), `getOrgTopScorers`
(tras 6.2), `getOrgTheme`, `getLeagueZones`, `getPublicMatchdays`,
`getLatestStandings`, `searchTopScorers`.

---

## 7. Fase 3 — `features/org-site`: tipos, mappers, loader

### 7.1 Estructura

```
src/features/org-site/
├── index.ts                     # públicos: loader, secciones, tipos View, constantes
├── constants.ts                 # §4 + labels de días, formato de fechas
├── types.ts                     # todos los *View
├── lib/
│   ├── is-org-site-v2.ts (+test)
│   ├── map-org-hero.ts (+test)
│   ├── map-match-card.ts (+test)
│   ├── map-matches-section.ts (+test)   # tabs + defaultTab
│   ├── map-wall-of-fame.ts (+test)
│   ├── map-league-card.ts (+test)
│   ├── map-venue-card.ts (+test)
│   ├── map-rules.ts (+test)
│   ├── format-site-date.ts (+test)      # "Mar 9 dic", "19:40" en TZ de la org
│   └── get-org-home-view.ts             # SERVER ONLY, no se exporta al cliente
└── ui/
    ├── OrgHomeV2.tsx                    # orquestador ≤ 80 líneas
    ├── SiteSection.tsx  SiteContainer.tsx
    ├── hero/       OrgHero.tsx  OrgHeroStats.tsx  OrgHeroStat.tsx  OrgLogoMark.tsx
    ├── matches/    OrgMatchesSection.tsx  OrgMatchesTabs.tsx ("use client")
    │               UpcomingMatchCard.tsx  ResultMatchCard.tsx
    ├── stories/    OrgStoriesSection.tsx  StoryCard.tsx
    ├── wall/       OrgWallOfFame.tsx  WallOfFameLeader.tsx  WallOfFameCard.tsx
    ├── leagues/    OrgLeagueCards.tsx  LeagueCard.tsx  LeagueStatusChip.tsx
    ├── venues/     OrgVenues.tsx  VenueCard.tsx  VenueFieldArt.tsx
    ├── rules/      OrgRulesStrip.tsx  RuleTile.tsx  RulesFull.tsx (página §10)
    └── closing/    OrgClosing.tsx
```

### 7.2 ViewModels (`types.ts`) — contrato

```ts
export type TeamRefView = { id: string; name: string; initials: string; color: string | null };

export type OrgHeroView = {
	name: string;
	city: string;
	logoUrl: string | null;
	initial: string;
	isVerified: boolean;
	isTrial: boolean;
	stats: {
		seasonGoals: number;
		activeLeagues: number;
		teams: number;
		players: number;
		venues: number;
	};
	isEmpty: boolean; // sin partidos jugados → muestra "Temporada por arrancar" (frame D)
};

export type UpcomingMatchView = {
	id: string;
	leagueLabel: string; // "Liga Martes · J6" / "Liga Jueves · Recuperación"
	leagueHref: string | null;
	home: TeamRefView;
	away: TeamRefView;
	dateLabel: string; // "Mar 9 dic"
	timeLabel: string | null; // "19:40" — null si no hay kickoffAt
	venueName: string | null;
};

export type ResultMatchView = {
	id: string;
	leagueLabel: string;
	leagueHref: string | null;
	home: TeamRefView;
	away: TeamRefView;
	homeScore: number;
	awayScore: number;
	outcome: "home" | "away" | "draw";
	isWalkover: boolean;
	noteKey: "final" | "draw" | "walkover"; // el texto lo resuelve i18n
};

export type MatchesTab = "today" | "upcoming" | "results";
export type MatchesSectionView = {
	today: UpcomingMatchView[];
	upcoming: UpcomingMatchView[];
	results: ResultMatchView[];
	defaultTab: MatchesTab; // regla en el mapper (7.3)
	isEmpty: boolean; // las tres vacías
};

/** Estructuralmente compatible con `Story` de org-hub — SIN importarlo (FSD). */
export type StoryView = {
	eyebrow: string;
	tag: string | null;
	headline: string;
	stat: string;
	context: string;
};

export type ScorerView = {
	playerId: string | null;
	name: string;
	initials: string;
	avatarUrl: string | null;
	goals: number;
	team: TeamRefView | null;
	position: number;
	href: string | null;
};
export type WallOfFameView = { leader: ScorerView | null; rest: ScorerView[]; isEmpty: boolean };

export type LeagueCardView = {
	id: string;
	name: string;
	href: string | null;
	chips: string[]; // [category, día, season] ya formateados
	jornada: number | null;
	status: { key: LeagueSiteStatusKey; cutoffMatchday: number | null };
	leader: { team: TeamRefView; points: number } | null;
	topScorer: { name: string; goals: number } | null;
	teamsCount: number;
	links: { table: string; scorers: string; matchday: string } | null;
};

export type VenueCardView = {
	id: string;
	name: string;
	address: string | null;
	color: string;
	capacity: number;
	schedule: { leagueName: string; leagueHref: string | null; label: string }[];
}; // "Martes 19:40–22:10"

export type RuleTileView = {
	key: "win" | "draw" | "yellow" | "red" | "blue" | "reinforcements";
	value: string;
	tone: "brand" | "ink" | "amber" | "rose" | "blue";
};
export type RulesView = { tiles: RuleTileView[]; tiebreakers: string[]; raw: PublicOrgRulesDto };

export type OrgHomeView = {
	hero: OrgHeroView;
	matches: MatchesSectionView;
	wallOfFame: WallOfFameView;
	leagues: LeagueCardView[];
	venues: VenueCardView[];
	rules: RulesView;
	rankingHref: string;
};
```

Los textos visibles (labels, "Ganado por default…", días de la semana) **no**
viven en los View salvo nombres propios: se resuelven con i18n en el Server
Component que pinta (§9). Los mappers devuelven claves (`noteKey`, `status.key`).

### 7.3 Reglas de los mappers (todas con test)

- **`titleCase()`** en todo nombre de persona/equipo/liga (AGENTS §5).
- **`map-matches-section`**: `defaultTab = today.length > 0 ? "today" :
upcoming.length > 0 ? "upcoming" : results.length > 0 ? "results" : "upcoming"`.
  Tests: las 4 ramas.
- **`map-match-card`**:
  - `outcome` por marcador; `isWalkover` si status `walkover_home|away`
    (marcador ya viene 3-0 del DTO).
  - `leagueLabel`: `"{liga corta} · J{n}"`; si `isMakeup` → `"· Recuperación"`.
    "Liga corta": si el nombre contiene `" — "`, toma la parte antes (ej.
    "Liga Martes — Fut7 Nueva Tijuana" → "Liga Martes"). Test.
  - `timeLabel = null` si `kickoffAt` es null (liga sin sorteo). **No inventar hora.**
  - **Nunca** agregar número de cancha ("C1"): no existe en DB.
- **`format-site-date`**: zona horaria `America/Tijuana` (o la de la org si
  existe en config; verifica). `Intl.DateTimeFormat("es-MX")`. Ojo: `matchDate`
  es `date` ("YYYY-MM-DD") — parsear sin corrimiento de zona. Tests con fechas
  de borde (medianoche, cambio de horario).
- **`map-wall-of-fame`**: `leader` = posición 1; `rest` = 2..5. Empates en goles:
  conservar orden del DTO, posiciones consecutivas (no compartir lugar) —
  documentar. `href` = `/player/{playerId}` (ruta scoped existente) o null.
- **`map-league-card`**: chips en orden `[category?, día capitalizado, season]`,
  omitiendo nulls. `links` = `/{slug}?tab=tabla|goleadores|jornada`, null si no
  hay slug.
- **`map-venue-card`**: agrupa ventanas por liga+día → `"Martes 19:40–22:10"`;
  ventanas múltiples del mismo día → `"Martes 09:00–11:00 · 19:40–22:10"`.
  Ordena días lunes→domingo (constante `WEEKDAY_ORDER`).
- **`map-rules`**: tiles en orden fijo win, draw, yellow, red, blue (omitir si
  `blueCardMeaning === "none"`), reinforcements (`null` → "Libre"). Si
  `blueCardMeaning === "yellow"` el tile dice "cuenta como amarilla".
  `tiebreakers` sin `"name"`.
- **`map-org-hero`**: `initial` = primera letra significativa del nombre;
  `isVerified = status === "verified"`; `isEmpty = seasonGoals === 0 && no hay resultados`.

### 7.4 Loader `get-org-home-view.ts` (server only)

```ts
export async function getOrgHomeView(org: PublicOrganization): Promise<OrgHomeView>;
```

- Recibe la org ya resuelta (`getPublicOrganization` está en `cache()`).
- Un solo `Promise.all` con: counts, today, upcoming, recent, topScorers,
  leagueCards, venues, rules. Después aplica mappers. ≤ 20 líneas: divide en
  `fetchOrgHomeData()` + `mapOrgHomeView()`.
- No se exporta desde `index.ts` hacia el cliente; si `index.ts` lo exporta,
  el archivo del loader debe importar `server-only` (o el patrón que use el
  repo para módulos SOLO SERVER, ver `features/organization-rules/rules.ts`).

---

## 8. Fase 4 — Secciones del home

Contrato uniforme de cada sección (para la futura opción C):

```ts
type SectionProps<V> = { view: V; labels: Record<string, string> /* tipado por sección */ };
```

Cada sección: Server Component (salvo tabs), ≤ 150 líneas, envuelta en
`SiteSection` (título `siteTitle`, eyebrow opcional, acción a la derecha),
**con estado vacío propio** (§8.9), sin fetch, sin lógica de negocio.

Orden de render = `ORG_HOME_SECTIONS`. Desktop: contenido en `SiteContainer`
(max-w 1280). Mobile 390: padding lateral 16–20px.

### 8.1 Hero (`hero/`) — ref A1/A2 `<!-- HERO -->`

- Fondo: degradados radiales con `brand` (arriba-derecha ~28%) y `accent`
  (abajo-izquierda ~16%) sobre `pitch` + SVG de líneas de cancha a 7% de
  opacidad (`aria-hidden`). Los degradados con color de tema: clase en
  `globals.css` (`.org-hero-bg`) usando las CSS vars, no `style`.
- Izquierda: `OrgLogoMark` (112px desktop / ~72 mobile; `logoUrl` con
  `next/image` o inicial sobre `skin-surface` con borde `brand` + halo
  `ring` 8px al 12%), eyebrow con ícono de pin "Tijuana", `Chip tone="brand"`
  "Organización verificada" (solo si `isVerified`), nombre en
  `siteTitle size="hero"`.
- **Slot de búsqueda**: `OrgHero` recibe `search: ReactNode`. El `page.tsx`
  le pasa `<GlobalSearch …/>` (feature distinta → composición en `app`, §1).
  Ajusta estilos del input de `GlobalSearch` solo vía `className`/props que ya
  acepte; si no acepta, agrega prop `variant="hero"` en `global-search`
  (cambio mínimo, en su propio commit).
- Derecha (`OrgHeroStats`): tile grande "318 goles esta temporada" (stat xl,
  `brand`) a todo el ancho + 4 tiles (ligas activas, equipos, jugadores,
  canchas). Mobile: tile grande + grid 2×2.
- Banner de prueba: reutilizar `TrialWarning` existente
  (`org/[slug]/[leagueSlug]/TrialWarning.tsx`) arriba del hero cuando
  `isTrial`. (Si se mueve de carpeta, en commit aparte.)

### 8.2 Partidos (`matches/`) — ref `<!-- PARTIDOS -->`

- `OrgMatchesSection` (server) pinta título + pasa a `OrgMatchesTabs`
  (`"use client"`) las tres listas **ya renderizadas como children/slots** o
  los Views; el client solo guarda `activeTab` (`useState(view.defaultTab)`).
  Tabs con `role="tablist"`/`aria-selected`, navegables con teclado.
- `UpcomingMatchCard`: eyebrow `leagueLabel` truncado; dos filas
  `TeamShield md + nombre truncado`; columna derecha con `timeLabel` (stat md,
  `brand`) y `dateLabel` debajo; si `timeLabel` es null, mostrar solo la fecha
  grande. Footer con ícono pin + `venueName` (oculto si null).
- `ResultMatchCard`: header eyebrow + `Chip` "W.O." si `isWalkover`; filas
  equipo + marcador (`stat`); ganador `text-brand-ink` peso 700, perdedor
  `ink-3`, empate ambos `ink`. Footer: nota i18n por `noteKey`.
- Layout: mobile carrusel horizontal con scroll-snap (clase utilitaria, sin JS);
  desktop `Grid` auto-fill min 320px.
- Tab "Hoy" vacía (pero otras no): mensaje compacto de una línea
  ("No hay partidos hoy · Ver próximos" → cambia de tab). **Nunca** el bloque
  gigante vacío del home actual.
- Link "Ver todas las jornadas →" → `buildOrgNav` ya resuelve la ruta
  (`/jornadas` o tab de la liga única); recibe `href` por props.

### 8.3 Historias (`stories/`) — ref `<!-- HISTORIAS -->`

- `buildLeagueStories` vive en `features/org-hub` → **se invoca en
  `page.tsx`** (capa app) por cada liga con su `LeagueSnapshot`, y el
  resultado se pasa a `OrgStoriesSection` como `StoryView[]` (tipo estructural,
  §7.2). Limitar a `ORG_SITE_LIMITS.storiesPerLeague` y aplanar.
- `StoryCard`: `aspect-[9/16]`, `max-h-[520px]`, radio 20px, padding 22px,
  eyebrow + tag (chip pequeño) arriba; abajo headline (`siteTitle md`, clamp 2),
  `stat 2xl` (color según tipo: goleo → brand, líder → amber, ritmo → accent,
  temporada → ink), context, y el dominio del subdominio en `ink-3` 11px
  (marca de agua para screenshots — ver `docs/viral-content-watermark.md`).
- Fondos por tipo de historia: 4 clases en `globals.css`
  (`.story-bg-goleo|lider|ritmo|temporada`) usando CSS vars del tema.
  El tipo se deriva del `tag`/orden de `buildLeagueStories` — **si no hay forma
  limpia de saberlo**, agregar campo `kind` a `Story` en `org-hub` (cambio
  aditivo en su propio commit).
- Mobile: carrusel horizontal snap; desktop: grid auto-fill min 260px.
- Sin historias → la sección **no se renderiza**.

### 8.4 Muro de la fama (`wall/`) — ref `<!-- MURO -->`

- Encabezado: eyebrow `accent` "Top goleadores · toda la organización", título
  `siteTitle xl`. A la derecha (desktop) / debajo (mobile) CTA con borde
  punteado `accent`: "¿Quién es el rey de la ciudad? **Ver ranking global →**"
  (`rankingHref`; mismo criterio que `resolveRankingHref` actual — muévelo a
  `org-site/lib` con test).
- `WallOfFameLeader` (#1): tarjeta grande (`row-span-2` en desktop), borde
  `accent/55`, degradado radial accent, ícono corona, `Avatar 2xl circle`,
  nombre, equipo con `TeamShield`, cifra `stat 2xl` en `brand` + "goles".
- `WallOfFameCard` (#2–#5): posición `#n` (`stat sm`, color de posición en
  `constants`), goles `stat lg` `brand`, avatar `lg circle` con color del
  equipo, nombre truncado, equipo.
- Vacío → frame D: "Aún no hay goles — el primero se lleva la corona."

### 8.5 Ligas activas (`leagues/`) — ref `<!-- LIGAS -->`

- `LeagueCard`: `Card` con `border-t-[3px]` color de estado; título
  `siteTitle md clamp 2` (min-h para alinear grid); chips; caja `surface-2`
  con "Jornada **5**" + `LeagueStatusChip` (dot + texto i18n; colores:
  regular → brand, playoffs → amber, registration_open → blue con
  "hasta J{cutoff}", finished → ink-3, not_started → ink-2); filas con ícono:
  trofeo `accent` "Líder · {equipo} · {pts} pts", balón `brand` "Goleador ·
  {nombre} · {goles}", personas "N equipos"; abajo 3 botones: **Tabla**
  (primario `bg-brand text-pitch`), **Goleo**, **Jornada**.
- Grid auto-fill min 340px; 1 liga → la tarjeta ocupa ancho completo en
  desktop con layout horizontal opcional (ver A1 vs A2).
- Vacío: "Muy pronto arranca la primera liga · Comparte el sitio para que te
  encuentren." + botón compartir.

### 8.6 Canchas (`venues/`) — ref `<!-- CANCHAS -->`

- `VenueCard`: columna izquierda 180px (`VenueFieldArt`: degradado con
  `venue.color` + SVG de cancha a 35%; `style` permitido por color dinámico),
  chip "{n} canchas" abajo-izq; derecha: nombre `siteTitle md`, dirección
  `ink-2`, separador, eyebrow "Aquí se juega", lista `schedule` (barra 4×20 con
  color de cancha + liga + horario `ink-2`).
- **Sin** botón "Rentar", "Cómo llegar", fotos ni precios (§11).
- Sin canchas → la sección **no se renderiza**.

### 8.7 Reglamento en corto (`rules/`) — ref `<!-- REGLAMENTO -->`

- Grid auto-fill min 180px de `RuleTile`: ícono (mini-tarjeta de color /
  círculo según `key`, mapa en `constants`), `value` (`stat md` con `tone`),
  label i18n.
- Link "Ver reglamento completo →" a `/reglamento` (Fase 6).
- Siempre se renderiza (hay defaults).

### 8.8 Cierre + footer (`closing/`) — ref `<!-- CIERRE -->`

- Banda con degradado `brand` desde abajo sobre `skin-surface`, eyebrow ciudad,
  nombre `siteTitle` gigante, frase "Tablas, goleo y resultados de cada jornada,
  en un solo link.", botones "Ver ligas" (→ `#ligas`) y "Compartir"
  (`ShareButton` existente de `shared/ui`).
- Footer lo da el shell (Fase 5).

### 8.9 Estados vacíos (frame D)

| Sección    | Condición     | Comportamiento                                                                                         |
| ---------- | ------------- | ------------------------------------------------------------------------------------------------------ |
| Hero stats | `isEmpty`     | Reemplaza tile grande por "Temporada por arrancar · Las cifras aparecen con el primer partido."        |
| Partidos   | `isEmpty`     | Tarjeta compacta "La primera jornada está por arrancar · Aquí verás horarios y marcadores." (sin tabs) |
| Historias  | sin historias | no se renderiza                                                                                        |
| Muro       | `isEmpty`     | "Aún no hay goles · El primero se lleva la corona."                                                    |
| Ligas      | 0 ligas       | "Muy pronto arranca la primera liga" + compartir                                                       |
| Canchas    | 0             | no se renderiza                                                                                        |
| Reglamento | —             | siempre (defaults)                                                                                     |

Usa `EmptyState` de `shared/ui` si su diseño encaja con variante compacta; si
no, ampliarlo (`size="compact"`).

---

## 9. i18n

- Namespace existente **`org`** (`src/shared/i18n/messages/{es,en}/org.json`).
  Agregar subárbol **`site`**. `en` obligatorio (traducción razonable).
- Labels se resuelven en el Server Component (`getTranslations("org")`) y se
  pasan como props tipadas — mismo patrón que `OrgShellLabels` hoy.
- Plurales con ICU (`{count, plural, one {# liga activa} other {# ligas activas}}`).

Claves mínimas (`org.site.*`):

```
hero.verified, hero.seasonGoals, hero.activeLeagues, hero.teams, hero.players,
hero.venues, hero.emptyTitle, hero.emptyBody, hero.searchPlaceholder
matches.title, matches.tabs.today, matches.tabs.upcoming, matches.tabs.results,
matches.todayEmpty, matches.seeUpcoming, matches.emptyTitle, matches.emptyBody,
matches.walkover, matches.note.final, matches.note.draw, matches.note.walkover,
matches.makeup, matches.allMatchdays
stories.title, stories.subtitle
wall.eyebrow, wall.title, wall.goals, wall.ctaQuestion, wall.ctaLink,
wall.emptyTitle, wall.emptyBody
leagues.title, leagues.matchday, leagues.leader, leagues.topScorer,
leagues.topScorerFemale?, leagues.teams, leagues.actions.table,
leagues.actions.scorers, leagues.actions.matchday,
leagues.status.regular, leagues.status.playoffs,
leagues.status.registrationOpen ("Inscripciones abiertas · hasta J{n}"),
leagues.status.finished, leagues.status.notStarted, leagues.emptyTitle, leagues.emptyBody
venues.title, venues.capacity ({n, plural…} canchas), venues.playedHere
rules.title, rules.seeAll, rules.win, rules.draw, rules.yellow, rules.red,
rules.blueTemp, rules.blueYellow, rules.reinforcements, rules.unlimited,
rules.page.* (Fase 6)
closing.tagline, closing.seeLeagues, closing.share
weekdays.lunes … weekdays.domingo
```

Reutiliza claves existentes de `org.home.universalSearch.*` para el buscador.

> "Goleadora" (liga femenil) en el mockup: **no** inferir género; usar
> "Goleo" neutro salvo que `leagues.category` contenga "Femenil" (decidir en
> mapper con constante `FEMALE_CATEGORY_PATTERN`, test incluido) — o
> simplemente usar siempre el neutro. Documenta la elección.

---

## 10. Fase 5–7 — Shell, Reglamento y Liga

### 10.1 Shell (`org/[slug]/OrgShellHeader.tsx`, `OrgShellFooter.tsx`, `org-nav.ts`)

- Restyle según mockup (header 72px, logo box 40px con borde `brand`, nombre
  `siteTitle` 22px, nav con hover `surface`, activo `brand-ink` + `bg-brand/10`,
  botón "Compartir" a la derecha). Mantener `OrgShellMobileMenu`.
- `org-nav.ts`: **Reglamento** `href: "/reglamento"` (deja de ser "Pronto").
  Análisis sigue `null`. Actualizar `resolveActiveNavId` (`/reglamento` →
  `"reglamento"`) y **su test** (agrega casos).
- Footer: igual al actual pero restyle (Powered by, link ciudad, compartir).
- Estos archivos están en `app/`; si al restyle superan 150 líneas, partir.
  (Opcional: mover el shell a `features/org-site/ui/shell/` en commit aparte.)

### 10.2 Página `/reglamento` — ref `C-reglamento-movil.html`

- Ruta nueva: `src/app/[locale]/(public)/org/[slug]/reglamento/page.tsx`
  (+ `generateMetadata` con canónica de subdominio usando
  `buildOrgLocaleAlternates(appLocale, slug, "/reglamento")`).
- Datos: `getPublicOrganizationRules(org.id)` → `mapRules` → `RulesFull`.
- Contenido: título + bajada "Cómo se suman puntos, cómo se rompen empates y qué
  pasa con las tarjetas."; anclas (Puntos · Desempate · Tarjetas · Refuerzos);
  sistema de puntos (victoria/empate/derrota=0); criterios de desempate
  numerados con descripción i18n por criterio (`points`, `head_to_head`,
  `goal_diff`, `goals_for`); tarjetas (amarilla, roja, azul con texto
  explicativo según `blueCardMeaning`); refuerzos; botón "Compartir reglamento".
- Agregar la ruta al `sitemap.ts` si las rutas de org están ahí.

### 10.3 Página de liga — ref `B1/B2`

Alcance acotado (las tabs ya existen en `[leagueSlug]/LeaguePublicTabs.tsx`):

1. **Encabezado de liga** nuevo (`features/org-site/ui/league/LeagueHeader.tsx`):
   breadcrumb "Ligas / Liga Martes", nombre, chips, jornada + estado (reusar
   `LeagueStatusChip` y `mapLeagueCard` → crear
   `getPublicLeagueHeader(leagueId)` reutilizando 6.4 para una liga), líder y
   goleador, botón compartir (`ShareLeagueButton` existente).
2. **Tabla**: restyle con zonas de `getLeagueZones` (barra lateral de color +
   leyenda "Liguilla (1–6) · …"); escudos `TeamShield`; columnas desktop
   Pos/Equipo/PJ/G/E/P/GF/GC/DG/Pts; mobile Pos/Equipo/PJ/DG/Pts + scroll.
3. **Sidebar desktop** (B2 `<!-- SIDEBAR -->`): "Próxima jornada · J6 · fecha"
   - tarjeta de cancha (de `getOrgPublicVenues` filtrado por liga).
4. **Liguilla "Proyección"** (B2): bracket proyectado desde la tabla actual +
   zonas, **solo si no existe bracket real**; si existe, el `PublicBracketView`
   actual. Derivación pura con test en `org-site/lib/project-bracket.ts`
   (seeding 1vs8, 2vs7… y byes según tamaño de zona, mismo criterio que
   `features/playoffs` — **léelo y replica el contrato, no lo importes**; si la
   lógica es idéntica, bájala a `entities/` o `shared/` en commit aparte).
   _Si esto crece, se pospone a un PR siguiente._
5. Goleadores/Jornada/Sancionados: solo restyle con los primitivos nuevos.

---

## 11. Lo que NO se implementa (no existe en DB)

Aunque el mockup lo sugiera o deje espacio:

- ❌ Número de cancha en partidos ("Cancha Pípila **· C1**").
- ❌ Botón "Rentar", precios, disponibilidad, `venue_rentals` de cualquier forma.
- ❌ Fotos de canchas, mapas, "Cómo llegar", portada de la org, descripción.
- ❌ WhatsApp, teléfono, redes, link a Facebook Live, formulario de inscripción.
- ❌ MVP, asistencias. ("Héroe de la jornada": `getJornadaHonor` ya corre sobre V2 desde jul 2026; ver `docs/V1-REMOVAL-PLAN.md` P3.)
- ❌ Patrocinadores, noticias, galería.
- ❌ Cualquier texto o cifra hardcodeada del mockup (Tigres del Valle, 318, etc.).

---

## 12. Testing y verificación

**Unit (vitest)** — obligatorios:

- `shared/lib/get-team-initials` · `TeamShield` (render, fallback de color, tinta) ·
  `Chip` · variantes nuevas de `Typography` · `Avatar` (src/fallback/circle).
- `entities/organization/lib/derive-league-site-status` (todas las ramas).
- Todos los `features/org-site/lib/*` (§7.3), incluyendo vacíos y nulls.
- `org-nav.test` actualizado.
- Mocks estrictos (§20.3): los mappers no tocan DB; el loader no se testea con
  DB real.

**Checks** (§12 de AGENTS): `pnpm lint`, `pnpm typecheck` (o `tsc --noEmit`),
`pnpm test`. Ningún archivo nuevo > 150 líneas; ninguna función > 20.

**Visual** (manual, con `pnpm dev`):

1. `http://fut7-nueva-tijuana.localhost:3000/?v=2` — comparar contra
   `A1` (DevTools 390px) y `A2` (1440px).
2. Cambiar el tema de la org en admin (preset Rojinegro + fuente Marcador) →
   comparar con `A3`: **todo** lo que en el mockup es `--p/--a` debe cambiar.
3. Org vacía (crear una nueva con el simulador o sin ligas) → comparar con `D`.
4. Org en `trial` → banner visible.
5. Liga sin sorteo (sin `kickoffAt`/`venueId`) → tarjetas sin hora/cancha se ven completas.
6. Nombres largos ("Daniel Martínez Hernández", "Santos del Norte FC") truncan bien en 390px.
7. Teclado: tabs de partidos navegables, foco visible, `aria-*` correctos.
8. `/reglamento` y página de liga contra `B1/B2/C`.

**E2E (Playwright, opcional pero recomendado):** smoke del home v2 (renderiza
hero, cambia de tab, link a liga funciona).

---

## 13. Checklist de "terminado"

- [x] Todas las secciones del home renderizan con datos reales y con org vacía.
- [x] Ningún import feature→feature; composición en `app/`.
- [x] Cero `style={{}}` de layout/tipografía; `style` solo para colores dinámicos
      (único uso: `VenueCard.tsx`, color de cancha).
- [x] Todo texto visible viene de `org.json` (es + en).
- [x] DTOs públicos sin campos privados (§14); nada de `venue_rentals`.
- [x] Tests nuevos pasan; lint y typecheck limpios.
- [x] Reglamento activo en el nav y página `/reglamento` funcionando.
- [ ] Validación visual hecha en los 8 puntos de §12. **Pendiente** — requiere
      `pnpm dev` + revisión manual contra los mockups; no se hizo durante la
      implementación remota (sin navegador/DevTools en este entorno).
- [x] Al final (Fase 8): borrar home viejo (`OrgWallOfFame*`, `OrgTodaysMatches`,
      `OrgLeaguesGrid`, `OrgLeagueRow`, `OrgLeagueCard`, `OrgHomeHero`,
      `OrgStatCard`, `LeagueSnapshotCard` — `OrgMatchFeed` se queda, lo sigue
      usando `/jornadas`), quitar flag y `?v=2`.
- [x] Actualizar `AGENTS.md §1.6` con el módulo `org-site` y
      `docs/SUBDOMINIOS-MULTITENANT.md` (Reglamento ya no es "Pronto").

**Estado de §10.3 (página de liga):** ítems 1 (encabezado) y 2 (tabla) del
listado de arriba — hechos (Fase 7a, commit `cde1686`). Ítem 4 (liguilla
"Proyección") sigue fuera de alcance por la decisión #3 de §14 (solo se
muestra el bracket real cuando existe; la proyección propia no se construyó).
Ítems 3 (sidebar "próxima jornada" + tarjeta de cancha) y 5 (restyle de
Goleadores/Jornada/Sancionados) quedaron pendientes al cerrar la Fase 8 — ítem
5 es la Fase 9 (ver abajo). Ítem 3 sigue abierto, sin fase asignada todavía.

## 14. Decisiones resueltas (ya no son dudas abiertas)

Jocobi confirmó avanzar; estas 4 quedaron resueltas con el criterio más simple
y reversible. Si alguna no encaja al implementar, ajusta aquí y en el código
en el mismo commit.

1. **"Jugadores" en el hero** = jugadores únicos (`global_player_id`) con una
   `inscription` **activa** (vía `league_members` en estado activo) en un
   equipo **activo** de una liga **activa** de la organización. Es el roster
   vigente, no el histórico acumulado. `getOrgPublicCounts.players` implementa
   exactamente esto (§6.3).
2. **"Goles esta temporada"** reutiliza `getOrgHubStats(orgId).totalGoals`
   **tal cual existe hoy** (no filtra por `status` de liga — suma todas las
   ligas de la org). No se introduce un filtro nuevo en esta tarea: cambiar
   ese comportamiento es una decisión de producto aparte, no un efecto
   colateral de este rediseño.
3. **Liguilla proyectada** (§10.3.4, "Proyección") queda **fuera de este PR**.
   La página de liga en esta entrega muestra el bracket real
   (`PublicBracketView` existente) cuando existe, y **no** muestra nada de
   liguilla cuando no existe (en vez de inventar una proyección). La
   proyección queda como follow-up explícito, no se bloquea el resto del PR.
4. **"Goleadora"** no se usa. El copy es siempre neutro: **"Goleo"**/
   "Goleador(a)" se evita del todo — se usa "Goleo" como label y el nombre
   propio del jugador/a para identidad, sin inferir género por categoría.

---

## 15. Fase 9 — Restyle Goleadores / Jornada / Sancionados (página de liga)

Continuación de §10.3 ítem 5. Las tabs ya existen en
`[leagueSlug]/LeaguePublicTabs.tsx`; el alcance es **solo restyle** con los
primitivos nuevos del slice (`Typography`, `Chip`, `TeamShield`, `Avatar`),
sin tocar datos/queries — mismos props/fuente de datos que hoy.

- **Goleadores** (tabla de top scorers de la liga, hoy componente propio o
  compartido — ubicar el componente real antes de tocarlo): escudos
  `TeamShield` en vez de iniciales planas si no las trae ya; tipografía
  (`Typography` variants) en vez de clases sueltas; fila destacada para el
  líder si el mockup lo pide.
- **Jornada** (vista de partidos de una jornada específica, `MatchdayPublicView`
  o similar — localizar): restyle de las tarjetas de partido con los mismos
  primitivos que ya usa `MatchesSectionView`/`StoryView` del home (Fase 4), sin
  duplicar lógica — si el componente de tarjeta de partido del home es
  reutilizable aquí, impórtalo vía `features/org-site` (mismo slice, no es
  cross-feature); si es de otra feature, documenta la duplicación inline como
  se hizo con `getPlayerInitials`/`resolveLeagueStatusTone`.
- **Sancionados** (`SuspendedList` o similar — localizar): restyle con `Chip`
  para el tipo de sanción/jornadas restantes, `TeamShield`/`Avatar` para
  jugador y equipo.
- Mantener ≤150 líneas por archivo / ≤20 por función (§3.5 AGENTS.md); partir
  si hace falta, como en Fase 6 (`RulesPage`).
- Verificación: `tsc --noEmit`, `eslint` y `vitest run` sobre los archivos
  tocados — el usuario corre los comandos (preferencia vigente desde Fase 6).

---

## 16. Fase E — Índice de ligas (`/ligas`) y selector "Cambiar liga"

Ref: mockup v2 del sitio público (frames "E · Ligas (índice) — móvil/escritorio"
y "E · Cambiar liga desde la página de liga — móvil"). Análisis de factibilidad
contra el schema hecho el 2026-12-10: **todo sale de tablas existentes, cero
migraciones (D3 sigue vigente).**

### 16.1 Decisiones cerradas

| #   | Decisión                                                                                                                                                                                                                                                                                                       |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | **Sin número de cancha** ("C1", "Pípila · C1") en ninguna vista — confirma §11. No se agrega `matches.court_number`.                                                                                                                                                                                           |
| E2  | **Temporadas anteriores — quién se muestra:** si la liga tiene bracket con la final resuelta → label **"Campeón"** + ganador de la final. Si no hubo liguilla en la app → label **"1er lugar"** + el equipo que quedó 1º en la tabla final (`getLatestStandings`). Nunca se llama "Campeón" al 1º de la tabla. |
| E3  | Copy neutro de goleo (decisión #4 de §14): no se usa "Goleadora" aunque el mockup de escritorio lo traiga.                                                                                                                                                                                                     |

**Cómo se resuelve E2** (puro + test, `entities/organization/lib/resolve-season-winner.ts`):

1. Bracket de la zona con `fromPosition = 1` (la zona "principal") con slot de
   ronda máxima, `isThirdPlace = false` y `winnerId != null` → `{ kind: "champion", teamId }`.
2. Si no → 1º de `getLatestStandings(leagueId)` → `{ kind: "first_place", teamId }`.
3. Liga sin partidos jugados → `null` (no se muestra la línea).

Casos de test: final resuelta; bracket creado pero final sin resolver (→ 1er lugar);
varias zonas (Liguilla + Copa → solo cuenta la zona 1); sin bracket; liga vacía.

### 16.2 Datos (`entities/organization`)

Ampliar `OrgLeagueCardDto` (aditivo) y agregar una query para ligas finalizadas:

- `nextMatch: { kickoffAt: string | null; matchDate: string } | null` — partido
  `status = 'scheduled'` más próximo (orden por `kickoffAt`, fallback `matchDate`).
- `venue: { name: string; windows: { dayOfWeek; startTime; endTime }[] } | null` —
  `league_venues` (menor `priority`) + `venue_time_windows` activas de esa liga.
  Reutilizar la lógica de `getOrgPublicVenues` filtrando por liga.
- `playoffStage: "quarterfinals" | "semifinals" | "final" | null` — solo si
  `status = 'playoffs'`: la ronda más baja de `playoff_slots` con slots sin
  `winnerId`, nombrada según el tamaño del bracket (misma convención que
  `features/playoffs`; leer y replicar el contrato, no importar).
- `getOrgFinishedLeagueCards(orgId)` — `leagues.status = 'finished'`, orden por
  `createdAt desc`; por liga: nombre, categoría, día, temporada, `teamsCount`,
  goleador (`getMergedLeagueScorers`) y ganador de temporada (E2).

### 16.3 Vista y ruta

- Ruta nueva `src/app/[locale]/(public)/org/[slug]/ligas/page.tsx` (+ metadata
  con canónica de subdominio, + sitemap).
- **Colisión de slug:** la ruta estática `/ligas` gana sobre `[leagueSlug]`; una
  liga con slug `ligas` quedaría inalcanzable. Reservar `ligas` (y cualquier otra
  ruta estática del subdominio: `reglamento`, `ranking`, `jornadas`) al generar
  el slug de liga.
- `org-nav.ts`: "Ligas" → `/ligas` cuando hay 2+ ligas (con una sola sigue
  yendo directo a la liga). Actualizar `org-nav.test.ts`.
- Grupos: **En juego** (`regular` + `playoffs`), **Inscripciones abiertas**
  (`registration_open`), **Temporadas anteriores** (finalizadas). `not_started`
  va en "En juego" sin líder/goleador.
- Filtros (búsqueda por nombre/categoría, estado con contador, día) son estado
  de UI sobre la lista ya cargada (pocas ligas por org). Los chips de día salen
  de los `dayOfWeek` presentes, con label i18n (`day_of_week` se guarda sin
  acento: "miercoles").
- Estado vacío por filtros: "Ninguna liga con esos filtros" + "Quitar filtros".

### 16.4 Selector "Cambiar liga" (página de liga)

- Botón junto al breadcrumb en `LeagueHeader` (móvil y escritorio): lista de
  ligas activas (mismo DTO de 16.2: nombre + "Día · Estado · J#", punto de
  color por estado, la actual con `aria-current="page"`) y link "Ver todas las
  ligas y temporadas anteriores" → `/ligas`.
- Con una sola liga activa no se renderiza.

---
