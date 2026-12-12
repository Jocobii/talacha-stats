# Módulos, entitlements y permisos — arquitectura

> Estado: **propuesta de arquitectura** (dic 2026). Define cómo TalachaStats decide
> qué puede usar cada organización (módulos/paquetes) y qué puede hacer cada usuario.
> Todas las features de `docs/ORG-SITE-SERVICIOS.md` y las que vengan se montan
> sobre esto. Fuente de verdad de reglas generales: `AGENTS.md`.

---

## 0. El problema que queremos evitar

Patrón clásico (y doloroso):

1. El API responde la lista de permisos al hacer login.
2. El front la guarda en `localStorage` (o dentro de un JWT).
3. El front decide qué mostrar y qué dejar hacer comparando contra esa copia.
4. El admin cambia un permiso → el usuario sigue viendo lo viejo hasta que
   cierra sesión, se vence el token o limpia la caché.

Raíz del problema: **la decisión vive en una copia del cliente**, no en el
servidor, y esa copia no tiene forma de enterarse de que cambió.

Regla de este documento: **el servidor es la única autoridad y decide en cada
request. El cliente nunca guarda permisos ni decide nada por su cuenta.**

### Lo que ya juega a favor (código actual)

- La cookie `ts_session` solo lleva `userId` + firma HMAC (`shared/lib/session.ts`).
  `role` y `organizationId` se leen **de la DB en cada request**
  (`shared/lib/auth.ts → resolveUser`). No hay claims que se queden viejos.
- El sitio público de la org es 100% dinámico (no usa `revalidate`,
  `"use cache"` ni `unstable_cache`). Cada visita ve el estado actual.
- La app es Server Components por defecto (§3.3): la mayoría de las decisiones
  de UI se pueden tomar en el servidor, antes de mandar HTML.

---

## 1. Estándar de la industria: separar cuatro preguntas

Las plataformas SaaS maduras (Stripe Billing Entitlements, Stigg, Auth0 FGA,
Frontegg, WorkOS) separan conceptos que en sistemas caseros se mezclan. Usamos
el mismo vocabulario:

| Concepto        | Pregunta                                      | Quién lo decide                          | Ejemplo                                                         |
| --------------- | --------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------- |
| **Feature**     | ¿Qué capacidades existen?                     | Código (catálogo)                        | `site.services`                                                 |
| **Entitlement** | ¿Esta **organización** puede usar la feature? | Owner (manual) → después el paquete/pago | "Novofut tiene servicios hasta el 31 ene"                       |
| **Permission**  | ¿Este **usuario** puede hacer esta acción?    | Rol del usuario                          | "Un organizer de Novofut puede editar los servicios de Novofut" |
| **Setting**     | ¿La org lo quiere **mostrar/activar** ahora?  | La organización                          | "Servicios apagados esta temporada"                             |

Reglas que salen de ahí:

- **El código nunca pregunta por el plan.** Nada de `if (plan === "pro")`. El
  código pregunta `has("site.services")`. Un plan/paquete es solo **un grupo de
  entitlements**; cambiar qué incluye un paquete no requiere deploy.
- **Entitlement ≠ permiso.** Aunque el usuario sea admin de su org, si la org
  no tiene el entitlement, no puede usar la feature. Y al revés: tener el
  entitlement no le da a cualquier usuario de la org poder para administrarla.
- **Entitlement ≠ feature flag de lanzamiento.** Los flags de rollout son
  temporales; los entitlements son permanentes y comerciales.

Una acción se permite solo si **todo** se cumple:

```
puede = entitlement(org, feature) ∧ permission(user, acción, org) [∧ setting(org, feature) para mostrar en público]
```

---

## 2. Catálogo de features (en código)

Mismo patrón que temas y skins: el catálogo vive en código, la DB guarda ids.

```ts
// src/shared/entitlements/features.ts (puro, client-safe)
export const FEATURES = {
	"site.services": { label: "Catálogo de servicios", tier: "addon" },
	"site.venue_rentals": { label: "Renta de canchas pública", tier: "addon" },
	"site.whatsapp_cta": { label: "WhatsApp y contacto", tier: "addon" },
	"site.sponsors": { label: "Patrocinadores", tier: "addon" },
	// …
	"core.registration": { label: "Registro CURP", tier: "core" },
	"core.match_sheet": { label: "Cédulas de partido", tier: "core" },
} as const satisfies Record<string, FeatureDef>;

export type FeatureKey = keyof typeof FEATURES;
```

- **Nomenclatura:** `dominio.capacidad`, minúsculas con `_`. Estable para siempre
  (renombrar una key es una migración de datos).
- **`tier: "core"` nunca se puede quitar.** Regla de `BUSINESS-MODEL.md` §2:
  _nunca cobrar por lo que alimenta el dato_ (registro CURP, cédulas, tabla). El
  resolvedor las devuelve siempre en `true`, y la UI del owner no las muestra
  como apagables. Se declaran igual para que el catálogo esté completo.
- `dependsOn` opcional (ej. `site.venue_rentals` depende de `site.whatsapp_cta`):
  el resolvedor apaga la dependiente si falta la base.
- Pruebas: toda key usada en `requireFeature(...)` existe en el catálogo
  (lo garantiza el tipo `FeatureKey`).

---

## 3. Modelo de datos

### 3.1 Ahora (Fase A — grants manuales del owner)

```
organization_entitlements
  id               uuid PK
  organization_id  uuid FK → organizations (cascade)
  feature_key      text NOT NULL          -- validado contra FEATURES en la capa de feature
  effect           text NOT NULL          -- 'grant' | 'revoke'
  source           text NOT NULL          -- 'manual' | 'pilot' | 'trial' (después 'plan')
  starts_at        timestamptz NOT NULL default now()
  ends_at          timestamptz NULL       -- NULL = sin vencimiento
  note             text NULL              -- "Piloto Novofut, acordado en reunión 10 dic"
  granted_by       uuid FK → users
  created_at, updated_at
  UNIQUE (organization_id, feature_key)
  CHECK effect IN ('grant','revoke'); CHECK ends_at IS NULL OR ends_at > starts_at

entitlement_events                         -- auditoría, solo inserts (se crea en E3, con las mutaciones)
  id, organization_id, feature_key, action ('granted'|'revoked'|'expired_set'|…),
  before jsonb, after jsonb, actor_user_id, created_at
```

`effect = 'revoke'` existe para cuando haya paquetes: permite quitarle a una org
algo que su paquete sí incluye (excepción comercial) sin tocar el paquete.

### 3.2 Org settings (Fase A, feature siguiente)

```
organization_feature_settings
  organization_id, feature_key, is_enabled boolean default true, updated_by, updated_at
  PK (organization_id, feature_key)
```

Solo tiene efecto si la org tiene el entitlement. Si se lo quitas y luego se lo
devuelves, recupera su configuración.

### 3.3 Después (Fase B — paquetes administrados por el owner)

```
plans          (id, key, name, is_active)                 -- "Pack Comercial"
plan_features  (plan_id, feature_key, limit_value NULL)   -- qué incluye
organization_plans (organization_id, plan_id, starts_at, ends_at, source: 'manual'|'billing')
```

Viven en DB (no en código) para que tú armes y cambies paquetes desde el admin
sin deploy. Los grants/revokes de §3.1 siguen siendo **overrides** por encima
del paquete.

### 3.4 Más adelante (Fase C — límites)

`limit_value` en `plan_features` (ej. `site.services` máx. 6, o el tier gratis
"hasta 10 equipos" de `BUSINESS-MODEL.md` §3.2). El resolvedor devuelve
`{ enabled, limit }` y la validación de límite cuenta en el servidor al crear.

---

## 4. Resolución: una sola función

```
src/shared/entitlements/
  features.ts            catálogo (puro, client-safe)
  compute.ts             computeEntitlements(activeRows) → EntitlementSet  (PURO, 100% testeado)
src/entities/entitlement/
  queries.ts             loadActiveEntitlementRows(orgId, now) — 1 query indexada, filtra vigencia en WHERE
src/features/entitlements/
  resolve.ts             getOrgEntitlements(orgId) = cache(async …)        (server-only)
  guards.ts              requireFeature / assertFeature
  grant.ts, revoke.ts    mutaciones del owner (transacción + evento de auditoría)
```

**Reparto del trabajo** (respeta §17 de AGENTS.md: los filtros de fecha van en la
query, nunca en memoria):

- **Query** (`loadActiveEntitlementRows(orgId, now)`): trae solo las filas
  vigentes, con `WHERE starts_at <= now AND (ends_at IS NULL OR ends_at > now)`.
  En Fase B, lo mismo con el paquete vigente.
- **Función pura** (`computeEntitlements(activeRows)`), en este orden:
  1. Features `core` → siempre `true`.
  2. (Fase B) features del paquete vigente.
  3. Grants → agregan.
  4. Revokes → quitan (excepto `core`).
  5. `dependsOn` no satisfecho → quita.
  6. Keys que ya no existen en el catálogo → se ignoran (fila inerte, como `skin_activations`).

`now` lo pone la query en cada request. Por eso **los vencimientos se resuelven
sin cron**: el día que vence un trial, la siguiente request ya no trae esa fila.

```ts
export type EntitlementSet = {
	has(feature: FeatureKey): boolean;
	limit(feature: FeatureKey): number | null; // Fase C
	list(): FeatureKey[]; // para la UI del owner
};
```

**Caché permitida: solo por request.** `getOrgEntitlements` se envuelve en
`cache()` de React. Si el layout, la page y tres componentes preguntan en la
misma request, la DB se consulta una vez, y en la siguiente request se vuelve a
leer. **No** se usa `"use cache"`, `unstable_cache` ni caché entre requests en
esta fase (ver §7 si algún día hace falta).

---

## 5. Dónde se aplica (enforcement)

### 5.1 API routes y mutaciones — la barrera real

```ts
// route.ts (controlador delgado, §3.2)
const user = await getSessionUserFromRequest(request);
if (!user) return apiError("No autenticado", 401);
if (!canManageOrganization(user, orgId)) return apiError("Sin permisos", 403);
const gate = await requireFeature(orgId, "site.services");
if (!gate.ok) return apiError(gate.message, 403, { code: "FEATURE_NOT_ENTITLED" });
```

**Toda** escritura de una feature con entitlement pasa por `requireFeature`. Esto
es lo único que realmente protege: lo demás es experiencia de usuario.

### 5.2 Server Components (admin y sitio público)

- **Admin de la org:** el `OrgTabBar` recibe la lista de features habilitadas
  calculada en el servidor y no pinta las pestañas sin entitlement. Si alguien
  entra por URL directa a una pestaña sin acceso → `notFound()` (o, más adelante,
  una pantalla "Disponible en el Pack Comercial").
- **Sitio público:** `getOrgHomeView` consulta `has(feature) && setting.isEnabled`
  y el mapper devuelve `null` para la sección. El componente ya sabe ocultarse.

### 5.3 Cliente (Client Components / React Query)

- **No guarda permisos.** Nada de `localStorage`, `sessionStorage`, Context
  persistente ni campos en la cookie.
- Si un Client Component necesita saber algo, lo recibe **como prop desde el
  Server Component padre** (ya calculado), no hace su propio fetch de permisos.
- Si alguna vez se necesita consultarlo vía React Query: key
  `queryKeys.entitlements.org(orgId)`, `staleTime: 0`, invalidación con el mapa
  de `REACT-QUERY-CACHE-STANDARD.md`. Aun así, solo sirve para mostrar u ocultar
  UI, nunca para autorizar.
- **Si el API responde `FEATURE_NOT_ENTITLED`**, el cliente hace
  `router.refresh()`: el servidor re-renderiza y la pestaña desaparece. Esto
  cubre el caso de una pestaña abierta mientras el owner quitaba el acceso.

---

## 6. ¿Por qué aquí no pasa el problema de §0?

| Problema clásico                      | Por qué no ocurre                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| Permisos viejos en `localStorage`/JWT | No se guardan en el cliente; la cookie solo lleva `userId`                      |
| Cambio del admin no se refleja        | Cada request recalcula desde la DB; el siguiente clic/navegación ya ve lo nuevo |
| El front "decide" y se puede saltar   | El front no decide: el servidor no renderiza la UI y el API responde 403        |
| Trial vencido sigue activo            | `now` se evalúa en cada request; no depende de un job                           |
| Pestaña abierta con permisos viejos   | El primer intento de acción recibe 403 → `router.refresh()`                     |
| Lógica regada en `if (plan === …)`    | Solo existe `has(featureKey)`; los paquetes son datos                           |

Costo: **una query indexada por request** que la necesite (`organization_entitlements`
por `organization_id`, típicamente < 20 filas). Es despreciable para el tamaño
actual y deduplicada con `cache()`.

---

## 7. Cuándo (y cómo) agregar caché entre requests — no ahora

Solo si las métricas lo piden (miles de visitas por minuto a sitios públicos).
Entonces:

- Envolver la lectura con la caché de Next con un tag `entitlements:{orgId}`.
- **Toda mutación** de entitlements/settings/paquetes invalida ese tag en la
  misma operación (`updateTag`/`revalidateTag` de Next 16; revisar
  `node_modules/next/dist/docs/` antes, regla de AGENTS.md).
- Invalidar el tag es parte del contrato de `grant.ts`/`revoke.ts`, con prueba.
  Nunca una invalidación "que alguien recuerde hacer".

---

## 8. Permisos de usuario (RBAC) — cómo crece sin romper

Hoy: `owner` (todo) / `organizer` (su org), con `canManageOrganization` y
`canManageLeague`. Se queda así en Fase A.

Cuando una org tenga varios usuarios (capturista, narrador, tesorero):

- Tabla `organization_members (user_id, organization_id, role)` y catálogo de
  **acciones en código** (`site.services:manage`, `match_sheet:capture`, …) con
  un mapa rol → acciones.
- Una sola función `can(user, action, { organizationId })` que reemplaza a
  `canManage*`. Misma regla: se resuelve en el servidor en cada request.
- Si algún día los permisos dependen de relaciones complejas (liga ↔ equipo ↔
  delegado), el siguiente paso de la industria es ReBAC (modelo Zanzibar:
  OpenFGA, Auth0 FGA). No se necesita ahora.

---

## 9. Comportamiento comercial (reglas de producto)

- **Quitar acceso nunca borra datos.** Si una org pierde `site.services`, sus
  servicios quedan guardados y ocultos. Si lo recupera, regresan igual.
- **Core siempre gratis** (BUSINESS-MODEL §2): registro CURP, cédulas, tabla,
  goleo, perfiles.
- El piloto se modela como grants con `source = 'pilot'` y `ends_at`, con nota.
- Toda alta, baja o cambio queda en `entitlement_events` (quién, cuándo, antes/después).

---

## 10. Fases

| Fase  | Qué                                                                              | Features (specs en `docs/org-site-servicios/` o `docs/entitlements/`)                                                                                                                                                           |
| ----- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A** | Catálogo + grants manuales + resolvedor + guards + UI del owner por org          | E1 catálogo y cálculo puro ✅ · E2 tabla, resolvedor y guards ✅ · E3 auditoría, grant/revoke y pantalla del owner ✅ · E4 aplicar en admin, sitio y cliente ✅ — **Fase A completa** — specs en `docs/entitlements/E1…E4-*.md` |
| A'    | Settings de la org (prender/apagar lo que tiene)                                 | Va con el módulo comercial                                                                                                                                                                                                      |
| **B** | Paquetes en DB administrados por el owner                                        | Cuando haya ≥ 2 paquetes reales que vender                                                                                                                                                                                      |
| **C** | Límites numéricos                                                                | Cuando un paquete los necesite (ej. tier gratis por equipos)                                                                                                                                                                    |
| **D** | Cobro automático (Stripe / Mercado Pago) asigna `organization_plans` vía webhook | Cuando exista cobro en línea                                                                                                                                                                                                    |
| **E** | Miembros por org + `can(user, action)`                                           | Cuando una org pida varios usuarios                                                                                                                                                                                             |

---

## 11. Decisiones tomadas (12 dic 2026)

1. **Todo lo que ya existe queda `core`.** Sorteo, temas, skins, cédulas, registro,
   liguilla, etc. Nadie pierde nada al desplegar. Convertir algo existente en
   `addon` será una decisión explícita futura, con su propia feature.
2. **Sin entitlement, la pestaña del admin se oculta** en Fase A. En Fase B (cuando
   existan paquetes que ofrecer) se mostrará **bloqueada con "Disponible en…"**.
   La entrada por URL directa responde `notFound()` en Fase A.
3. **Los addons nuevos arrancan apagados para todas las orgs**, incluidas las
   existentes. El owner los prende con un grant manual (el piloto: `source = 'pilot'`).

## 12. Librerías evaluadas (dic 2026) — construir vs. adoptar

Decisión: **los entitlements se construyen en casa** (son ~150 líneas, una tabla y
reglas de negocio propias). Se reevalúa por fase.

| Opción                                                     | Qué resuelve                                              | Por qué no ahora                                                                                                                                  | Cuándo reconsiderar                                                                                                      |
| ---------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Autumn** (open source, sobre Stripe)                     | Planes, entitlements, límites y cobro en un solo servicio | Requiere Stripe y otro servicio corriendo; hoy no hay cobro en línea ni paquetes                                                                  | **Fase D**, si el cobro automático se hace con Stripe                                                                    |
| Stigg / Schematic                                          | Entitlements como SaaS                                    | De paga y externo para un caso que hoy son 3 addons                                                                                               | Si los paquetes se vuelven muy complejos                                                                                 |
| Unleash / Flagsmith / LaunchDarkly                         | Feature flags usados como entitlements por tenant         | Sus SDKs cachean la config en memoria (el problema de §0); son flags de lanzamiento, no reglas comerciales; el self-host completo es plan de paga | No: si se necesitan flags de rollout, es otro problema                                                                   |
| OpenFGA / Cerbos / Permit.io / Oso                         | Autorización fina por usuario (ReBAC/ABAC)                | Hoy hay 2 roles; agregan un servicio externo y un lenguaje de políticas                                                                           | **Fase E**, si aparecen permisos por relación (liga ↔ equipo ↔ delegado)                                                 |
| **CASL** (`@casl/ability`, librería en proceso, mantenida) | `can(user, action, subject)` para permisos de usuario     | No maneja entitlements de org, paquetes ni vigencias                                                                                              | **Fase E**: buena candidata para `can()`. Regla: las reglas se calculan en el servidor; nunca se persisten en el cliente |

## Referencias

- Stripe Billing — Entitlements: https://docs.stripe.com/billing/entitlements
- Stigg — The Engineer's Guide to Entitlements: https://www.stigg.io/blog-posts/the-engineers-guide-to-entitlements-what-they-are-and-why-your-current-setup-isnt-enough
- Auth0 — Fine-grained access control for multi-tenant apps: https://auth0.com/intro-to-iam/fine-grained-access-control-multi-tenant-apps
