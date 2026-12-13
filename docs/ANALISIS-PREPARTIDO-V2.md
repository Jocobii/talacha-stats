# Análisis pre-partido V2 — por liga, en el subdominio de la org

> Antes de programar, lee **AGENTS.md completo** y esta spec. Si algo aquí contradice
> AGENTS.md, AGENTS.md manda: detente y repórtalo. La versión de Next.js es la 16.2:
> antes de tocar caché, lee `node_modules/next/dist/docs/01-app/01-getting-started/09-revalidating.md`
> y `.../03-api-reference/04-functions/revalidateTag.md`.

## 0. Decisiones tomadas (dic 2026)

| #   | Decisión                                                                       | Consecuencia                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | **Core.** No hay entitlement.                                                  | Ninguna key en `shared/entitlements/features.ts`; nada de `requireFeature`.                                                                                              |
| D2  | **Tabla calculada solo con partidos en-app.** El uso principal es el narrador. | Los partidos `completed` (import Excel V1) quedan fuera de **todo** el análisis, incluida la posición. Puede diferir de la tabla pública en ligas con import; se acepta. |
| D3  | **No indexar.**                                                                | `robots: { index: false, follow: true }`, fuera del sitemap.                                                                                                             |
| D4  | **Caché de combinaciones ya calculadas.**                                      | Dos niveles con tag por liga e invalidación explícita (§4.4).                                                                                                            |
| D5  | **Partidos importados fuera.**                                                 | Solo cuentan `played`, `walkover_home` y `walkover_away` (`COUNTED_MATCH_STATUSES`).                                                                                     |
| D6  | **Se retira el `/analysis` global** (selector por ciudad).                     | Los links viejos redirigen al análisis de la liga en su subdominio (§5, Fase 6). `/analisis-excel` **no se toca**.                                                       |

## 1. Objetivo

El análisis A vs B ya lee de V2, pero vive en una página global sin entrada desde ningún
lado, con una lógica duplicada y datos de disciplina incorrectos. Esta spec lo lleva al
**sitio de cada liga** (`{org}.talachastats…/{liga}/analisis`) para que cualquier visitante
—sobre todo el narrador del Facebook Live— genere el reporte de dos equipos de esa liga y lo
comparta o lo descargue en PNG/PDF.

Norte (§1.5): es contenido listo para postear y le da a la liga presencia "en serio" en su
transmisión. Todo el dato sale de la cédula (core), así que cada liga que captura bien
obtiene el análisis gratis.

## 2. Alcance

**Incluye**

- Corregir el dato: riesgo de tarjetas con el umbral y los ciclos reales de la liga,
  suspendidos reales, walkovers como 3-0, orden de forma por jornada y tabla solo en-app.
- Unificar en un solo motor (`computeNarratorAnalysis`) y **borrar `src/lib/narrator.ts`**.
- Caché de dos niveles con invalidación por liga.
- Ruta pública en el subdominio, `noindex`, y export PNG/PDF validado por org.
- Rediseño de `NarratorReport` al look del sitio de la org, partido en piezas de ≤150 líneas.
- Entradas: botón "Análisis" en el hero de la liga y "Previa" en los partidos por jugar.
- Retiro del `/analysis` global con redirect.

**No incluye**

- El flujo Excel público (`/analisis-excel`). Comparte el motor y sus tests deben seguir verdes,
  pero su UI y su pipeline no cambian.
- MVP y apodo (`alias`): no existen en V2 (decisión D3 de `V1-REMOVAL-PLAN.md`). Se eliminan del DTO.
- Azul que cuenta como amarilla (`blueCardMeaning = 'yellow'`): **discipline tampoco lo aplica
  hoy**. El análisis debe reflejar lo que el sistema hará de verdad, así que se corrige primero en
  discipline (otra spec) y entra aquí solo si la función pura compartida (§4.2) lo soporta.
- `/admin/matches/[id]/preview` (`lib/preview.ts`): se migrará al mismo motor en otra spec.
- Páginas de previa indexables (D3).

## 3. Contexto del código actual

| Qué                   | Dónde                                                                                                          | Nota                                                                                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Motor agnóstico       | `features/narrator-analysis/analysis.ts` → `computeNarratorAnalysis(NarratorInput)`                            | **El único motor que debe quedar.** Hoy solo lo usa el flujo Excel.                                                                                                         |
| Contrato              | `entities/narrator/model.ts` (`NarratorInput`, `NarratorAnalysis`, `RosterPlayer`…)                            | Se extiende (§4.3).                                                                                                                                                         |
| Flujo BD legacy       | `src/lib/narrator.ts` (762 líneas)                                                                             | Copia propia de bullets, probabilidad y H2H. **Se borra.** Lo usan `/api/narrator` y `/api/narrator/export`.                                                                |
| Roster por equipo     | `entities/player/live-stats.ts::getTeamMatchStatsRoster`                                                       | Una query por equipo. Se agrega la variante por liga (§4.2).                                                                                                                |
| Tabla                 | `lib/standings.ts::getLeagueStandings`                                                                         | Cuenta `completed`. Se agrega la opción en-app (§4.2).                                                                                                                      |
| Regla de acumulación  | `features/discipline/apply-card-discipline.ts`                                                                 | Amarillas solo de partidos `played`; ciclos = número de suspensiones `yellow_accumulation` previas; umbral en `league_config.yellow_threshold` (default 5).                 |
| Config de liga        | `findLeagueConfigOrDefaults` (usada por `tournament-rules/rules.ts`)                                           | Si la liga no tiene fila, devuelve los defaults del sistema (umbral 5). **No** hereda de la org: `organization_config` es solo una plantilla que se copia al crear la liga. |
| Suspensiones públicas | `entities/suspension/queries.ts::getPublicActiveSuspensions` + `lib/is-suspension-active.ts`                   | La pestaña "Sancionados" ya las usa. La vigencia depende de **la fecha de hoy** (suspensiones por tiempo).                                                                  |
| Página de liga        | `app/[locale]/(public)/org/[slug]/[leagueSlug]/page.tsx` + `features/org-site/lib/get-league-page-view.ts`     | Patrón a imitar: `page.tsx` solo compone; el loader arma el ViewModel.                                                                                                      |
| Rewrite de subdominio | `src/proxy.ts`                                                                                                 | Los hrefs se escriben relativos al mundo de la org (sin `/org/{slug}`).                                                                                                     |
| Caché existente       | `unstable_cache` con `revalidate: 600` en `live-stats.ts` y `organization/queries.ts`                          | Sin tags todavía. `cacheComponents` **no** está activo: se sigue con `unstable_cache` + `tags`.                                                                             |
| UI actual             | `features/narrator-analysis/ui/NarratorReport.tsx` (666 líneas), `export-png.tsx` (772), `export-pdf.ts` (489) | Tokens viejos (`bg-pitch`, `bg-surface`).                                                                                                                                   |

## 4. Arquitectura

### 4.1 Flujo

```
page.tsx (/{liga}/analisis?a=&b=)              app/api/narrator/export (png/pdf)
   │ getPublicLeague(slug, leagueSlug)                │ misma validación de org/liga
   ▼                                                  ▼
features/narrator-analysis/lib/get-matchup-analysis.ts   ← L2: unstable_cache(leagueId, a, b, today)
   │
   ├─ get-league-analysis-base.ts                       ← L1: unstable_cache(leagueId, today)
   │     standings en-app · partidos contados (resueltos y ordenados)
   │     roster de TODA la liga · config · suspendidos · ciclos de amarillas
   │
   ├─ build-input-from-db.ts   (puro: base + a + b → NarratorInput)
   └─ computeNarratorAnalysis  (puro: NarratorInput → NarratorAnalysis)
```

L1 se calcula **una vez por liga y día** y sirve para todas las combinaciones. Así, una
combinación nueva solo cuesta el motor puro (milisegundos), y L2 evita incluso eso cuando la
combinación ya se pidió.

### 4.2 Datos (`entities/`) — sin migraciones

1. **Tabla en-app.** `getLeagueStandings(leagueId, opts?: { includeImported?: boolean })`,
   con default `true` para que la tabla pública no cambie. Con `false` se excluye `completed`.
   Los desempates de la liga (incluido `head_to_head`) se calculan sobre el mismo conjunto de partidos.
2. **Roster de la liga en una query.** `getLeagueMatchStatsRoster(leagueId, matchIds)` en
   `entities/player/live-stats.ts`: igual que `getTeamMatchStatsRoster` pero agrupado por
   `inscriptions.teamId` + jugador. `getTeamMatchStatsRoster` se queda para `preview.ts`.
3. **Ciclo de amarillas (puro, compartido).** `entities/suspension/lib/yellow-cycle.ts`:
   ```ts
   computeYellowCycle({ totalYellows, priorCycles, threshold })
     → { yellowsInCycle: number; toNextSuspension: number }
   ```
   `apply-card-discipline.ts` se refactoriza para usarla en su `while`, **sin cambio de
   comportamiento** (sus tests lo prueban). Vive en `entities/` porque `features/` no se importan
   entre sí (§3.1).
4. **Insumos de disciplina por liga.** `getLeagueCardCycleRows(leagueId)` en
   `entities/suspension/queries.ts`. Devuelve por `globalPlayerId` el total de amarillas en
   partidos `played` (**mismo filtro que `sumYellowCardsForPlayer`**) y el conteo de suspensiones
   `yellow_accumulation` (cualquier status). Son dos `GROUP BY`; nada por jugador.
5. **Suspendidos vigentes.** Se reutiliza `getPublicActiveSuspensions(leagueId)`.

### 4.3 Contrato (`entities/narrator/model.ts`)

- `RosterPlayer`: **quitar** `alias`; **agregar** `suspension: { reason: SuspensionReason; label: string } | null`
  y `yellowsToSuspension: number | null` (`null` si la liga no lleva acumulación o el jugador no tiene amarillas en el ciclo).
- `TeamAnalysis.cardRisk[]`: `{ player, yellowsInCycle, threshold, redCards, note }`. Ya no lleva `alias`.
- `TeamAnalysis`: agregar `suspended: RosterPlayer[]` (no juegan este partido).
- `TeamInputData`: agrega `yellowThreshold: number` (o va en `NarratorInput.league`, a elección
  del implementador; debe ser una sola fuente).
- El flujo Excel manda `roster: []` y `suspended: []`, así que no cambia de comportamiento.

**Reglas del motor (`analysis.ts`)**

- `cardRisk`: jugadores con `toNextSuspension === 1` → nota "1 amarilla más = suspensión".
  Los que tienen `toNextSuspension === 2` solo aparecen si no hay ninguno en 1. **Nunca**
  aparece un umbral fijo.
- Un suspendido **no** entra en `topScoringThreats`, `topScorer` ni `topContributor`
  ("amenaza" = juega hoy). Sí se queda en el roster con su marca.
- Bullet nuevo: "{equipo} llega sin {jugador} (suspendido)" cuando el suspendido es
  top-3 en contribuciones del equipo.
- Asistencias: si la suma de asistencias de la liga es 0, `topAssist = null` y la UI oculta la
  columna (la liga no las captura).

**Reglas del adaptador (`build-input-from-db.ts`)**

- Goles de walkover a 3-0 con la **misma** función que `standings.ts` (extraer `resolveGoals`
  a `entities/match/lib/resolve-goals.ts` y usarla en los dos lados).
- Partidos ordenados por `matchdays.number DESC NULLS LAST`, luego `matchDate DESC`
  (las recuperaciones no deben romper la racha).
- `last5`, racha y H2H salen solo de partidos en-app (D5).

### 4.4 Caché

| Nivel | Función                                                | Key                                                      | Tag                          | TTL   |
| ----- | ------------------------------------------------------ | -------------------------------------------------------- | ---------------------------- | ----- |
| L1    | `getLeagueAnalysisBase(leagueId, todayIso)`            | `["analysis-base", leagueId, todayIso]`                  | `analysis:league:{leagueId}` | 600 s |
| L2    | `getMatchupAnalysis(leagueId, teamA, teamB, todayIso)` | `["analysis-matchup", leagueId, teamA, teamB, todayIso]` | `analysis:league:{leagueId}` | 600 s |

- `todayIso` (zona `America/Tijuana`, helper existente si lo hay en `shared/lib`) va en la key
  porque la vigencia de las suspensiones por tiempo cambia a medianoche sin que nadie escriba.
- La key respeta el orden A/B: el reporte no es simétrico (colores, textos). No se normaliza.
- `unstable_cache` guarda JSON: nada de `Map`/`Set`/`Date` en el valor (precedente en `live-stats.ts`).
- **Invalidación:** `entities/narrator/cache.ts` exporta
  `invalidateLeagueAnalysis(leagueId)` → `revalidateTag(tag, { expire: 0 })`. Expira inmediato:
  el narrador abre el análisis justo después de cerrar la cédula y no debe ver datos viejos.
  Se llama **después del commit**, nunca dentro de la tx (si la tx hace rollback, no se invalida nada).
- Puntos de escritura que invalidan (confirmar cada uno con `grep`, la lista es el punto de partida):
  - Resolución y reapertura de cédula: `features/match-resolution/resolve-match.ts` y la route que lo llama.
  - Edición de stats de un partido ya contado: `autosave-stat.ts` / `add-ad-hoc-player.ts`. Solo si
    el partido está en `COUNTED_MATCH_STATUSES`; el autosave de un partido sin resolver no cambia el análisis.
  - Cambios de status de partido (`app/api/matches/[id]/route.ts`, W.O., posposición).
  - Suspensiones: escrituras en `entities/suspension/queries.ts` (manual, escalar, decrementar, cancelar).
  - Config de la liga: `features/tournament-rules/rules.ts::updateLeagueRules`. La config de la org
    **no** invalida nada (es plantilla, no se lee en runtime).
  - Equipos e inscripciones: `features/team-management/actions.ts`, `features/admin-registration/register.ts`.
- El TTL de 600 s es la red de seguridad si falta algún punto. Es el mismo valor que el resto de las cachés del repo.

### 4.5 Ruta pública

`app/[locale]/(public)/org/[slug]/[leagueSlug]/analisis/page.tsx` (Server Component):

1. `getPublicLeague(slug, leagueSlug)` → si no existe, `notFound()`.
2. `searchParams` `a` y `b` se validan con Zod (`uuid`). Si son inválidos, iguales o algún equipo
   no está activo en esa liga, se muestra el selector con un aviso, **no** un 404.
3. Si la liga no tiene ningún partido en-app contado, se muestra un estado vacío ("El análisis
   se activa cuando la liga registre su primer partido") y no se consulta nada más.
4. Si `a` y `b` son válidos → `getMatchupAnalysis` → ViewModel (§19) → UI.
5. `generateMetadata`: título "{A} vs {B} — {liga}", OG tematizado con los colores de la org (igual
   que la página de liga) y `robots: { index: false, follow: true }`.
6. El selector es un `<form method="get">` con dos `<select>` (los equipos se pasan desde el
   servidor). No hay fetch desde el cliente ni React Query para esta página (§17).

**Export:** `/api/narrator/export?format=png|pdf&org={slug}&league={leagueSlug}&a=&b=`.
Valida con `getPublicLeague` igual que la página y usa `getMatchupAnalysis` (pega en caché).
El PNG usa los colores de la org. Se elimina el `GET /api/narrator`: la página ya no lo necesita.

### 4.6 UI (`features/narrator-analysis/ui/report/`)

- Partir `NarratorReport.tsx` en un archivo por pieza (`WinProbBar`, `TeamCard`, `HeadToHeadCard`,
  `RosterTable`, `PredictionCard`, `PositionSimulatorCard`, `ScoringThreatsCard`, `CardRiskCard`,
  `SuspendedCard` nuevo), cada una de ≤150 líneas y un orquestador de ≤80.
- Pasar al sistema visual del sitio de la org (mismas clases y tokens que `StandingsPanel`,
  `MatchRows` y `LeagueHero`; tema de la org vía CSS vars). Sin hex sueltos nuevos.
- Textos con `next-intl`, namespace `org.leaguePage.analysis.*`. Los bullets y fun facts del
  motor siguen en español: el motor es puro y no conoce i18n. Se acepta así por ahora (nota §8).
- `export-png.tsx` y `export-pdf.ts`: actualizar al DTO nuevo (sin alias, con suspendidos).
  Partirlos si se tocan más de unas líneas (§3.5).

## 5. Pasos (en orden, cada fase se puede mergear sola)

**Fase 1 — Datos (entities)**

1. Extraer `resolveGoals` a `entities/match/lib/resolve-goals.ts`; `standings.ts` la usa. Tests.
2. `getLeagueStandings(..., { includeImported })`, con default `true`. Test con un partido `completed`
   que solo cuenta con `true`.
3. `computeYellowCycle` y refactor de `apply-card-discipline.ts` para usarla. Los tests existentes
   de discipline deben pasar sin cambios.
4. `getLeagueCardCycleRows(leagueId)` y `getLeagueMatchStatsRoster(leagueId, matchIds)`.

**Fase 2 — Motor y adaptador**

5. Cambios de contrato (§4.3) y reglas del motor en `analysis.ts`. Actualizar los tests del flujo Excel.
6. `features/narrator-analysis/lib/get-league-analysis-base.ts` (server-only, sin caché todavía)
   y `lib/build-input-from-db.ts` (puro).
7. `lib/get-matchup-analysis.ts` = base → adaptador → motor.
8. `/api/narrator/export` pasa a `get-matchup-analysis`. **Borrar `src/lib/narrator.ts`** y
   `GET /api/narrator`. Confirmar con `grep` que nada más los importa.

**Fase 3 — Caché**

9. Envolver L1 y L2 con `unstable_cache` (§4.4). Crear `entities/narrator/cache.ts`.
10. Llamar `invalidateLeagueAnalysis` en cada punto de escritura de §4.4 (después del commit).
    En el PR, listar cada call site agregado.

**Fase 4 — Ruta pública**

11. `.../[leagueSlug]/analisis/page.tsx` con selector, estados vacío y de error, y metadata `noindex`.
12. El export valida la org y la liga (§4.5).

**Fase 5 — UI**

13. Partir y rediseñar el reporte (§4.6). Agregar `SuspendedCard`. Ocultar la columna de asistencias cuando no hay.
14. PNG y PDF al DTO nuevo con los colores de la org.

**Fase 6 — Entradas y retiro del global**

15. Botón "Análisis" junto a "Compartir" en `LeagueHero` → `/{liga}/analisis`. No es una pestaña:
    las pestañas renderizan su panel en la misma página y esto debe costar 0 en la página de liga.
16. En `MatchRows`, para partidos sin resultado con los dos equipos definidos, link "Previa" →
    `/{liga}/analisis?a={home}&b={away}`.
17. `/analysis`: si trae `leagueId`, buscar la org y el slug de la liga y responder 308 a
    `https://{org}.…/{liga}/analisis?a=&b=` (respetando el locale). Si no trae `leagueId`, 308 a
    `/organizaciones`. Quitar `/analysis` de `app/sitemap.ts`. `/admin/analisis` y
    `/admin/narrator` siguen redirigiendo a `/analysis`, que ya resuelve.
18. Borrar del barrel de la feature lo que quedó huérfano (`useNarratorMatchup`,
    `useNarratorAnalysisQuery`, `MatchupForm` y `useLeagueTeamOptions` si nadie más los usa).

## 6. Pruebas (Vitest)

- `computeYellowCycle`: umbral 5 con 4, 5, 9 y 10 amarillas y 0 o 1 ciclos previos; umbral 3.
- `getLeagueStandings({ includeImported: false })` ignora `completed`; el default no cambia.
- `resolveGoals`: los walkover dan 3-0 en los dos sentidos.
- Motor:
  - un jugador con `toNextSuspension = 1` sale en `cardRisk` con el umbral de la liga, no con 2;
  - un jugador que ya cumplió su ciclo (10 amarillas, 2 ciclos, umbral 5) **no** sale;
  - un suspendido no es `topScorer` ni amenaza, y sí aparece en `suspended` y en el bullet;
  - con 0 asistencias en la liga, `topAssist` es `null`;
  - el Excel (`roster: []`) produce exactamente el mismo DTO que antes, salvo los campos nuevos vacíos.
- Adaptador: el orden por jornada con una recuperación jugada después pone la racha correcta;
  el H2H no cuenta `completed`.
- Caché: `invalidateLeagueAnalysis` llama a `revalidateTag` con el tag correcto (mock de
  `next/cache`); L1 y L2 incluyen `todayIso` en la key.
- Página: con un equipo de otra liga muestra el selector con aviso (test del mapper o loader,
  no del Server Component).

## 7. Criterios de aceptación

- [ ] `src/lib/narrator.ts` y `GET /api/narrator` ya no existen; un solo motor.
- [ ] En una liga con umbral 3, un jugador con 2 amarillas en el ciclo sale como "1 más = suspensión";
      con umbral 5 y 2 amarillas no sale.
- [ ] Un jugador con suspensión vigente aparece como suspendido y no como amenaza.
- [ ] Ningún número del análisis cuenta partidos `completed`.
- [ ] Segunda carga de la misma combinación: sin queries a la DB (verificar con log temporal o con
      el log de queries de drizzle en dev).
- [ ] Al resolver una cédula de la liga, la siguiente carga ya refleja el resultado.
- [ ] `/{liga}/analisis` lleva `noindex` y no está en el sitemap.
- [ ] Desde el subdominio de una org no se puede analizar una liga de otra org (página y export).
- [ ] Ningún componente nuevo supera los límites de §3.5.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde. Checklist §12 de AGENTS.md revisado.

## 8. Fuera de alcance / notas para la siguiente spec

- **Discipline y la tarjeta azul:** aplicar `blueCardMeaning = 'yellow'` en
  `apply-card-discipline.ts`. Cuando entre, `computeYellowCycle` recibe las azules sumadas y el
  análisis queda correcto sin más cambios.
- Migrar `lib/preview.ts` (`/admin/matches/[id]/preview`) al mismo motor y a L1.
- i18n de los bullets del motor (hoy en español).
- Si algún día se quieren previas indexables: solo las de partidos reales de la próxima jornada,
  con canonical propio. D3 lo descarta por ahora.

## 9. Estimado

| Fase                                     | Días      |
| ---------------------------------------- | --------- |
| 1. Datos                                 | 1         |
| 2. Motor, adaptador y borrado del legacy | 1 – 1.5   |
| 3. Caché e invalidación                  | 0.5 – 1   |
| 4. Ruta pública y export                 | 0.5 – 1   |
| 5. UI                                    | 1.5 – 2   |
| 6. Entradas y retiro                     | 0.5       |
| **Total**                                | **5 – 7** |

## Desviaciones respecto a lo planeado (implementación)

- **Día de la clave de caché:** se usa el día UTC (`toISOString().slice(0,10)`), igual que `getPublicActiveSuspensions`, en vez de día de Tijuana.
- **`NarratorInput.yellowThreshold`** va a nivel superior (no por jugador) y `RosterPlayer` suma `yellowsInCycle` / `yellowsToSuspension` / `suspension`.
- **Invalidación:** cubre resolver partido, suspensiones manuales/escaladas, reglas del torneo, `updateTeamInfo`, `addExistingPlayerToTeam` y `registerPlayer`. Quedan solo con el TTL de 600 s: `dissolveTeam`, `updateRosterMember`, `removeFromRoster`, `transferPlayer`, rutas `app/api/teams*`, `autosave-stat`, PATCH `app/api/matches/[id]` y overrides de calendario.
- **Export:** `GET /api/narrator/export?format&org&league&a&b` (valida org+liga con `getPublicLeague`).
- **Retiro de `/analysis`:** ahora hace redirect permanente a `/organizaciones`; se eliminaron `AnalysisView`, `GET /api/narrator`, `useNarratorMatchup`, `useNarratorAnalysisQuery`, `useLeagueTeamOptions`, `MatchupForm`, `parse-link-params` y `map-team-option` (de la feature). Entrada pública: botón "Análisis pre-partido" en el hero de la liga (solo si ya hay partidos jugados).
- **Pendiente:** rediseño/partición de `NarratorReport.tsx` (Fase 5), enlace "Previa" por partido, blue card = amarilla en disciplina.
