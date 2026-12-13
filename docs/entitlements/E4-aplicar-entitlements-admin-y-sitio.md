# E4 — Aplicar entitlements en el admin y en el sitio público

> Parte de `docs/ENTITLEMENTS-Y-PERMISOS.md` (§10, Fase A). Requiere **E1, E2 y E3** integradas.
> Antes de programar, lee **AGENTS.md completo** (en especial §3.1 FSD, §3.3, §7.2b, §11, §17, §19
> y §20), el documento de arquitectura y esta spec. Si algo aquí contradice AGENTS.md, AGENTS.md
> manda: detente y repórtalo.

## 1. Objetivo

Dejar **la tubería completa** para que cualquier módulo `addon` se muestre u oculte según lo que el
owner concedió, en los tres lugares donde aplica:

1. **Admin de la org:** pestañas del hub (`OrgTabBar`) y acceso directo por URL.
2. **Sitio público de la org:** secciones del home y piezas del shell (ej. el WhatsApp flotante).
3. **Cliente:** cuando el API responde `FEATURE_NOT_ENTITLED`, la pantalla se refresca sola.

Además, dejar en AGENTS.md **la receta de 4 pasos** para proteger un addon nuevo, para que cada
feature del módulo comercial (F1+) la siga sin pensar.

> **Importante:** hoy todo lo existente es `core` (decisión §11.1), así que **después de E4 nada
> visible cambia**. E4 se valida con pruebas y con la verificación de §7. El primer consumidor
> visible es la primera feature del módulo comercial.

## 2. Alcance

**Incluye**

- `OrgTabBar` con `requiredFeature` opcional por pestaña y filtro por features habilitadas.
- `OrgHubShell` resuelve los entitlements de la org en el servidor y se los pasa a la barra.
- Guard de página `requireOrgFeatureOrNotFound(orgId, feature)` para las pestañas addon del hub.
- `OrgSiteFeatures` (ViewModel de flags del sitio) calculado en `app/` y pasado a `getOrgHomeView`
  y a `OrgPublicShell`.
- `ApiError.code` opcional en `apiFetch` + helper `isFeatureNotEntitled(result)`.
- Receta en AGENTS.md.

**No incluye**

- Ninguna pestaña, sección ni componente nuevo del módulo comercial (llegan en F1+).
- La pantalla "bloqueada con Disponible en…" (Fase B, decisión §11.2).
- Settings de la org para prender/apagar lo que tiene (Fase A'). Se deja el punto de enganche (4.3).

## 3. Contexto del código actual

| Qué                          | Dónde                                                         | Nota                                                                                                                          |
| ---------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Barra de pestañas del hub    | `src/shared/ui/OrgTabBar.tsx` (Client)                        | Arreglo `TABS` fijo con `label`, `href`, `icon`                                                                               |
| Shell del hub                | `src/app/(shell)/admin/organizacion/OrgHubShell.tsx` (Server) | Recibe `org` e `isOwner`; cada `page.tsx` lo invoca                                                                           |
| Resolución de la org del hub | `.../organizacion/resolve-org.ts`                             | No es layout: Next no pasa `searchParams` a layouts                                                                           |
| Layout del sitio público     | `src/app/[locale]/(public)/org/[slug]/layout.tsx`             | `getPublicOrganization(slug)` (con `cache()`), pasa `org` a `OrgPublicShell`                                                  |
| Home del sitio               | `.../org/[slug]/page.tsx` → `getOrgHomeView(org)`             | `features/org-site/lib/get-org-home-view.ts`                                                                                  |
| Cliente HTTP                 | `src/shared/api/client.ts`                                    | `ApiError = { ok: false; error: string }`: **hoy descarta campos extra** como `code`                                          |
| FSD                          | AGENTS.md §3.1                                                | `features/org-site` **no puede** importar `features/entitlements`. Por eso el cálculo se hace en `app/` y se pasa hacia abajo |

## 4. Arquitectura

### 4.1 Admin: pestañas y acceso por URL

```ts
// shared/ui/OrgTabBar.tsx
type Tab = { label: string; href: string; icon: …; requiredFeature?: FeatureKey };

type Props = {
	orgSlug?: string;
	/** Features habilitadas para la org, calculadas en el SERVIDOR. */
	enabledFeatures: readonly FeatureKey[];
};
```

- Extraer el filtro a una función pura `filterTabsByFeatures(tabs, enabledFeatures)` (en
  `shared/ui/lib/` o junto al componente), con prueba. Una pestaña sin `requiredFeature` siempre se ve.
- `OrgTabBar` **no** pide entitlements por su cuenta ni los guarda: solo recibe la lista (arquitectura §5.3).
- `OrgHubShell` pasa a ser `async`:

  ```ts
  const entitlements = await getOrgEntitlements(org.id);
  <OrgTabBar orgSlug={…} enabledFeatures={entitlements.list()} />
  ```

  `app/` puede importar de `features/` (§3.1). `cache()` evita la doble query si la página también consulta.

- Guard de página en `features/entitlements/guards.ts`:

  ```ts
  /** Para pages del hub de un addon: sin entitlement → 404 (decisión §11.2). */
  export async function requireOrgFeatureOrNotFound(
  	organizationId: string,
  	feature: FeatureKey,
  ): Promise<void>;
  ```

  Llama a `notFound()` de `next/navigation`. Mientras no existan pestañas addon, nadie lo usa; se prueba unitariamente.

### 4.2 Sitio público: `OrgSiteFeatures`

ViewModel de flags del sitio, en `features/org-site/types.ts`:

```ts
export type OrgSiteFeatures = {
	whatsappCta: boolean;
	services: boolean;
	venueRentals: boolean;
};
```

Mapper puro `features/org-site/lib/map-org-site-features.ts`:

```ts
export function mapOrgSiteFeatures(entitlements: Pick<EntitlementSet, "has">): OrgSiteFeatures {
	return {
		whatsappCta: entitlements.has("site.whatsapp_cta"),
		services: entitlements.has("site.services"),
		venueRentals: entitlements.has("site.venue_rentals"),
	};
}
```

- `features/org-site` solo importa el **tipo** `EntitlementSet` / `FeatureKey` de `@/shared/entitlements`
  (shared, permitido). **No** importa `features/entitlements`.
- `layout.tsx` y `page.tsx` del sitio (capa `app/`) hacen:

  ```ts
  const entitlements = await getOrgEntitlements(org.id);
  const features = mapOrgSiteFeatures(entitlements);
  ```

  `getOrgEntitlements` tiene `cache()`: layout y page en el mismo render cuestan una sola query.

- `getOrgHomeView(org, features)` recibe los flags y los expone como `view.features`. Los mappers de
  las secciones futuras los usan para devolver `null` y ocultarse.
- `OrgPublicShell` recibe `features` como prop (serializable) para piezas del shell (WhatsApp flotante,
  CTA del header) que llegan en F1+.
- Cuando un flag es `false`, **no se pide el dato** de ese módulo a la DB (ej. no consultar servicios
  si `services` es `false`). Lo aplica cada feature F; déjalo escrito en la receta.

### 4.3 Punto de enganche para settings de la org (Fase A')

`mapOrgSiteFeatures` es el **único lugar** donde se decide qué ve el público. En Fase A' su firma
crecerá a `mapOrgSiteFeatures(entitlements, settings)` → `has(key) && settings.isEnabled(key)`.
Agrega un comentario que lo diga; no implementes settings.

### 4.4 Cliente: `FEATURE_NOT_ENTITLED`

En `shared/api/client.ts`:

```ts
export type ApiError = { ok: false; error: string; code?: string };
```

- `apiFetch` y `apiUpload` copian `payload.code` si es string. El cambio no rompe a nadie porque el campo es opcional.
- Helper en `shared/api/` (o `shared/entitlements/`, lo que respete mejor FSD):

  ```ts
  export function isFeatureNotEntitled(result: ApiResult<unknown>): boolean;
  ```

- Patrón para los hooks de mutación de addons (documentado en la receta):

  ```ts
  if (!result.ok) {
  	notify.error(result.error);
  	if (isFeatureNotEntitled(result)) router.refresh(); // la pestaña/sección desaparece
  	return;
  }
  ```

- La constante `"FEATURE_NOT_ENTITLED"` debe venir de **un solo lugar** compartido por server y cliente.
  Si en E2 quedó en `features/entitlements/constants.ts`, muévela a `shared/entitlements` y reexpórtala
  (los clientes no pueden importar de `features/entitlements` sin arrastrar código server).

### 4.5 Receta para proteger un addon (va a AGENTS.md)

Agregar una subsección en AGENTS.md (cerca de §1.6 o como §1.8), con este contenido:

1. **Catálogo:** declarar la key en `shared/entitlements/features.ts` (`tier: "addon"`, `dependsOn` si aplica).
2. **API:** toda escritura del módulo hace `canManage…` y luego
   `requireFeature(orgId, key)` → `apiError(gate.message, 403, { code: gate.code })`.
3. **Admin:** la pestaña lleva `requiredFeature: key` en `OrgTabBar`; su `page.tsx` llama
   `requireOrgFeatureOrNotFound(org.id, key)`.
4. **Sitio:** agregar el flag a `OrgSiteFeatures` + `mapOrgSiteFeatures`; el mapper de la sección
   devuelve `null` si el flag es `false`, y no se consulta su dato.
5. **Cliente:** en errores, `isFeatureNotEntitled(result)` → `router.refresh()`.
6. **Prohibido:** guardar entitlements en el cliente, preguntar por el plan, o decidir solo en la UI.

## 5. Pasos (en orden, cada uno verificable)

1. `ApiError.code` + copia en `apiFetch`/`apiUpload` + `isFeatureNotEntitled` + pruebas. Mover la constante a `shared` si hace falta.
2. `filterTabsByFeatures` + prueba; `OrgTabBar` con `requiredFeature` y `enabledFeatures`.
3. `OrgHubShell` async con `getOrgEntitlements`. Revisar que **todas** las pages del hub sigan
   compilando (ninguna pasa props nuevas; el shell resuelve solo).
4. `requireOrgFeatureOrNotFound` + prueba (mockear `notFound`).
5. `OrgSiteFeatures` + `mapOrgSiteFeatures` + prueba; `getOrgHomeView(org, features)` y `view.features`.
6. `layout.tsx` y `page.tsx` del sitio: calcular `features` y pasarlas (`OrgPublicShell` recibe la prop
   aunque todavía no la use; tipa la prop y deja un comentario).
7. Receta en AGENTS.md (§4.5) + E4 ✅ en `ENTITLEMENTS-Y-PERMISOS.md` §10 + Fase A completa.
8. Verificación (§7).

## 6. Pruebas (Vitest)

- `apiFetch`: si el backend responde `{ ok: false, error, code: "FEATURE_NOT_ENTITLED" }`, el resultado
  trae `code`; sin `code`, `result.code` es `undefined`; un `code` no-string se ignora.
- `isFeatureNotEntitled`: `true` solo con ese código; `false` en éxito o con otro código.
- `filterTabsByFeatures`: pestañas sin `requiredFeature` siempre pasan; con `requiredFeature` solo si
  está en la lista; el orden se conserva.
- `requireOrgFeatureOrNotFound`: llama `notFound()` si falta la feature; no lo llama si está; con una
  `core` nunca lo llama.
- `mapOrgSiteFeatures`: con un `has` fake, cada flag refleja su key; sin grants todo `false`.
- `getOrgHomeView`: `view.features` es exactamente lo que recibió (mockear las queries como en sus
  pruebas actuales, si existen).

## 7. Verificación manual (sin módulos comerciales aún)

1. El hub del admin muestra las mismas 7 pestañas que antes, como owner y como organizer.
2. El home y las páginas de liga del sitio se ven idénticos a antes.
3. Con el owner, concede `site.whatsapp_cta` a una org de prueba (pantalla de E3). Pon un
   `console.error` **temporal** en el layout con `features` y recarga el sitio de esa org: debe
   salir `whatsappCta: true`. Quítalo, recarga: `false`. **Borra el `console.error`** antes del commit
   (§11 prohíbe `console.log`).
4. Revisa en los logs de la DB, o con un conteo temporal, que layout + page hacen **una** sola query
   de entitlements por request.

## 8. Criterios de aceptación

- [ ] Nada visible cambia en admin ni en el sitio (todo lo existente es `core`).
- [ ] Ningún componente cliente consulta ni guarda entitlements; los recibe como props.
- [ ] `features/org-site` no importa `features/entitlements` (FSD §3.1).
- [ ] `ApiError.code` opcional; los usos existentes de `apiFetch` siguen compilando.
- [ ] Receta de 6 puntos en AGENTS.md.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Commits sugeridos: `feat(entitlements): propaga code de error en apiFetch`,
      `feat(admin): pestañas del hub filtradas por entitlements`,
      `feat(org-site): flags de módulos del sitio por organización`,
      `docs(agents): receta para proteger un módulo addon`.

## 9. Después de E4

La **Fase A queda completa**. Lo siguiente es el módulo comercial (`docs/ORG-SITE-SERVICIOS.md` §5):

- **F0** slugs reservados (spec lista, independiente).
- **F1+** contacto/WhatsApp, servicios, canchas. Cada una sigue la receta de §4.5 y su primer
  entregable visible se puede probar concediéndole el módulo a la liga del piloto desde E3.
