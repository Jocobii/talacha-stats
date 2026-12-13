# F5 — Canchas: precio por hora, amenidades y "se renta" (admin)

> Parte de `docs/ORG-SITE-SERVICIOS.md` (§1.1, §5 Bloque 1). Antes de programar, lee
> **AGENTS.md completo** y esta spec. Si algo aquí contradice AGENTS.md, AGENTS.md manda:
> detente y repórtalo. Addon `site.venue_rentals` (depende de `site.whatsapp_cta`).
> Solo la parte de administración; mostrarlo en el sitio público es F6.

## 1. Objetivo

Que el organizador marque qué canchas **se rentan**, cuánto cuestan por hora y qué
amenidades tienen, desde el inventario de canchas que ya existe en el hub de la
organización. Es el dato que F6 convierte en "Desde $X/h" + "Rentar por WhatsApp".
Alimenta el norte (§1.5): el organizador publica negocio propio en su sitio y esa
presencia lo ancla a la plataforma. La renta vive **en la cancha**, no en el catálogo de
servicios (decisión del Bloque 1).

## 2. Alcance

- **Incluye:** 3 columnas nuevas en `venues`; catálogo cerrado de amenidades; sección
  "Renta pública" en el modal de crear/editar cancha; candado del módulo en la API y en la
  UI; resumen de renta en la tarjeta del admin.
- **No incluye:** nada del sitio público (F6); fotos, superficie ("Pasto sintético") ni
  tipo de fútbol; horarios libres reales; leads o `venue_rentals` desde el sitio; cobro en línea.

## 3. Contexto del código actual

- `venues` (`db/schema.ts`): `name`, `name_canonical`, `organization_id`, `city`, `address`,
  `color`, `capacity`, `notes`. **`capacity` son canchas paralelas (1–6), no jugadores**: una
  fila de `venues` es una **sede** con N canchas. En esta spec "cancha" en la UI = sede, igual
  que hoy.
- `venue_rentals.price` es el precio de una renta interna concreta. **No es la tarifa**; no se
  toca ni se reutiliza.
- Admin: `app/(shell)/admin/organizacion/canchas/page.tsx` → `CanchasClient` →
  `NewVenueModal` (+ `VenueFormFields`, `VenueCard`) en `app/(shell)/admin/canchas/`.
  `/admin/canchas` solo redirige al hub.
- API: `app/api/venues` (POST, GET) y `app/api/venues/[id]` (GET, PATCH, DELETE), con
  `CreateVenueSchema` / `UpdateVenueSchema` en `@/types`. Escritura en
  `features/venue-management` (`createVenue`, `updateVenue`).
- Entitlements: `site.venue_rentals` **ya está declarada** en `shared/entitlements/features.ts`
  y el flag `venueRentals` ya existe en `OrgSiteFeatures` / `mapOrgSiteFeatures`. No se vuelven a crear.
- Receta del módulo addon: AGENTS.md §1.6 ("Receta para proteger un módulo addon"). Referencia
  de implementación equivalente: F3 (`features/site-services`, `app/api/organizations/[id]/services/access.ts`).

## 4. Reglas

| Tema              | Decisión                                                                                                                                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quién             | `puede = entitlement(org, "site.venue_rentals") ∧ permiso` (organizer de ESA org u owner, igual que hoy en `/api/venues`). El servidor decide en cada request; nada se guarda en el cliente.                                                               |
| Sin el módulo     | La sección "Renta pública" no se muestra en el modal. Un PATCH/POST con campos de renta responde 403 `FEATURE_NOT_ENTITLED`. Crear/editar canchas **sin** campos de renta sigue funcionando (es `core.venues`).                                            |
| Se renta          | `is_rentable` default `false`. Las canchas existentes no aparecen como rentables hasta que el organizador lo active.                                                                                                                                       |
| Precio            | `price_per_hour` en MXN, entero de 1 a 99,999 (se guarda `numeric(10,2)` como `venue_rentals.price`). Opcional aunque `is_rentable` sea `true` (F6 mostrará "Preguntar precio"). Se captura el **precio más bajo**: el sitio lo muestra como "Desde $X/h". |
| Amenidades        | Catálogo cerrado en código `shared/venue-amenities/amenities.ts`: `lighting`, `parking`, `restrooms`, `lockers`, `bleachers`, `cafeteria`, `covered`. La DB guarda solo los ids. Máximo 8 por cancha. Id desconocido se ignora al leer.                    |
| Revocar el módulo | Los datos se conservan (solo se oculta); al volver a habilitarlo reaparecen.                                                                                                                                                                               |
| Aislamiento       | Igual que hoy: el `venueId` se resuelve y su `organization_id` se compara con la sesión.                                                                                                                                                                   |
| Texto             | El admin de canchas es solo español (textos fijos, como el resto de `/admin`): el catálogo lleva `VENUE_AMENITY_LABELS` para el admin. El sitio público (F6) usa i18n es/en (`org.venueAmenities.<id>`).                                                   |

## 5. Arquitectura

**Datos** (migración nueva, append-only, §15 de AGENTS.md — no tocar migraciones previas):

```
venues
  + price_per_hour  numeric(10,2) NULL      CHECK (price_per_hour IS NULL OR price_per_hour > 0)
  + amenities       text[] NOT NULL DEFAULT '{}'   CHECK (cardinality(amenities) <= 8)
  + is_rentable     boolean NOT NULL DEFAULT false
```

Todo con default o NULL: no requiere backfill y no rompe filas existentes.

**Capas (FSD):**

- `db/schema.ts` → 3 columnas en `venues`. Los tipos `Venue` / `NewVenue` se infieren solos (§4.1).
- `shared/venue-amenities/amenities.ts` → `VENUE_AMENITY_IDS`, `VenueAmenityId`, `MAX_VENUE_AMENITIES`,
  etiquetas del admin, `isVenueAmenityId` y `toVenueAmenityIds` (descarta desconocidos y repetidos).
  Puro y client-safe, sin JSX: los íconos los pone la UI de F6. Lo reutiliza F6.
- `@/types` → `CreateVenueSchema` y `UpdateVenueSchema` ganan `isRentable?`, `pricePerHour?`
  (`number | null`) y `amenities?` (`z.array(z.enum(VENUE_AMENITY_IDS)).max(8)`, sin duplicados).
- `features/venue-management/lib/build-rental-patch.ts` → `buildRentalPatch` (precio a string con 2
  decimales, `null` limpia el precio) y `hasRentalFields`. Sirve a `createVenue` y `updateVenue`
  (hoy `updateVenue` ya pasa de 20 líneas: no le sumes ramas, extrae).
- `entities/venue/model.ts` no cambia: `Venue` y `VenueWithStats` se infieren del schema (§4.1).
- `app/api/venues/rental-gate.ts` → `rejectRentalWrite(orgId, input)`: si el body trae cualquier
  campo de renta, `requireFeature(orgId, "site.venue_rentals")` → `apiError(gate.message, 403, { code: gate.code })`.
  Lo llaman `POST /api/venues` y `PATCH /api/venues/[id]` justo después de comprobar el permiso.
  Vive en `app/` porque una feature no importa a otra.
- `app/(shell)/admin/organizacion/canchas/page.tsx` → calcula
  `canEditRental = (await getOrgEntitlements(org.id)).has("site.venue_rentals")` y lo baja como
  prop booleana a `CanchasClient` → `NewVenueModal` y `VenueCard`.
- UI (en `app/(shell)/admin/canchas/`): `VenueRentalFields.tsx` (interruptor "Se renta", precio con
  `$` y `/ hora`, chips de amenidades; precio y amenidades solo si "Se renta" está activo),
  `venue-form-body.ts` (arma el body y valida el precio; puro) y `VenueRentalChip.tsx` ("Se renta ·
  $600/h" en la tarjeta del admin). `NewVenueModal` ya tenía 185 líneas: solo monta lo nuevo y delega
  el body. `VenueFormFields.FormState` gana los 3 campos. Los campos de renta solo viajan si
  `canEditRental` es `true`; la API vuelve a decidirlo.

**Norte (§1.5):** dato estructurado de negocio (tarifa, amenidades) que F6 y la futura bandeja de
solicitudes convierten en contenido y presencia para la liga.

## 6. Pasos (en orden, cada uno verificable)

> Estado: pasos 1–8 implementados en código; falta que corras los comandos de abajo y la verificación manual.

1. Crear `shared/venue-amenities/amenities.ts` + test (ids únicos, `isVenueAmenityId`).
2. Agregar las 3 columnas y sus CHECK a `venues` en `db/schema.ts`.
3. Generar la migración nueva (ver comandos abajo) y **revisar el SQL**: solo `ALTER TABLE venues ADD COLUMN …` y los CHECK; nada de `DROP`.
4. Ampliar `CreateVenueSchema` / `UpdateVenueSchema` y `entities/venue/model.ts`.
5. `build-rental-patch.ts` + test; usarlo en `createVenue` y `updateVenue`.
6. Compuerta en las dos rutas de `app/api/venues` + tests de ruta.
7. (Sin i18n en F5: el admin es solo español. Las etiquetas es/en del sitio público entran en F6.)
8. `VenueRentalFields.tsx`, prop `canEditRental`, chip en la tarjeta del admin.
9. Verificación manual (sección 8) y checklist §12 de AGENTS.md.

**Comandos (los corres tú, en este orden):**

```bash
pnpm db:generate        # genera la migración nueva; revisa el .sql antes de seguir
pnpm db:migrate:run     # aplica con conexión directa (no pooler), §15
pnpm lint && pnpm typecheck && pnpm test
```

## 7. Pruebas (Vitest)

- `build-rental-patch`: precio `3500` → `"3500.00"`; `null` limpia el precio; sin campos → patch vacío; amenidades duplicadas se colapsan.
- Schema: precio `0`, negativo o `> 99999` rechazado; amenidad desconocida rechazada; 9 amenidades rechazadas.
- `POST /api/venues`: sin campos de renta no pide el módulo; con campos y sin módulo → 403 `FEATURE_NOT_ENTITLED`; con módulo → 201 con los campos guardados.
- `PATCH /api/venues/[id]`: igual; además, un organizer de otra org → 403 (se conserva el comportamiento actual).
- `updateVenue` no modifica la renta si el patch no la incluye.
- `shared/venue-amenities`: cada id tiene etiqueta del admin; `toVenueAmenityIds` descarta desconocidos y repetidos.
- `parsePricePerHour` y `buildVenueBody`: sin módulo no viajan campos de renta; precio vacío viaja como `null`.

## 8. Criterios de aceptación

- [ ] Sin `site.venue_rentals`: el modal no muestra "Renta pública"; la API rechaza campos de renta con 403.
- [ ] Con el módulo: se puede activar "Se renta", poner precio y amenidades, guardar y verlos al reabrir.
- [ ] Una cancha existente sigue funcionando sin cambios y nace con `is_rentable = false`.
- [ ] Revocar el módulo no borra datos; al volver a habilitarlo reaparecen.
- [ ] La migración es solo aditiva y no modifica archivos de migración previos.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.

Verificación manual: (1) sin el módulo, editar una cancha no muestra la sección; (2) como owner,
otorgar `site.venue_rentals` (y `site.whatsapp_cta` si faltara) desde "Módulos"; (3) activar renta
con precio y 3 amenidades, guardar, reabrir; (4) activar sin precio, guardar; (5) intentar 9
amenidades por API → 400; (6) revocar el módulo con el modal abierto y guardar: toast de error y
la sección desaparece tras el refresh (`isFeatureNotEntitled` → `router.refresh()`).

## 9. Fuera de alcance / notas para la siguiente feature

- **F6** lee estos campos para el sitio público. `getOrgPublicVenues` hoy no los selecciona.
- Superficie y tipo de fútbol ("Fut 7 · Pasto sintético"): requieren decidir si son atributo de la sede o de cada cancha paralela.
- Fotos: dependen de decidir el almacenamiento de imágenes (Bloque 2).
- Tarifas por horario o paquetes (cumpleaños, torneo de empresa): fuera del v1.
