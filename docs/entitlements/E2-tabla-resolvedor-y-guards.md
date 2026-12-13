# E2 — Tabla de entitlements, resolvedor y guards

> Parte de `docs/ENTITLEMENTS-Y-PERMISOS.md` (§10, Fase A). Requiere **E1** en `main`/`dev`
> (`src/shared/entitlements/`). Antes de programar, lee **AGENTS.md completo** (en especial §3.2,
> §3.4, §4.1, §15, §17 y §20), el documento de arquitectura y esta spec. Si algo aquí contradice
> AGENTS.md, AGENTS.md manda: detente y repórtalo.

## 1. Objetivo

Conectar el cálculo puro de E1 con la base de datos: guardar **qué módulos tiene concedidos o
revocados cada organización**, leerlos filtrando la vigencia en la query, y exponer una API
interna mínima para el resto del código:

- `getOrgEntitlements(orgId)` → `EntitlementSet` (para Server Components y mappers).
- `requireFeature(orgId, feature)` → compuerta para API routes y mutaciones.
- `hasFeature(orgId, feature)` → booleano cómodo para decisiones de UI en el servidor.

Es la pieza que convierte "el servidor decide en cada request" (arquitectura §0) en código real.

Conexión con el norte (§1.5): permite vender y apagar módulos de presencia digital sin tocar
nunca lo `core` que alimenta el dato (registro CURP, cédulas).

## 2. Alcance

**Incluye**

- Tabla `organization_entitlements` + migración nueva (append-only).
- `entities/entitlement/`: tipos de fila y `loadActiveEntitlementRows(orgId, now)`.
- `features/entitlements/`: `getOrgEntitlements`, `requireFeature`, `hasFeature`, constantes.
- Pruebas unitarias del resolvedor y los guards (con la query mockeada).

**No incluye**

- Tabla `entitlement_events` (auditoría): llega en **E3**, junto con las mutaciones que la escriben.
- `grant.ts` / `revoke.ts`, endpoints, pantalla del owner (E3).
- Ocultar pestañas o secciones del sitio (E4). **Nadie llama a los guards todavía**; E2 solo los deja listos.
- Paquetes (`plans`, Fase B) ni límites numéricos (Fase C).

Como no hay mutaciones en E2, las filas de prueba se insertan a mano (§7).

## 3. Contexto del código actual

| Qué                                              | Dónde                                                                  | Nota                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Cálculo puro y catálogo                          | `src/shared/entitlements/` (E1)                                        | `computeEntitlements(rows)`, `ActiveEntitlementRow`, `FeatureKey`, `isFeatureKey`          |
| Patrón de tabla 1:N por org con CHECKs           | `src/db/schema.ts` → `venueRentals` (`RENTAL_STATUSES`, `check(...)`)  | Mismo estilo de constantes `as const` + `$type<>()` + `check`                              |
| Patrón de catálogo en código, DB solo guarda ids | `organizationThemes`, `skinActivations`                                | Una key que sale del catálogo deja la fila inerte                                          |
| Patrón de entidad (tipos + queries)              | `src/entities/skin-activation/` (`model.ts`, `queries.ts`, `index.ts`) | Tipos con `$inferSelect`/`$inferInsert` (§4.1); el filtro de fechas va en el `WHERE` (§17) |
| Patrón de `cache()` por request                  | `src/features/org-theming/get-org-theme.ts`                            | `cache(async …)` deduplica dentro de un render                                             |
| Auth y rol                                       | `src/shared/lib/auth.ts` → `canManageOrganization`                     | Los entitlements son de la **org**; el permiso del usuario es otra capa                    |
| Respuesta de error con detalle                   | `src/types/index.ts` → `apiError(message, status, detail?)`            | Ya acepta `{ code }`                                                                       |
| Migraciones                                      | `drizzle/migrations/`, `pnpm db:generate`, `pnpm db:migrate:run`       | §15: append-only, conexión directa                                                         |

## 4. Arquitectura

### 4.1 Tabla (`src/db/schema.ts`)

```ts
export const ENTITLEMENT_EFFECTS = ["grant", "revoke"] as const;
export type EntitlementEffectValue = (typeof ENTITLEMENT_EFFECTS)[number];

// 'plan' se agrega en Fase B (migración nueva que amplía el CHECK).
export const ENTITLEMENT_SOURCES = ["manual", "pilot", "trial"] as const;
export type EntitlementSource = (typeof ENTITLEMENT_SOURCES)[number];

export const organizationEntitlements = pgTable(
	"organization_entitlements",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		organizationId: uuid("organization_id")
			.notNull()
			.references(() => organizations.id, { onDelete: "cascade" }),
		// Key del catálogo en código (shared/entitlements). NO es FK: se valida en la
		// capa de feature al escribir (E3) y se tolera al leer (key retirada = fila inerte).
		featureKey: text("feature_key").notNull(),
		effect: text("effect").notNull().$type<EntitlementEffectValue>(),
		source: text("source").notNull().$type<EntitlementSource>(),
		startsAt: timestamp("starts_at", { withTimezone: true }).defaultNow().notNull(),
		endsAt: timestamp("ends_at", { withTimezone: true }), // NULL = sin vencimiento
		note: text("note"), // "Piloto Novofut, acordado en reunión"
		grantedBy: uuid("granted_by").references(() => users.id, { onDelete: "set null" }),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(t) => [
		unique("uq_org_entitlements_org_feature").on(t.organizationId, t.featureKey),
		check("chk_entitlement_effect", drizzleSql`${t.effect} IN ('grant','revoke')`),
		check("chk_entitlement_source", drizzleSql`${t.source} IN ('manual','pilot','trial')`),
		check("chk_entitlement_dates", drizzleSql`${t.endsAt} IS NULL OR ${t.endsAt} > ${t.startsAt}`),
	],
);

export type OrganizationEntitlement = typeof organizationEntitlements.$inferSelect;
export type NewOrganizationEntitlement = typeof organizationEntitlements.$inferInsert;
```

Decisiones:

- **`UNIQUE(organization_id, feature_key)`** (§4.3): una org tiene como máximo **una** fila por
  feature. Cambiar de grant a revoke es un `UPDATE` (en E3), no una fila nueva. Su índice, con
  `organization_id` primero, ya sirve para la lectura por org: **no se agrega otro índice**.
- **`effect` / `source` con `$type<>()` y `CHECK`**, igual que `venue_rentals.status`.
- **`featureKey` sin FK ni CHECK contra el catálogo:** el catálogo vive en código; validarlo en DB
  obligaría a una migración por cada feature nueva.
- Verifica que el tipo `OrganizationEntitlement` salga también por `@/db` (patrón de `League` en
  `entities/league/model.ts`); si `src/db/index.ts` no reexporta el schema completo, agrégalo ahí.
- `users` y `organizations` ya están definidos antes en `schema.ts`; si el orden de declaración
  importa para el `references`, coloca la tabla después de ambos.
- El tipo `EntitlementEffectValue` (`"grant" | "revoke"`) es **estructuralmente idéntico** al
  `EntitlementEffect` de `shared/entitlements/compute.ts`. No hay cast: si alguien cambia uno y
  no el otro, `loadActiveEntitlementRows` deja de compilar.

### 4.2 Migración

Sigue **§15 al pie de la letra**:

1. Inspecciona `drizzle/migrations/` y confirma que no hay inconsistencias. Si las hay: **detente y
   repórtalo**, no corrijas el historial.
2. Modifica solo `src/db/schema.ts`.
3. `pnpm db:generate` → debe crear **una** migración nueva, solo con `CREATE TABLE`, el `UNIQUE`,
   las FKs y los 3 `CHECK`. Revisa el SQL: si trae algo más (cambios a otras tablas), hay drift:
   detente y repórtalo.
4. Aplícala primero en tu DB local/dev con `pnpm db:migrate:run`, **con conexión directa**
   (no pooler). No toques staging ni producción: eso lo decide el dev.
5. La migración es forward-only: no destruye datos.

### 4.3 Entidad (`src/entities/entitlement/`)

```
entities/entitlement/
├── model.ts     tipos de fila reexportados desde @/db (§4.1, §7.4)
├── queries.ts   loadActiveEntitlementRows
└── index.ts     exports públicos
```

```ts
// queries.ts — solo lectura; las escrituras llegan en E3 (features/entitlements/grant.ts)
export async function loadActiveEntitlementRows(
	organizationId: string,
	now: Date,
): Promise<ActiveEntitlementRow[]> {
	return db
		.select({
			featureKey: organizationEntitlements.featureKey,
			effect: organizationEntitlements.effect,
		})
		.from(organizationEntitlements)
		.where(
			and(
				eq(organizationEntitlements.organizationId, organizationId),
				lte(organizationEntitlements.startsAt, now),
				or(isNull(organizationEntitlements.endsAt), gt(organizationEntitlements.endsAt, now)),
			),
		);
}
```

- **La vigencia se filtra en el `WHERE`, nunca en memoria** (§17). Es lo que permite que un trial
  vencido se apague solo, sin cron.
- `now` entra como parámetro para que el llamador (y las pruebas) controlen la hora.
- Una org sin filas devuelve `[]` → el cálculo da "solo core". Es el estado de todas las orgs
  existentes al desplegar (decisión §11.3: addons apagados).
- Importa `ActiveEntitlementRow` desde `@/shared/entitlements` (entities puede depender de shared).

### 4.4 Feature (`src/features/entitlements/`)

```
features/entitlements/
├── constants.ts    FEATURE_NOT_ENTITLED_CODE, mensaje por defecto
├── resolve.ts      getOrgEntitlements (con cache() de React)
├── guards.ts       requireFeature, hasFeature
└── index.ts        exports públicos
```

```ts
// resolve.ts
export const getOrgEntitlements = cache(async (organizationId: string): Promise<EntitlementSet> => {
	const rows = await loadActiveEntitlementRows(organizationId, new Date());
	return computeEntitlements(rows);
});
```

```ts
// guards.ts
export type FeatureGate =
	{ ok: true } | { ok: false; code: typeof FEATURE_NOT_ENTITLED_CODE; message: string };

export async function requireFeature(
	organizationId: string,
	feature: FeatureKey,
): Promise<FeatureGate>;
export async function hasFeature(organizationId: string, feature: FeatureKey): Promise<boolean>;
```

Reglas:

- **`cache()` solo deduplica dentro de una request.** En la request siguiente se vuelve a leer la DB.
  **No** uses `"use cache"`, `unstable_cache` ni cachés entre requests (arquitectura §4 y §7).
- **Fail-closed:** si la query falla, `getOrgEntitlements` **lanza**; los guards no capturan el error.
  El route devuelve 500 y la UI no muestra el módulo. Nunca se "abre" el acceso por un error de DB
  (a diferencia de los SDKs _fail-open_ de servicios externos).
- Uso previsto en un route (lo conectan E3/E4 y las features del módulo comercial):

  ```ts
  const gate = await requireFeature(orgId, "site.services");
  if (!gate.ok) return apiError(gate.message, 403, { code: gate.code });
  ```

- `requireFeature` **no** revisa permisos del usuario (`canManageOrganization`): el entitlement es de
  la org; el permiso es otra capa y se evalúa antes, en el route.
- Sin `try/catch` vacíos (§18.4) y sin `any`.

## 5. Pasos (en orden, cada uno verificable)

1. Agregar constantes, tabla y tipos a `src/db/schema.ts` (§4.1). `pnpm typecheck` en verde.
2. `pnpm db:generate` → revisar que el SQL sea solo la tabla nueva (§4.2). **No editar** migraciones previas.
3. Aplicar la migración en **DB local/dev** con `pnpm db:migrate:run`.
4. Crear `src/entities/entitlement/` (`model.ts`, `queries.ts`, `index.ts`).
5. Crear `src/features/entitlements/` (`constants.ts`, `resolve.ts`, `guards.ts`, `index.ts`).
6. Escribir las pruebas (§6) → verdes.
7. Verificación manual contra la DB local con el SQL de §7.
8. Docs: en `docs/ENTITLEMENTS-Y-PERMISOS.md` marcar E2 ✅ y mover `entitlement_events` a E3 (§3.1);
   en `AGENTS.md` §1.6 ampliar la entrada de entitlements con `entities/entitlement` y
   `features/entitlements`.

## 6. Pruebas (Vitest, `environment: "node"`)

`features/entitlements/resolve.test.ts` — mockear `@/entities/entitlement`:

- Sin filas → todas las `core` y ningún addon.
- Con una fila `grant site.whatsapp_cta` → `has("site.whatsapp_cta")` es `true`.
- Llama a `loadActiveEntitlementRows` con el `organizationId` correcto y una instancia de `Date`.
- Si la query lanza, `getOrgEntitlements` **rechaza** (fail-closed).

`features/entitlements/guards.test.ts` — mockear `./resolve`:

- Feature habilitada → `requireFeature` devuelve `{ ok: true }`.
- Feature no habilitada → `{ ok: false, code: "FEATURE_NOT_ENTITLED", message }` (mensaje no vacío).
- Una `core` siempre devuelve `ok: true`, aun sin filas.
- `hasFeature` coincide con `requireFeature(...).ok`.
- Si el resolvedor rechaza, los guards **propagan** el error (no devuelven `ok: true`).

Cobertura de la vigencia: la lógica está en el `WHERE`, que no se prueba con unitarias; se verifica
con el SQL manual de §7.

## 7. Verificación manual (DB local/dev)

Con una org de prueba (`<ORG>` = su uuid) y `psql` o el cliente que uses, inserta:

```sql
-- 1) vigente sin vencimiento   → debe contar
INSERT INTO organization_entitlements (organization_id, feature_key, effect, source)
VALUES ('<ORG>', 'site.whatsapp_cta', 'grant', 'manual');

-- 2) vencida                   → NO debe contar
INSERT INTO organization_entitlements (organization_id, feature_key, effect, source, starts_at, ends_at)
VALUES ('<ORG>', 'site.services', 'grant', 'trial', now() - interval '10 days', now() - interval '1 day');

-- 3) futura                    → NO debe contar todavía
INSERT INTO organization_entitlements (organization_id, feature_key, effect, source, starts_at)
VALUES ('<ORG>', 'site.venue_rentals', 'grant', 'pilot', now() + interval '7 days');
```

Resultado esperado de `getOrgEntitlements('<ORG>')`: todas las `core` + `site.whatsapp_cta`,
y **ninguna** de `site.services` ni `site.venue_rentals`. Comprueba además:

- Cambiar (2) a `ends_at = now() + interval '1 day'` y volver a consultar → `site.services` aparece
  (gracias a la dependencia, ya con `site.whatsapp_cta`) **sin reiniciar nada**.
- Un `UPDATE ... SET effect = 'revoke'` sobre (1) apaga `site.whatsapp_cta` en la siguiente request.
- Otra org distinta **no** hereda nada.
- Insertar `effect = 'otro'` o `ends_at <= starts_at` falla por los `CHECK`.
- Borrar la org borra sus filas (`ON DELETE CASCADE`).

## 8. Criterios de aceptación

- [ ] Migración nueva, única, solo con la tabla; ninguna migración previa modificada (§15).
- [ ] Aplicada en local/dev con conexión directa; staging/producción **no** tocados.
- [ ] `loadActiveEntitlementRows` filtra la vigencia en el `WHERE`.
- [ ] `getOrgEntitlements` usa `cache()` de React y ninguna caché entre requests.
- [ ] Fail-closed verificado con prueba.
- [ ] Sin `any`, sin `as` sin documentar; funciones ≤ 20 líneas; ≤ 3 niveles de indentación.
- [ ] Nadie en la app llama aún a los guards (E4 los conecta).
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 y checklist de migraciones §15 revisados.
- [ ] Commits: `feat(entitlements): tabla organization_entitlements y migración` y
      `feat(entitlements): resolvedor por organización y guards`.

## 9. Fuera de alcance / notas para las siguientes

- **E3:** `entitlement_events` (auditoría, solo inserts), `grant.ts` / `revoke.ts` en transacción
  (§3.4) que escriben la fila y su evento, endpoints `/api/organizations/[id]/entitlements` solo para
  `owner`, y la pantalla en `/admin/organizations/[id]`. Valida `feature_key` con `isFeatureKey` al
  escribir y **rechaza** conceder/revocar una `core`.
- **E4:** el sitio público resuelve la org por **slug**; allí hará falta `slug → organizationId`
  (hay queries existentes en `entities/organization`) antes de llamar a `getOrgEntitlements`. También
  conecta `OrgTabBar` y los mappers de `org-site` con `has(...)`.
- **Fase B:** `plan` se agregará a `ENTITLEMENT_SOURCES` y al `CHECK` con una migración nueva, y la
  query sumará el paquete vigente de la org.
