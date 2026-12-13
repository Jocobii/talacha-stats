# E3 — Auditoría, conceder/quitar módulos y pantalla del owner

> Parte de `docs/ENTITLEMENTS-Y-PERMISOS.md` (§10, Fase A). Requiere **E1 y E2** integradas.
> Antes de programar, lee **AGENTS.md completo** (en especial §3.2, §3.4, §7.2b, §7.4, §15, §17,
> §18, §19 y §20), el documento de arquitectura y esta spec. Si algo aquí contradice AGENTS.md,
> AGENTS.md manda: detente y repórtalo.

## 1. Objetivo

Que **tú, como owner**, puedas conceder, quitar y revocar módulos (`addon`) a cada organización
desde el admin, con vigencia opcional y una nota, y que **cada cambio quede auditado**.

Después de E3, para darle el piloto a una liga basta con entrar a su ficha y presionar
"Conceder". No hace falta tocar SQL.

Conexión con el norte (§1.5): es la palanca comercial para activar la presencia digital de cada
liga (contacto, servicios, rentas) sin tocar lo `core` que alimenta el dato.

## 2. Alcance

**Incluye**

- Tabla `entitlement_events` (auditoría, solo inserts) + migración nueva.
- Mutaciones en transacción: `setEntitlement` (conceder/revocar/editar vigencia) y
  `removeEntitlement` (volver al default, sin fila).
- Endpoints solo para owner: `PUT` y `DELETE` en
  `/api/organizations/[id]/entitlements/[featureKey]`.
- Sección **"Módulos"** en `/admin/organizations/[id]`, visible solo para el owner.
- Mapper puro → `EntitlementAdminView` (§19) y sus pruebas.

**No incluye**

- Ocultar pestañas o secciones según entitlements (**E4**).
- Que la organización vea o prenda/apague sus módulos (Fase A', con el módulo comercial).
- Paquetes, límites, cobro (Fases B–D).
- Historial visible en la UI: los eventos se guardan, pero la vista del historial queda para después
  (ver §9).

## 3. Contexto del código actual

| Qué                                                  | Dónde                                                                                                  | Nota                                                                                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Tabla de entitlements, query de vigentes, resolvedor | E2: `organization_entitlements`, `entities/entitlement`, `features/entitlements`                       | E3 agrega escrituras y la lectura "todas las filas" para el admin                                                       |
| Ficha de la organización                             | `src/app/(shell)/admin/organizations/[id]/page.tsx` (Server) + `OrganizationDetailClient.tsx` (Client) | Ya distingue `isOwner`. La sección nueva va **debajo** del grid actual, sin tocar el contenido existente                |
| Endpoint owner-only de referencia                    | `src/app/api/organizations/[id]/approve/route.ts`                                                      | `session.role !== "owner"` → 403                                                                                        |
| Endpoint con Zod de referencia                       | `src/app/api/organizations/[id]/theme/route.ts`                                                        | `safeParse` → `parsed.error.issues[0]?.message`                                                                         |
| Cliente HTTP                                         | `@/shared/api/client` → `apiFetch`                                                                     | Obligatorio en Client Components (§11)                                                                                  |
| Feedback de mutaciones                               | `notify.success` / `notify.error` (§7.2b)                                                              | Busca el import exacto en otro hook de mutación (ej. `features/organization-rules/model/useUpdateOrganizationRules.ts`) |
| Transacciones                                        | §3.4: en `features/`, nunca en routes ni en queries                                                    |                                                                                                                         |
| Catálogo                                             | `@/shared/entitlements` → `FEATURES`, `isFeatureKey`, `isCoreFeature`, `getFeatureDependencies`        |                                                                                                                         |

## 4. Arquitectura

### 4.1 Tabla `entitlement_events` (`src/db/schema.ts`)

```ts
export const ENTITLEMENT_EVENT_ACTIONS = ["set", "removed"] as const;
export type EntitlementEventAction = (typeof ENTITLEMENT_EVENT_ACTIONS)[number];

export const entitlementEvents = pgTable(
	"entitlement_events",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		organizationId: uuid("organization_id")
			.notNull()
			.references(() => organizations.id, { onDelete: "cascade" }),
		featureKey: text("feature_key").notNull(),
		action: text("action").notNull().$type<EntitlementEventAction>(),
		// Fila completa antes/después (null en alta o en remove). Para auditoría, no para lógica.
		before: jsonb("before"),
		after: jsonb("after"),
		actorUserId: uuid("actor_user_id").references(() => users.id, { onDelete: "set null" }),
		createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(t) => [
		index("ee_org_created_idx").on(t.organizationId, t.createdAt),
		check("chk_entitlement_event_action", drizzleSql`${t.action} IN ('set','removed')`),
	],
);
```

- **Solo inserts.** No hay código que haga `UPDATE` ni `DELETE` sobre esta tabla.
- Dos acciones bastan: `set` (alta o cambio; `before` dice si existía) y `removed`. El detalle
  (grant → revoke, nueva fecha) se lee comparando `before`/`after`.
- `ON DELETE CASCADE` con la org: si se borra una org, su auditoría se va con ella (igual que sus datos).
- Migración: **§15 al pie de la letra** (ver E2 §4.2). Una migración nueva solo con esta tabla.

### 4.2 Entidad (`src/entities/entitlement/`)

Agregar a lo que dejó E2:

```ts
// model.ts — contratos (§7.4)
export const SetEntitlementSchema = z
	.object({
		effect: z.enum(ENTITLEMENT_EFFECTS),
		source: z.enum(ENTITLEMENT_SOURCES),
		startsAt: z.coerce.date().optional(), // default: now (lo pone la feature)
		endsAt: z.coerce.date().nullable(), // null = sin vencimiento
		note: z.string().trim().max(280).nullable(),
	})
	.refine((v) => !v.endsAt || !v.startsAt || v.endsAt > v.startsAt, {
		message: "La fecha de fin debe ser posterior a la de inicio.",
		path: ["endsAt"],
	});
export type SetEntitlementInput = z.infer<typeof SetEntitlementSchema>;

/** Fila completa para la pantalla del owner (todas, vigentes o no). */
export type OrgEntitlementRowDto = Pick<
	OrganizationEntitlement,
	"featureKey" | "effect" | "source" | "startsAt" | "endsAt" | "note" | "updatedAt"
>;
```

Ojo: `model.ts` importa el schema de Zod, que corre en server y cliente. Si `ENTITLEMENT_EFFECTS`
vive en `@/db/schema`, revisa que importarlo en un Client Component no arrastre el driver de la
DB. Si lo arrastra, define el schema de Zod en un archivo client-safe dentro de
`features/entitlements/model/` (como hace `features/org-theming/model/theme-form-schema.ts`) y
deja en `entities` solo los tipos.

```ts
// queries.ts — lecturas nuevas (las escrituras viven en features, §3.4)
export async function listOrgEntitlementRows(organizationId: string): Promise<OrgEntitlementRowDto[]>;
export async function findOrgEntitlementRow(tx | db, organizationId, featureKey): Promise<OrganizationEntitlement | null>;
```

### 4.3 Mutaciones (`src/features/entitlements/`)

```
features/entitlements/
├── set-entitlement.ts      setEntitlement(orgId, featureKey, input, actorUserId)
├── remove-entitlement.ts   removeEntitlement(orgId, featureKey, actorUserId)
└── lib/validate-feature-key.ts
```

```ts
export type EntitlementMutationResult =
	| { ok: true }
	| { ok: false; code: "UNKNOWN_FEATURE" | "CORE_FEATURE" | "ORG_NOT_FOUND"; message: string };
```

Reglas de `setEntitlement` (una transacción, §3.4):

1. `featureKey` debe pasar `isFeatureKey` → si no, `UNKNOWN_FEATURE`.
2. No puede ser `core` → `CORE_FEATURE` ("Las funciones base siempre están incluidas"). Es la red
   de seguridad de `BUSINESS-MODEL.md` §2.
3. La org debe existir → `ORG_NOT_FOUND`.
4. Dentro de la transacción: leer la fila actual (`before`), hacer **upsert** por
   `(organization_id, feature_key)` (`onConflictDoUpdate`, con `updatedAt = now`, `grantedBy = actor`),
   e insertar el evento `set` con `before`/`after`.

Reglas de `removeEntitlement` (una transacción): mismas validaciones 1–3. Si no hay fila, es
idempotente: devuelve `ok: true` **sin** insertar evento. Si hay fila, la borra e inserta el evento
`removed` con `before`.

**Quitar ≠ revocar:**

- _Quitar_ (`DELETE`) borra la fila: la org vuelve al default (addon apagado). Es lo normal para
  "se acabó el piloto".
- _Revocar_ (`effect = 'revoke'`) existe para cuando haya paquetes (Fase B): quita algo que el
  paquete sí incluye. En Fase A da el mismo resultado visible que quitar. La UI lo muestra como una
  opción avanzada (ver 4.6).

Dependencias: **no** se conceden en cascada automáticamente. Si concedes `site.services` sin
`site.whatsapp_cta`, se guarda tal cual y el resolvedor la deja apagada. La UI avisa (4.6). Así lo
que guardas es exactamente lo que pediste.

### 4.4 Endpoints (controladores delgados, §3.2)

```
PUT    /api/organizations/[id]/entitlements/[featureKey]   body: SetEntitlementInput
DELETE /api/organizations/[id]/entitlements/[featureKey]
```

Orden en ambos:

1. `getSessionUserFromRequest` → 401 si no hay sesión.
2. `session.role !== "owner"` → **403**. Solo el owner; ni el organizer de esa org.
3. (PUT) `SetEntitlementSchema.safeParse` → 400 con `issues[0].message`.
4. Llamar a la feature; mapear `UNKNOWN_FEATURE` → 400, `CORE_FEATURE` → 400,
   `ORG_NOT_FOUND` → 404. `ok` → `apiSuccess({ ok: true })`.
5. Errores inesperados: `console.error` + 500 (patrón del route de tema). Nada de `catch` vacío.

No hay `GET`: la pantalla lee en el servidor (4.5).

### 4.5 Lectura para la pantalla (Server Component)

En `admin/organizations/[id]/page.tsx`, **solo si `session.role === "owner"`**:

```ts
const [rows, effective] = await Promise.all([
	listOrgEntitlementRows(org.id),
	getOrgEntitlements(org.id),
]);
const entitlementsView = mapEntitlementAdminView({ rows, effective, now: new Date() });
```

El resolvedor de E2 decide qué está **efectivamente** activo. El mapper solo arma lo que se muestra.

### 4.6 ViewModel y UI

**Mapper puro** `features/entitlements/lib/map-entitlement-admin-view.ts` (§19):

```ts
export type EntitlementRowStatus =
	| "active" // efectivo hoy
	| "scheduled" // grant con startsAt futuro
	| "expired" // grant con endsAt pasado
	| "revoked" // effect = revoke
	| "blocked" // grant vigente pero apagado por dependencia faltante
	| "off"; // sin fila

export type EntitlementAdminItem = {
	featureKey: FeatureKey;
	label: string;
	description: string;
	category: FeatureCategory;
	status: EntitlementRowStatus;
	source: EntitlementSource | null;
	endsAtLabel: string | null; // "vence 31 ene 2027"
	note: string | null;
	missingDependencies: string[]; // labels, ej. ["WhatsApp y contacto en el sitio"]
};

export type EntitlementAdminView = {
	addons: EntitlementAdminItem[]; // orden del catálogo, agrupables por category
	coreLabels: string[]; // "Incluido siempre"
};
```

`status` se calcula en memoria **solo para mostrarlo**. La autorización nunca usa este campo; usa
`getOrgEntitlements` (E2), que filtra en la query (§17). Déjalo comentado en el mapper.

Fechas en `America/Tijuana`: reutiliza el helper de formato de fechas que ya exista. Revisa
`features/org-site/lib/format-site-date.ts`; si no aplica, crea uno en `lib/` con prueba.

**UI** (`features/entitlements/ui/`), cada componente ≤ 150 líneas (§3.5) y con los primitivos
de §7.2a:

- `OrgEntitlementsPanel.tsx` (orquestador, ≤ 80 líneas): título "Módulos", texto corto
  ("Lo que concedas aquí se aplica de inmediato en la siguiente carga de página"), lista de addons
  agrupada por categoría y un bloque plegable "Incluido siempre" con `coreLabels`.
- `EntitlementRow.tsx`: label, descripción, badge de estado (Activo / Programado / Vencido /
  Revocado / Bloqueado / Apagado), origen ("Piloto", "Prueba", "Manual"), vencimiento, nota. Si
  `missingDependencies` no está vacío: aviso "Requiere: …".
  Acciones:
  - Sin fila → **Conceder** (abre el formulario).
  - Con fila → **Editar** y **Quitar** (confirmación: "La liga deja de ver este módulo. Sus datos no se borran.").
  - Opción secundaria **Revocar**, con un texto que explique que sirve para excepciones sobre paquetes.
- `EntitlementGrantForm.tsx`: origen (manual / piloto / prueba), "vence el" (opcional) y nota.
  Sin react-hook-form (§11).
- `model/useEntitlementMutations.ts`: `apiFetch` a PUT/DELETE; en éxito `notify.success` +
  `router.refresh()`; en error `notify.error(result.error)` (§7.2b). **No usa React Query:** el dato
  vive en el Server Component y `router.refresh()` lo vuelve a pedir. Así no hay caché de cliente
  que invalidar (arquitectura §5.3).

Integración en `page.tsx`: renderiza `<OrgEntitlementsPanel view={entitlementsView} orgId={org.id} />`
debajo de `OrganizationDetailClient`, solo para el owner. No modifiques `OrganizationDetailClient`.

## 5. Pasos (en orden, cada uno verificable)

1. Tabla `entitlement_events` en `schema.ts` → `pnpm db:generate` → revisar el SQL → `pnpm db:migrate:run`
   en **local/dev** con conexión directa (§15).
2. `entities/entitlement`: `SetEntitlementSchema`, `OrgEntitlementRowDto`, `listOrgEntitlementRows`,
   `findOrgEntitlementRow`.
3. `features/entitlements`: `validate-feature-key`, `setEntitlement`, `removeEntitlement` + pruebas.
4. Endpoints PUT/DELETE + pruebas del route (auth, rol, Zod y mapeo de códigos).
5. Mapper `mapEntitlementAdminView` + pruebas.
6. UI y hook de mutaciones + pruebas de componentes con lógica.
7. Integración en `admin/organizations/[id]/page.tsx` (solo owner).
8. Verificación manual (§7).
9. Docs: E3 ✅ en `ENTITLEMENTS-Y-PERMISOS.md` §10; en AGENTS.md §1.6 mencionar la sección
   "Módulos" del owner.

## 6. Pruebas (Vitest)

`set-entitlement.test.ts` / `remove-entitlement.test.ts` (mockear `@/db` o las funciones de `entities`):

- Key desconocida → `UNKNOWN_FEATURE`, sin escribir nada.
- Key `core.*` → `CORE_FEATURE`, sin escribir nada.
- Org inexistente → `ORG_NOT_FOUND`.
- Alta: upsert + evento `set` con `before: null`.
- Cambio (grant → revoke, o nueva fecha): evento `set` con `before` y `after` distintos.
- Remove con fila: borra + evento `removed`. Remove sin fila: `ok` y **sin** evento (idempotente).
- Si el insert del evento falla, la transacción no deja la fila cambiada (la transacción se propaga).

Route tests:

- Sin sesión → 401. Organizer (aunque sea de esa org) → 403. Owner → pasa.
- Body inválido (`effect: "x"`, `endsAt` antes de `startsAt`) → 400 con mensaje.
- `CORE_FEATURE` → 400; `ORG_NOT_FOUND` → 404.

`map-entitlement-admin-view.test.ts`:

- Sin filas → todos los addons `off` y `coreLabels` completo.
- Grant vigente y efectivo → `active`.
- Grant vigente sin su dependencia → `blocked` con `missingDependencies`.
- Grant con `startsAt` futuro → `scheduled`; con `endsAt` pasado → `expired`.
- `effect: revoke` → `revoked`.
- Fila con key fuera del catálogo → no aparece y no truena.
- Orden = orden del catálogo.

UI:

- `EntitlementRow` muestra la acción correcta por estado (Conceder vs Editar/Quitar).
- Muestra "Requiere: …" cuando hay dependencias faltantes.
- El hook llama `router.refresh()` en éxito y `notify.error` en error.

## 7. Verificación manual

1. Como owner, abre `/admin/organizations/<id>` de una org de prueba → aparece "Módulos", todo "Apagado".
2. Concede `site.services` sin WhatsApp → queda "Bloqueado — Requiere: WhatsApp y contacto en el sitio".
3. Concede `site.whatsapp_cta` → ambos pasan a "Activo" al refrescar.
4. Concede uno como "Prueba" con vencimiento de ayer → "Vencido".
5. Quita uno → vuelve a "Apagado"; en `entitlement_events` existe el evento `removed`.
6. Como organizer de esa org, la ficha **no** muestra "Módulos", y un `PUT` directo al endpoint
   responde 403.
7. Intenta un `PUT` a `core.registration` → 400.

## 8. Criterios de aceptación

- [ ] Migración nueva y única para `entitlement_events`; ninguna previa modificada (§15).
- [ ] Mutaciones en transacción dentro de `features/` (§3.4); escritura de fila + evento atómica.
- [ ] Solo el owner puede conceder/quitar; las `core` no se pueden tocar.
- [ ] La sección "Módulos" usa ViewModel (§19), `notify` en toda mutación (§7.2b) y `router.refresh()`.
- [ ] Sin React Query ni almacenamiento en el cliente para entitlements.
- [ ] Componentes ≤ 150 líneas, funciones ≤ 20, sin `any`.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Commits sugeridos: `feat(entitlements): auditoría de cambios de módulos`,
      `feat(entitlements): conceder y quitar módulos por organización`,
      `feat(admin): sección de módulos en la ficha de la organización`.

## 9. Fuera de alcance / notas

- **Historial en UI:** una lista "Últimos cambios" leyendo `entitlement_events` (por `ee_org_created_idx`).
  Es barato agregarla después.
- **E4** usa `getOrgEntitlements` para ocultar pestañas del admin y secciones del sitio.
- **Fase B** agregará `plan` a `ENTITLEMENT_SOURCES` y una pantalla de paquetes; esta sección seguirá
  sirviendo para las excepciones por organización.
