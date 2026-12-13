# E1 — Catálogo de features y cálculo puro de entitlements

> Parte de `docs/ENTITLEMENTS-Y-PERMISOS.md` (§10, Fase A). Antes de programar, lee
> **AGENTS.md completo**, el documento de arquitectura y esta spec. Si algo aquí
> contradice AGENTS.md, AGENTS.md manda: detente y repórtalo.

> **Estado: ✅ Implementada** (dic 2026) en `src/shared/entitlements/`.

## 1. Objetivo

Crear la base de todo el sistema de módulos: el **catálogo de features en código**
y la **función pura** que, a partir de las filas de entitlements vigentes de una
organización, calcula qué features puede usar.

Es el primer baby step: **no toca la DB, ni APIs, ni UI.** Solo código puro con
pruebas. Lo usan E2 (resolvedor con DB), E3 (pantalla del owner) y E4 (aplicación
en el admin y en el sitio).

Conexión con el norte (§1.5): permite empaquetar y vender módulos de presencia
digital de la liga sin tocar nunca lo `core` que alimenta el dato (registro
CURP, cédulas), tal como exige `BUSINESS-MODEL.md` §2.

## 2. Alcance

**Incluye**

- `src/shared/entitlements/features.ts`: catálogo `FEATURES`, tipos y helpers.
- `src/shared/entitlements/compute.ts`: `computeEntitlements(activeRows)` → `EntitlementSet`.
- `src/shared/entitlements/index.ts`: exportaciones públicas.
- Pruebas unitarias completas.

**No incluye**

- Tablas, migraciones ni queries (E2).
- `requireFeature`, `getOrgEntitlements` ni `cache()` (E2).
- Pantalla del owner (E3). Ocultar pestañas o secciones (E4).
- Paquetes (Fase B) ni límites numéricos (Fase C). El tipo deja el espacio, pero
  no se implementan.

## 3. Contexto del código actual

| Qué                                        | Dónde                                                                      | Relevancia                                                                                                               |
| ------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Patrón "catálogo en código, DB guarda ids" | `src/shared/org-theme/presets.ts` (`isOrgPresetId`) y skins (`SKIN_IDS`)   | Mismo patrón: el catálogo vive en código y la DB solo guarda keys. Una key que desaparece del código deja la fila inerte |
| `as const satisfies`                       | `src/shared/lib/list-query/types.ts`, `src/shared/ui/typography-scales.ts` | Patrón ya usado para catálogos tipados                                                                                   |
| Regla "core gratis"                        | `docs/BUSINESS-MODEL.md` §2                                                | Las features `core` nunca se pueden quitar                                                                               |
| Decisiones                                 | `docs/ENTITLEMENTS-Y-PERMISOS.md` §11                                      | Todo lo existente es `core`; los addons nuevos arrancan apagados                                                         |

Por qué `shared/` y no `entities/`: el catálogo y el cálculo son **puros y
client-safe**. Los consumirán el servidor (E2), los mappers del sitio y,
eventualmente, la UI del owner (E3) para pintar la lista de módulos. No dependen
de la DB.

## 4. Arquitectura

### 4.1 `features.ts`

```ts
export type FeatureTier = "core" | "addon";

export type FeatureDef = {
	/** Nombre para el owner en la UI (E3). */
	label: string;
	/** Una línea que explica qué habilita. */
	description: string;
	tier: FeatureTier;
	/** Agrupa en la UI del owner. */
	category: "gestion" | "contenido" | "sitio";
	/** Keys de las que depende; si falta alguna, esta queda apagada. */
	dependsOn?: readonly FeatureKeyLiteral[];
};
```

Catálogo inicial (`FEATURES`, `as const satisfies Record<string, FeatureDef>`).

**Core** (decisión §11.1: todo lo que existe hoy). Son las capacidades actuales
de AGENTS.md §1.6:

| Key                 | Label                                         |
| ------------------- | --------------------------------------------- |
| `core.registration` | Registro de jugadores (CURP)                  |
| `core.match_sheet`  | Cédulas de partido                            |
| `core.standings`    | Tabla, goleo y perfiles                       |
| `core.playoffs`     | Liguilla                                      |
| `core.scheduling`   | Sorteo y calendario                           |
| `core.venues`       | Canchas y horarios                            |
| `core.discipline`   | Sanciones                                     |
| `core.org_site`     | Sitio público de la organización              |
| `core.theming`      | Identidad visual (tema)                       |
| `core.content`      | Historias, píldoras e imágenes para compartir |
| `core.narrator`     | Análisis del narrador                         |
| `core.credentials`  | Credenciales de jugador                       |

**Addons** (módulo comercial, `docs/ORG-SITE-SERVICIOS.md`):

| Key                  | Label                           | dependsOn           |
| -------------------- | ------------------------------- | ------------------- |
| `site.whatsapp_cta`  | WhatsApp y contacto en el sitio | —                   |
| `site.services`      | Catálogo de servicios           | `site.whatsapp_cta` |
| `site.venue_rentals` | Renta de canchas en el sitio    | `site.whatsapp_cta` |

Se agregan nuevas keys solo cuando su feature se construya (patrocinadores,
inscripciones…). **No** se declaran addons "por si acaso".

Helpers exportados:

```ts
export type FeatureKey = keyof typeof FEATURES;
export const FEATURE_KEYS: readonly FeatureKey[];
export const CORE_FEATURE_KEYS: readonly FeatureKey[];
export function isFeatureKey(value: string): value is FeatureKey;
export function isCoreFeature(key: FeatureKey): boolean;
```

Nota de tipos: `dependsOn` referencia keys del mismo catálogo. Si TypeScript no
permite autorreferencia limpia, usar `readonly string[]` en `FeatureDef` y una
**prueba** que valide que toda dependencia existe en el catálogo y no es circular.
Prefiere la prueba a un cast (`as`) sin documentar (§12).

### 4.2 `compute.ts`

```ts
/** Fila vigente ya filtrada por fecha en la query (E2). */
export type ActiveEntitlementRow = {
	featureKey: string; // string: la DB puede traer keys que ya no existen
	effect: "grant" | "revoke";
};

export type EntitlementSet = {
	has(feature: FeatureKey): boolean;
	list(): readonly FeatureKey[]; // orden del catálogo
};

export function computeEntitlements(rows: readonly ActiveEntitlementRow[]): EntitlementSet;
```

Algoritmo, en este orden (cada paso es una función ≤ 20 líneas, §3.5):

1. `enabled` = todas las `core`.
2. Por cada fila `grant` con key válida y `addon` → agregar.
3. Por cada fila `revoke` con key válida y `addon` → quitar. **Un `revoke` sobre
   `core` se ignora.** El revoke gana sobre el grant de la misma key.
4. Repetir hasta estabilizar: quitar toda feature cuyo `dependsOn` no esté completo.
   Se repite porque las dependencias se encadenan.
5. Keys desconocidas (`!isFeatureKey`) → ignoradas, sin lanzar error.

`EntitlementSet` es inmutable (§18.3): se construye una vez y no expone `add`/`delete`.
Internamente usa un `ReadonlySet`.

### 4.3 Lo que NO hace

- No conoce fechas, ni `now`, ni la DB (las filtra la query en E2, §17).
- No conoce usuarios ni roles: los entitlements son de la **organización** (§1).

## 5. Pasos (en orden, cada uno verificable)

1. Crear `src/shared/entitlements/features.ts` con tipos, catálogo y helpers.
2. Crear `src/shared/entitlements/features.test.ts` (ver §6) → verde.
3. Crear `src/shared/entitlements/compute.ts`.
4. Crear `src/shared/entitlements/compute.test.ts` (ver §6) → verde.
5. Crear `src/shared/entitlements/index.ts` exportando solo lo público:
   `FEATURES`, `FEATURE_KEYS`, `CORE_FEATURE_KEYS`, `isFeatureKey`,
   `isCoreFeature`, `computeEntitlements` y los tipos.
6. Verificar que nada en `src/shared/entitlements/` importe `@/db`,
   `next/headers` ni nada server-only.
7. Documentación:
   - `docs/ENTITLEMENTS-Y-PERMISOS.md` §10: E1 → ✅.
   - `AGENTS.md` §1.6: agregar una entrada "Entitlements" con una línea que apunte a
     `docs/ENTITLEMENTS-Y-PERMISOS.md`, y en §11 (Lo que nunca debes hacer):
     "Nunca preguntes por el plan de una org (`plan === …`); pregunta
     `entitlements.has(featureKey)`."

## 6. Pruebas

`features.test.ts`

- Toda key cumple `/^[a-z]+(\.[a-z_]+)+$/`.
- Toda key `core.*` tiene `tier: "core"` y toda `site.*` tiene `tier: "addon"`
  (el prefijo y el tier no se contradicen).
- Toda key de `dependsOn` existe en el catálogo.
- No hay dependencias circulares.
- Ninguna `core` depende de un `addon`.
- `isFeatureKey("site.services")` → `true`; `("site.nope")` → `false`; `("")` → `false`.
- `CORE_FEATURE_KEYS` contiene exactamente las de tier `core`.

`compute.test.ts`

- Sin filas → `has` es `true` para todas las `core` y `false` para todos los `addon`
  (decisión §11.3: arrancan apagados).
- `grant site.whatsapp_cta` → `has("site.whatsapp_cta")` es `true`.
- `grant site.services` **sin** `site.whatsapp_cta` → `false` (dependencia).
- `grant` de ambos → los dos `true`.
- `grant` + `revoke` de la misma key → `false` (gana el revoke).
- `revoke core.registration` → sigue `true` (core no se revoca).
- Revocar `site.whatsapp_cta` con `site.services` concedido → ambos `false` (cadena).
- Fila con key desconocida (`"site.legacy_thing"`) → se ignora, sin error.
- `list()` respeta el orden del catálogo y no trae duplicados.
- El resultado no se puede mutar (no expone métodos de escritura).

## 7. Criterios de aceptación

- [ ] `src/shared/entitlements/` existe con `features.ts`, `compute.ts`, `index.ts` y sus pruebas.
- [ ] Cero imports de DB o server-only en ese folder.
- [ ] Sin `any` ni `as` sin documentar.
- [ ] Funciones ≤ 20 líneas; máximo 3 niveles de indentación.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.
- [ ] Commit: `feat(entitlements): catálogo de features y cálculo puro de entitlements`.

## 8. Fuera de alcance / notas para la siguiente feature

**E2** construirá sobre esto:

- Tabla `organization_entitlements` + `entitlement_events` (migración, §15).
- `entities/entitlement/queries.ts → loadActiveEntitlementRows(orgId, now)` con la
  vigencia en el WHERE.
- `features/entitlements/resolve.ts → getOrgEntitlements(orgId)` envuelto en
  `cache()` de React (patrón de `features/org-theming/get-org-theme.ts`).
- `features/entitlements/guards.ts → requireFeature(orgId, key)` devolviendo
  `{ ok: true } | { ok: false; message; code: "FEATURE_NOT_ENTITLED" }`, para usar con
  `apiError(message, 403, { code })` (la firma de `apiError` ya acepta `detail`).
