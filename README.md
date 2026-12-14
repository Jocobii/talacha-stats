# TalachaStats

> Plataforma de gestión de ligas de fútbol amateur en México cuyo norte es generar
> contenido y alimentar el ego del jugador. Un jugador, una identidad (CURP), todas
> sus ligas.

La gestión de la liga (equipos, sorteo, cédulas, liguilla, canchas) es el **medio**:
captura dato limpio que después se convierte en identidad de jugador, estadísticas
presumibles y contenido listo para postear.

> **Reglas de trabajo:** [`AGENTS.md`](./AGENTS.md) es la fuente de verdad
> (arquitectura, calidad de código, DB, migraciones, seguridad, testing). Este README
> es la puerta de entrada; si algo choca, manda `AGENTS.md`.

---

## Índice

1. [Qué es](#1-qué-es)
2. [Stack](#2-stack)
3. [Superficies y routing](#3-superficies-y-routing)
4. [Arquitectura](#4-arquitectura)
5. [Modelo de datos](#5-modelo-de-datos)
6. [Módulos](#6-módulos)
7. [Setup local](#7-setup-local)
8. [Variables de entorno](#8-variables-de-entorno)
9. [Scripts](#9-scripts)
10. [Base de datos y migraciones](#10-base-de-datos-y-migraciones)
11. [Tests](#11-tests)
12. [Seguridad](#12-seguridad)
13. [Flujo de git](#13-flujo-de-git)
14. [Documentación](#14-documentación)

---

## 1. Qué es

En las ligas amateur los jugadores juegan en varias ligas a la vez y las
estadísticas viven en Excel y grupos de WhatsApp. TalachaStats tiene tres capas:

| Capa                  | Qué hace                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Identidad global**  | `global_players` anclados al hash del CURP. Un jugador real no se puede duplicar entre ligas.                                   |
| **Gestión (admin)**   | Organizadores operan ligas, equipos, registro, sorteo/calendario, canchas, cédulas, suspensiones y liguilla.                    |
| **Pública/contenido** | Sitio de cada organización en su subdominio, perfiles, tabla, goleo, análisis pre-partido del narrador y assets para compartir. |

Usuarios clave: el **organizador** (opera la liga), el **jugador** (presume sus
números) y el **narrador del Facebook Live** (consulta el análisis pre-partido).

---

## 2. Stack

| Capa             | Tecnología                                               | Notas                                                                |
| ---------------- | -------------------------------------------------------- | -------------------------------------------------------------------- |
| Runtime          | **Node 24** (`.nvmrc`), **pnpm 10**                      | `engines` en `package.json`                                          |
| Framework        | **Next.js 16** (App Router) + **React 19**               | Server Components por defecto. El middleware vive en `src/proxy.ts`. |
| Base de datos    | **PostgreSQL** (Supabase en prod) + **Drizzle ORM 0.45** | Extensiones `pg_trgm` y `unaccent` para búsqueda fuzzy               |
| Validación       | **Zod 4**                                                | Un schema por contrato; tipos inferidos                              |
| Estilos          | **Tailwind CSS 4** + `tailwind-merge`                    | Theming por organización vía CSS vars (`shared/org-theme`)           |
| Datos en cliente | **TanStack Query 5**, **TanStack Table 8**               | Keys centralizadas en `shared/api/query-keys.ts`                     |
| Formularios      | **React Hook Form** + `@hookform/resolvers/zod`          |                                                                      |
| i18n             | **next-intl 4**                                          | Solo la cara pública (`es`/`en`); admin y auth son español-only      |
| Email            | **Resend**                                               | Registro, verificación y recuperación de contraseña                  |
| Documentos       | **PDFKit**, Satori (`/api/og`), **QRCode**, **ExcelJS**  | PDF del narrador, imágenes para redes, credenciales con QR           |
| Calendario       | **FullCalendar 6**                                       | Calendario de canchas                                                |
| Tests            | **Vitest 4** + Testing Library + jsdom, **Playwright**   |                                                                      |
| Hosting          | **Vercel** (wildcard `*.talachastats.com`)               | Vercel Analytics + Speed Insights                                    |

---

## 3. Superficies y routing

Una sola app Next sirve varios contextos según el host. `src/proxy.ts` clasifica el
host (`shared/tenant/host.ts`), aplica el guard de sesión y la negociación de
locale de next-intl.

| Superficie            | Host                       | Rutas (en `src/app/`)                                                                                                                      |
| --------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Apex / marketing**  | `talachastats.com`, `www.` | `[locale]/(public)/*` — home, `/organizaciones`, `/para-organizadores`, `/demo`, `/about`                                                  |
| **Sitio de la org**   | `{slug}.talachastats.com`  | Reescrito internamente a `[locale]/(public)/org/[slug]/*` — home, ligas, tabla, ranking, jugador, canchas, reglamento, servicios, análisis |
| **Panel admin**       | apex                       | `(shell)/admin/*` (requiere sesión)                                                                                                        |
| **Auth / onboarding** | apex                       | `(shell)/login`, `register`, `verify-email`, `forgot-password`, `reset-password`, `onboarding`                                             |
| **Impresión**         | apex                       | `(print)/cedula/*` — cédulas imprimibles (requiere sesión)                                                                                 |
| **API**               | todos                      | `api/*` (~97 route handlers)                                                                                                               |

Detalles:

- `/org/[slug]` en el apex hace 301 al subdominio (canónica = subdominio).
- Ranking, análisis y perfil global de jugador **del apex** están desactivados por
  ahora (`DISABLED_APEX_PATHS` en `proxy.ts`). En los sitios de org siguen activos.
- En dev, `*.localhost` y `*.lvh.me` funcionan como subdominios sin tocar
  `/etc/hosts`: `http://miliga.localhost:3000`.
- Toda ruta fija nueva bajo `org/[slug]/` va en `RESERVED_LEAGUE_SLUGS`
  (`shared/tenant/league-slug.ts`).

Ver `docs/SUBDOMINIOS-MULTITENANT.md`.

---

## 4. Arquitectura

**Feature-Sliced Design** adaptado a Next.js full-stack, con **Thin Client, Smart
Backend**.

```
app  →  features  →  entities  →  shared
```

Nunca al revés ni entre slices del mismo nivel. Cada slice expone su API pública en
`index.ts`.

```
src/
├── app/                # Routing: páginas, layouts, route handlers (controladores delgados)
│   ├── [locale]/(public)/   # Cara pública (apex + sitio de org)
│   ├── (shell)/             # Admin, auth, onboarding
│   ├── (print)/             # Cédulas imprimibles
│   └── api/                 # Route handlers: validar → llamar feature/entity → apiSuccess/apiError
├── features/           # Casos de uso (UI + model/ hooks + lib/ puras + mappers DTO→View)
├── entities/           # Entidades de negocio: model.ts (tipos/Zod, DTOs) + queries.ts (acceso a DB)
├── shared/             # Primitivos: ui/ (Stack, Typography, Card, PageShell…), api/, lib/,
│                       # tenant/, i18n/, entitlements/, org-theme/, skins/
├── lib/                # ⚠️ Legacy (standings.ts, preview.ts). No agregar código; migrar al tocar.
├── db/                 # schema.ts, cliente, migraciones, seed y simulador
├── types/              # apiSuccess/apiError y tipos globales
└── proxy.ts            # Middleware: host → tenant, sesión, i18n
```

Flujo de datos en el cliente (contrato en `AGENTS.md` §7.3):

```
apiFetch (transporte) → DTO de entities → mapper lib/map-*.ts → hook TanStack Query → componente tonto
```

Reglas clave (detalle en `AGENTS.md`):

- Route handlers solo validan con Zod, llaman a `features/`/`entities/` y responden con `apiSuccess`/`apiError`.
- Transacciones en `features/`, nunca en routes ni queries.
- Filtrado y orden en la query SQL, no en memoria.
- Toda mutación da feedback con `notify.success`/`notify.error`.
- Componentes ≤ 150 líneas, funciones ≤ 20 líneas, early returns, sin `any`.
- Nombres: `sanitizeName()` antes de guardar, `titleCase()` al mostrar.

---

## 5. Modelo de datos

Schema completo en `src/db/schema.ts` (~45 tablas). Agrupado por dominio:

### Organización y acceso

| Tabla                                                                                     | Descripción                                                                                                                            |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `organizations`                                                                           | Organizadora (Novofut, Casablanca…). `slug` = subdominio. `status`: `trial` / `verified` (solo `verified` aparece en vistas cross-org) |
| `users`                                                                                   | Cuentas del panel. Rol `owner` (superadmin) u `organizer` (solo su organización)                                                       |
| `organization_themes`                                                                     | Colores base / preset del tema de la org (lo derivado se calcula en `shared/org-theme`)                                                |
| `organization_config`, `organization_scheduling_config`, `organization_credential_config` | Configuración por org                                                                                                                  |
| `organization_contact`                                                                    | Contacto público (teléfonos, redes) del sitio de la org                                                                                |
| `site_services`                                                                           | Servicios adicionales mostrados en el sitio (addon `site.services`)                                                                    |
| `organization_entitlements`, `entitlement_events`                                         | Módulos addon concedidos por el owner y su bitácora                                                                                    |
| `skin_activations`                                                                        | Skins de torneo por fechas (administradas por `owner`)                                                                                 |

### Identidad del jugador (V2 — flujo activo)

```
global_players          ← identidad pura, UNIQUE(curp_hash)
    ↓ 1:N
league_members          ← jugador dentro de una liga, UNIQUE(global_player_id, league_id)
    ↓ 1:1
inscriptions            ← equipo asignado, UNIQUE(league_member_id)
```

| Tabla                | Descripción                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| `global_players`     | `curp_hash = sha256(CURP)` calculado solo en server. Migrados usan `sha256("PENDING_" + id)`        |
| `league_members`     | Vista de la liga sobre el jugador. `internal_notes` e `institution_photo_url` son privados por liga |
| `inscriptions`       | Un jugador, un equipo por liga                                                                      |
| `player_profiles`    | Capa local por organización (`UNIQUE(organization_id, normalized_name)`)                            |
| `player_credentials` | Pase del jugador con QR: `single_league` (desechable) u `organization` (anual)                      |

### Liga y competencia

| Tabla                                                       | Descripción                                                                                   |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `leagues`                                                   | Liga = torneo (no hay tabla `tournaments`)                                                    |
| `league_config`, `league_scheduling_config`                 | Reglas y configuración del sorteo (guarda `lastSeed`)                                         |
| `teams`                                                     | Siempre scoped a liga: `UNIQUE(league_id, name_canonical)`                                    |
| `matchdays`                                                 | Jornada: `UNIQUE(league_id, number)`. Las de reposición se numeran después de la última       |
| `matches`                                                   | Partido. `cedula = "{LEAGUE_CODE}-{NNNN}"`, `UNIQUE(league_id, cedula)`. BYE nunca se inserta |
| `match_player_stats`                                        | Agregado por jugador por partido capturado en la cédula. **Fuente de stats V2**               |
| `match_events`                                              | Evento individual (gol, tarjeta, MVP). En producción hoy solo lo escribe el simulador         |
| `suspensions`                                               | Sanciones por partidos (motor automático) o por tiempo                                        |
| `league_playoff_zones`, `playoff_brackets`, `playoff_slots` | Liguilla por zonas con propagación de ganadores                                               |

### Sorteo, calendario y canchas

| Tabla                                 | Descripción                                                |
| ------------------------------------- | ---------------------------------------------------------- |
| `venues`, `league_venues`             | Canchas de la org y su asignación a ligas                  |
| `venue_time_windows`, `venue_rentals` | Ventanas de horario y rentas                               |
| `team_rest_requests`                  | Descansos pedidos para el sorteo                           |
| `team_purchased_timeslots`            | Horarios comprados por equipo                              |
| `makeup_matches`                      | Partidos de reposición                                     |
| `match_schedule_overrides`            | Cambios manuales con snapshot `previousValue` / `newValue` |

### Legacy V1 (solo lectura)

`players`, `player_registrations`, `player_season_stats`,
`player_season_stats_snapshot`, `team_standings_snapshot`, `import_templates`,
`import_audit_log`. El importador de Excel se eliminó en 2026; estas tablas
conservan el histórico. Su eliminación es la Fase 4 de `docs/V1-REMOVAL-PLAN.md`.

### Analítica

`page_views`, `narrator_analysis_events`.

### Stats de jugador: fuente combinada

`entities/player/live-stats.ts` decide **por liga**: si la liga tiene import de Excel
usa `player_season_stats`; si no, calcula en vivo desde `match_player_stats`. Nunca
mezcla ambas fuentes en la misma liga. Limitaciones conocidas en `AGENTS.md` §1.7
(p. ej. el MVP siempre es 0 porque la cédula no lo captura).

---

## 6. Módulos

Todos viven en `src/features/`. Inventario completo y estado en `AGENTS.md` §1.6.

| Área                  | Slices                                                                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identidad y registro  | `admin-registration`, `player-admin`, `player-credential`, `player-directory`                                                                                                         |
| Organización          | `onboarding-wizard`, `organization-profile`, `organization-contact`, `organization-rules`, `organization-scheduling`, `organization-credential-config`, `org-theming`, `entitlements` |
| Liga y equipos        | `league-onboarding`, `league-management`, `league-admin`, `league-selection`, `team-management`, `team-admin`, `tournament-rules`, `season-rollover`                                  |
| Partido y disciplina  | `match-resolution` (cédula), `cedula` (impresa), `discipline` (suspensiones), `playoffs`                                                                                              |
| Sorteo y canchas      | `scheduling`, `sorteo-cockpit`, `venue-management`, `venue-calendar`                                                                                                                  |
| Contenido e identidad | `narrator-analysis`, `post-import-content`, `org-hub`, `org-site`, `share-assets`, `tournament-skin`, `site-services`                                                                 |
| Navegación y búsqueda | `global-search`, `org-home-search`, `org-directory`                                                                                                                                   |
| Cuenta                | `password-recovery`                                                                                                                                                                   |

**Entitlements:** algunos módulos son addon por organización. El servidor decide en
cada request (`requireFeature`, `requireOrgFeatureOrNotFound`); el cliente nunca
guarda permisos. Receta para proteger un módulo en `AGENTS.md` §1.6 y diseño en
`docs/ENTITLEMENTS-Y-PERMISOS.md`.

---

## 7. Setup local

### Prerrequisitos

- Node 24 (`nvm use`)
- pnpm 10 (`corepack enable`)
- PostgreSQL local con las extensiones `pg_trgm` y `unaccent`

> El servidor, `drizzle-kit` y el seed **se niegan a arrancar** si `DATABASE_URL`
> apunta a Supabase fuera de producción. Usa siempre una base local en dev.

### Pasos

```bash
# 1. Instalar
pnpm install

# 2. Variables de entorno
cp env.local.example .env.local
# Edita .env.local (ver §8)

# 3. Migrar, sembrar datos de dev y levantar
pnpm dev:setup         # = db:migrate:run + db:seed + dev
```

Después: `http://localhost:3000` (apex), `http://localhost:3000/admin` (panel) y
`http://{slug}.localhost:3000` (sitio de una org).

Para crear el primer usuario `owner` en una base vacía (sin seed):
`POST /api/auth/setup` con `{ secret, email, password, name }`, donde `secret` es
tu `SETUP_SECRET`.

Para tener datos a volumen en todos los módulos, usa el simulador (§10).

---

## 8. Variables de entorno

Validadas al arrancar en `src/shared/env.ts`; si falta una requerida, el servidor no
levanta.

| Variable                        | Requerida | Descripción                                                                                                   |
| ------------------------------- | :-------: | ------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                  |    ✅     | Connection string de PostgreSQL                                                                               |
| `SESSION_SECRET`                |  ✅ prod  | Secreto HMAC de la cookie `ts_session`, mínimo 32 caracteres. Sin ella se usa un valor de desarrollo inseguro |
| `SETUP_SECRET`                  |           | Habilita `POST /api/auth/setup` para crear el primer `owner`                                                  |
| `NEXT_PUBLIC_BASE_URL`          |           | URL pública base (SEO, links absolutos)                                                                       |
| `NEXT_PUBLIC_ROOT_DOMAIN`       |           | Dominio raíz para subdominios. Default `talachastats.com`                                                     |
| `RESEND_API_KEY`                |  ✅ prod  | Email transaccional (registro, verificación, recuperación)                                                    |
| `EMAIL_DOMAIN`                  |           | Dominio verificado en Resend; de él salen `support@`, `noreply@`, etc.                                        |
| `EMAIL_FROM`                    |           | Legacy: remitente único si no se usa `EMAIL_DOMAIN`                                                           |
| `FEATURE_CROSS_ORG_SUGGESTIONS` |           | `"true"` activa sugerencias cross-org (`shared/config/flags.ts`)                                              |

Nunca subas `.env.local`.

---

## 9. Scripts

```bash
# App
pnpm dev                 # Servidor de desarrollo
pnpm build / start       # Build y servidor de producción
pnpm lint / lint:fix     # ESLint
pnpm typecheck           # tsc --noEmit
pnpm format / format:check

# Tests
pnpm test                # Vitest (una corrida)
pnpm test:watch          # Vitest en watch
pnpm test:e2e            # Playwright headless (arranca el dev server)
pnpm test:e2e:ui         # Playwright interactivo
pnpm test:e2e:report     # Último reporte HTML

# Base de datos
pnpm db:generate         # Genera una migración nueva desde schema.ts
pnpm db:migrate:run      # Aplica migraciones (src/db/migrate.ts)
pnpm db:seed             # Seed determinista de dev (idempotente)
pnpm db:reset            # TRUNCATE de tablas de dominio + re-seed (solo local)
pnpm dev:setup           # migrate + seed + dev

# Simulador y rendimiento
pnpm db:simulate         # Llena una organización con datos coherentes en cascada
pnpm db:simulate:xl      # Igual, tier XL
pnpm db:measure          # Mide queries
pnpm db:smoke            # Smoke de TTFB

# Mantenimiento
pnpm db:backup / db:sync # Requieren @jocobi/db-tools (dependencia opcional)
pnpm audit:strict        # pnpm audit --audit-level=high
```

---

## 10. Base de datos y migraciones

- Cliente único en `src/db/index.ts` (singleton en dev, `max: 1` en serverless). No
  crees otro Pool.
- Tipos siempre inferidos: `typeof tabla.$inferSelect` / `$inferInsert`.
- Migraciones en `src/db/migrations/` (baseline `0000` + incrementales desde `0033`).

**Las migraciones son append-only** (`AGENTS.md` §15):

1. Cambia solo `src/db/schema.ts`.
2. `pnpm db:generate` para crear una migración **nueva**.
3. `pnpm db:migrate:run` para aplicarla.

Nunca edites, renombres, borres ni regeneres una migración existente, ni toques
`_journal.json` o los snapshots. Para producción usa conexión directa
(`db.<project>.supabase.co`), nunca el pooler.

**Simulador** (`src/db/simulate.ts` + `src/db/simulator/`): herramienta de
desarrollo que escribe la cadena V2 completa (identidad, estructura, calendario,
partidos, disciplina, liguilla, canchas) de forma reproducible e incremental. Cada
módulo nuevo agrega su "contributor". Ver `docs/ORGANIZATION-SIMULATOR.md`.

---

## 11. Tests

### Unit y componentes — Vitest

- Tests co-localizados: `map-player-view.test.ts`, `PlayerCard.test.tsx`.
- Entorno por defecto `node`; los que tocan DOM declaran `// @vitest-environment jsdom`.
- Hooks de Query: `createQueryWrapper()` de `@/shared/test/react-query` y mock de
  `@/shared/api/client`.
- Código nuevo sin pruebas no está completo: cubre loading, error, nulos y edge
  cases, no solo el happy path.

### End-to-end — Playwright

Specs en `e2e/`. Solo Chromium. Requiere `.env.local` con `DATABASE_URL` local.

Convención **BDD con `describe` anidados**: `Given` (estado inicial) → `When` (una
acción) → cada `Then` es un `test` independiente. El setup compartido va en
`beforeEach`.

```typescript
test.describe("Given a visitor on the public homepage", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test.describe("When they open the organizations directory", () => {
		test.beforeEach(async ({ page }) => {
			await page.getByRole("link", { name: "Organizaciones" }).click();
		});

		test("Then the URL becomes /organizaciones", async ({ page }) => {
			await expect(page).toHaveURL(/\/organizaciones(\?|$)/);
		});
	});
});
```

---

## 12. Seguridad

- **Sesiones propias** con HMAC-SHA256: la cookie `ts_session` solo lleva `userId`
  firmado; rol y organización se leen de la DB en cada request.
- **CURP:** se hashea en el servidor; el texto plano nunca toca la DB.
- **Scope por organización:** ninguna búsqueda de `global_players` para un flujo de
  organizador puede ser abierta a toda la plataforma (`AGENTS.md` §14).
- **Guards anti-producción** en `env.ts`, `drizzle.config.ts` y `seed.ts`.
- **Trivy** (`.github/workflows/security.yml`) escanea dependencias, secretos y
  misconfigurations en cada PR/push y falla con `CRITICAL`/`HIGH` que tengan fix.
  Escaneo semanal incluye `MEDIUM` sin bloquear.

Cuando Trivy falla:

1. Revisa la pestaña **Summary** del workflow.
2. Actualiza el paquete si hay fix (`pnpm update <paquete>`).
3. Si es transitiva, usa `pnpm.overrides` en `package.json`.
4. Si el fix no es compatible, agrégala a `.trivyignore` **con comentario** de por
   qué y cuándo revisarla. Una entrada sin justificación se rechaza.

Más reglas en `SECURITY_RULES.md` y `AGENTS.md` §8.

---

## 13. Flujo de git

| Rama      | Propósito                    |
| --------- | ---------------------------- |
| `master`  | Producción                   |
| `dev`     | Desarrollo activo — PRs aquí |
| `feat/*`  | Features                     |
| `fix/*`   | Correcciones                 |
| `chore/*` | Mantenimiento (deps, config) |

Commits con **Conventional Commits** (commitlint). Husky + lint-staged corren
Prettier y ESLint en cada commit.

---

## 14. Documentación

| Tema                        | Documento                                                                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Reglas del proyecto         | `AGENTS.md` (fuente de verdad)                                                                                                            |
| Producto y negocio          | `docs/PRODUCT-STRATEGY.md`, `docs/BUSINESS-MODEL.md`, `docs/SALES-PLAYBOOK.md`                                                            |
| Identidad del jugador       | `docs/player-identity-admin-ecosystem.md`, `docs/JUGADOR-PROVISIONAL.md`, `docs/CREDENCIAL-PASE-JUGADOR.md`                               |
| Multi-tenant y sitio de org | `docs/SUBDOMINIOS-MULTITENANT.md`, `docs/ORG-SITE-IMPLEMENTATION-PLAN.md`, `docs/ORG-THEMING.md`, `docs/ORG-SITE-SERVICIOS.md`            |
| Entitlements                | `docs/ENTITLEMENTS-Y-PERMISOS.md`                                                                                                         |
| Gestión de liga             | `docs/MODULOS-GESTION-LIGA.md`, `docs/NUEVA-TEMPORADA-V2.md`                                                                              |
| Sorteo y calendario         | `docs/scheduling-plan.md`, `src/features/scheduling/README.md`                                                                            |
| Cédula                      | `docs/PLAN-CEDULA-IMPRESA.md`, `docs/CEDULA-IMPRESA-SPEC.md`                                                                              |
| Análisis pre-partido        | `docs/ANALISIS-PREPARTIDO-V2.md`                                                                                                          |
| Frontend                    | `docs/FRONTEND-DATA-STRATEGY.md`, `docs/FRONTEND-UI-REFACTOR-PLAN.md`, `docs/REACT-QUERY-CACHE-STANDARD.md`, `docs/LIST-QUERY-FILTERS.md` |
| i18n y búsqueda             | `docs/I18N-PLAN.md`, `docs/UNIVERSAL-SEARCH.md`                                                                                           |
| Eliminación de V1           | `docs/V1-REMOVAL-PLAN.md`                                                                                                                 |
| Simulador                   | `docs/ORGANIZATION-SIMULATOR.md`                                                                                                          |
| Manual de usuario           | `docs/manual-usuario/`                                                                                                                    |

---

_TalachaStats — Tijuana, México_
