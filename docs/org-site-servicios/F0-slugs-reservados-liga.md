# F0 — Slugs reservados de liga

> Parte de `docs/ORG-SITE-SERVICIOS.md` (§5, Bloque 1). Antes de programar, lee
> **AGENTS.md completo** y esta spec. Si algo aquí contradice AGENTS.md, AGENTS.md
> manda: detente y repórtalo.

## 1. Objetivo

En el subdominio de la org, cada liga vive en `/[leagueSlug]`
(`src/app/[locale]/(public)/org/[slug]/[leagueSlug]/page.tsx`). Las rutas fijas
(`/ligas`, `/ranking`, `/reglamento`, `/player/…`) **tienen prioridad** en Next:
una liga cuyo slug sea igual a una ruta fija queda inaccesible, sin error visible.

El módulo comercial agrega rutas nuevas (`/servicios`, `/canchas`,
`/inscripciones`, `/anunciate`…). Esta feature garantiza que **ninguna liga pueda
tener el slug de una ruta del sitio**, hoy ni cuando se agreguen rutas mañana.

Conexión con el norte (§1.5): protege la página pública de cada liga, que es la
superficie donde el jugador presume sus números. Un link roto de liga es una
liga sin presencia digital.

## 2. Alcance

**Incluye**

- Lista única `RESERVED_LEAGUE_SLUGS` + función pura `isReservedLeagueSlug`.
- Rechazo del slug reservado cuando llega explícito en `POST /api/leagues`.
- Resguardo en los 3 puntos que generan slug automáticamente.
- Prueba "guardián" que falla si alguien crea una ruta fija nueva en el sitio
  de la org sin reservarla.
- Consulta de auditoría para revisar las ligas existentes.

**No incluye**

- Crear las rutas nuevas (`/servicios`, etc.): cada una llega en su feature.
- Editar el slug de una liga desde el admin (hoy no existe y no se agrega).
- Renombrar automáticamente ligas existentes (solo se auditan; ver paso 6).

## 3. Contexto del código actual

| Qué                 | Dónde                                                                     | Nota                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Columna             | `src/db/schema.ts` → `leagues.slug` (`text`, nullable)                    | "Único por organización"; la unicidad se verifica proactivamente en código                                            |
| Generador           | `src/entities/organization/model.ts` → `generateSlug(name)`               | Usado también para ligas                                                                                              |
| Alta completa       | `src/app/api/leagues/route.ts` (POST)                                     | Usa `parsed.data.slug ??  generateSlug(name + día + temporada)`. **Único punto donde el slug puede venir explícito.** |
| Validación del body | `src/types/index.ts` → `CreateLeagueSchema.slug`                          | `regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)`, opcional                                                                       |
| Alta rápida         | `src/features/league-onboarding/quick-create.ts`                          | Siempre genera: `generateSlug(name + día + temporada)`                                                                |
| Nueva temporada     | `src/features/season-rollover/lib/create-next-season.ts`                  | Siempre genera: `generateSlug(name + día + season)`                                                                   |
| Precedente          | `src/shared/org-theme/slug.ts` → `RESERVED_ORG_SLUGS` / `validateOrgSlug` | Mismo patrón, pero para **subdominios de org**. No mezclar listas: son espacios distintos                             |
| Rutas fijas hoy     | `src/app/[locale]/(public)/org/[slug]/`                                   | `ligas/`, `ranking/`, `reglamento/`, `player/` (+ `[leagueSlug]/`)                                                    |

Riesgo real hoy: **bajo**. El slug generado siempre incluye día y temporada
(`comics-domingo-2026`), así que nunca será una sola palabra como `canchas`. El
riesgo está en el slug explícito del POST y, sobre todo, en **rutas futuras**.
Por eso el entregable más valioso es la prueba guardián (paso 5).

## 4. Arquitectura

### 4.1 Dónde vive la lista

Archivo nuevo **`src/shared/tenant/league-slug.ts`**, puro y client-safe, sin
imports de DB.

Por qué `shared/tenant/` y no `entities/league/`: lo consumen `src/types/index.ts`
(Zod del body), `entities/` y `features/`. `entities/league/index.ts` exporta
queries de servidor; importarlo desde un schema compartido arrastraría código
server. `shared/tenant/` ya agrupa las reglas de rutas por subdominio (`host.ts`).

```ts
// src/shared/tenant/league-slug.ts
/** Segmentos de ruta del sitio público de la org que NO pueden ser slug de liga.
 *  Incluye las rutas actuales y las planeadas en docs/ORG-SITE-SERVICIOS.md.
 *  La prueba league-slug.routes.test.ts verifica que toda carpeta estática de
 *  app/[locale]/(public)/org/[slug]/ esté aquí. */
export const RESERVED_LEAGUE_SLUGS: ReadonlySet<string> = new Set([
	// rutas actuales
	"ligas",
	"ranking",
	"reglamento",
	"player",
	// módulo comercial (planeadas)
	"servicios",
	"canchas",
	"inscripciones",
	"anunciate",
	"patrocinadores",
	"agentes-libres",
	"contacto",
	// otras probables del sitio
	"jornadas",
	"analisis",
	"goleo",
	"noticias",
	"galeria",
	"api",
]);

export function isReservedLeagueSlug(slug: string): boolean;

/** Si el slug generado choca con uno reservado, le agrega "-liga".
 *  Defensa en profundidad para los generadores automáticos. */
export function avoidReservedLeagueSlug(slug: string): string;
```

`src/shared/tenant/` no tiene `index.ts` hoy (`host.ts` se importa directo). Si
existe uno al momento de implementar, exporta desde ahí. Si no, importa directo
`@/shared/tenant/league-slug`, siguiendo el patrón de `host.ts`.

### 4.2 Flujo

```
POST /api/leagues (slug explícito)
  └─ CreateLeagueSchema.slug.refine(!isReservedLeagueSlug) → 400 con mensaje claro

POST /api/leagues (sin slug) ┐
quickCreateLeague            ├─ avoidReservedLeagueSlug(generateSlug(...))
createNextSeason             ┘     → luego el chequeo de duplicado que ya existe
```

Sin cambios de schema ni migración.

## 5. Pasos (en orden, cada uno verificable)

1. **Crear `src/shared/tenant/league-slug.ts`** con la lista, `isReservedLeagueSlug`
   y `avoidReservedLeagueSlug` (cada función ≤ 20 líneas, §3.5).
   - `avoidReservedLeagueSlug("canchas")` → `"canchas-liga"`.
   - `avoidReservedLeagueSlug("comics-domingo-2026")` → igual.
2. **Pruebas unitarias** `src/shared/tenant/league-slug.test.ts` (ver §6).
3. **Validar el slug explícito** en `src/types/index.ts`: agregar
   `.refine((s) => !isReservedLeagueSlug(s), { message: "Ese slug está reservado por el sitio de la organización. Elige otro." })`
   a `CreateLeagueSchema.slug`. Verifica que `POST /api/leagues` devuelva **400**
   con ese mensaje (hoy hace `apiError(parsed.error.message)`).
4. **Envolver los 3 generadores** con `avoidReservedLeagueSlug(...)`:
   - `src/app/api/leagues/route.ts` (solo la rama `?? generateSlug(...)`)
   - `src/features/league-onboarding/quick-create.ts`
   - `src/features/season-rollover/lib/create-next-season.ts`

   El chequeo de duplicado existente debe correr **después**, con el slug final.

5. **Prueba guardián de rutas** `src/shared/tenant/league-slug.routes.test.ts`:
   lee con `fs.readdirSync` las carpetas de
   `src/app/[locale]/(public)/org/[slug]/`, descarta las dinámicas (`[...]`),
   los grupos (`(...)`) y las privadas (`_...`), y verifica que **cada una** esté
   en `RESERVED_LEAGUE_SLUGS`. El mensaje de fallo debe decir qué carpeta falta y
   dónde agregarla. (Vitest corre con `environment: "node"`, así que `fs` está disponible.)
6. **Auditoría de datos existentes** (manual, no automatizada). Correr contra la
   base de cada ambiente:

   ```sql
   SELECT o.slug AS org, l.id, l.name, l.season, l.slug
   FROM leagues l
   LEFT JOIN organizations o ON o.id = l.organization_id
   WHERE l.slug IN ('ligas','ranking','reglamento','player','servicios','canchas',
     'inscripciones','anunciate','patrocinadores','agentes-libres','contacto',
     'jornadas','analisis','goleo','noticias','galeria','api');
   ```

   Si devuelve filas, **no renombrar en automático** (romperías links ya
   compartidos). Repórtalo en el PR para decidir caso por caso.

7. **Actualizar documentación:**
   - `docs/ORG-SITE-SERVICIOS.md` §5: F0 → ✅ Hecha.
   - En `AGENTS.md` §13 (Contexto de dominio, "Otros"), una línea: "Toda ruta fija
     nueva bajo `org/[slug]/` debe agregarse a `RESERVED_LEAGUE_SLUGS`
     (`shared/tenant/league-slug.ts`); la prueba guardián lo exige."

## 6. Pruebas

`league-slug.test.ts`

- `isReservedLeagueSlug("canchas")` → `true`; `("ranking")` → `true`.
- `isReservedLeagueSlug("liga-martes-apertura-2026")` → `false`.
- `isReservedLeagueSlug("")` → `false` (no truena).
- `avoidReservedLeagueSlug` con reservado → agrega `-liga`; con no reservado → igual.
- `CreateLeagueSchema.safeParse({ …, slug: "servicios" })` → falla con el mensaje
  de reservado; con `slug: "liga-martes"` → pasa; sin `slug` → pasa.

`league-slug.routes.test.ts`

- Toda carpeta estática bajo `org/[slug]/` está reservada. Hoy debe pasar con
  `ligas`, `ranking`, `reglamento` y `player`.
- Verificación manual de la prueba: crear temporalmente una carpeta `org/[slug]/foo/`
  → la prueba falla con mensaje claro → borrarla.

Pruebas existentes que deben seguir en verde: `quick-create`, `create-next-season`,
`org-nav.test.ts`, `host.test.ts`.

## 7. Criterios de aceptación

- [ ] `POST /api/leagues` con `slug: "canchas"` responde 400 con el mensaje de reservado.
- [ ] Los 3 generadores pasan por `avoidReservedLeagueSlug`.
- [ ] La prueba guardián existe y falla si aparece una ruta fija sin reservar.
- [ ] Auditoría SQL corrida; resultado anotado en el PR.
- [ ] Sin cambios de schema ni migraciones.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.
- [ ] Commit: `feat(org-site): reserva slugs de liga que chocan con rutas del sitio`.

## 8. Fuera de alcance / notas para la siguiente feature

- Cada feature que agregue una ruta fija (F4 `/servicios`, F6 `/canchas`, …)
  ya la tiene reservada. Si la ruta lleva un nombre que no está en la lista, la
  prueba guardián obliga a agregarla.
- Siguiente: **F1 — Contacto de la organización** (columnas de contacto en la
  org + campos en `GeneralTab`). Es requisito de F2 (WhatsApp flotante).
