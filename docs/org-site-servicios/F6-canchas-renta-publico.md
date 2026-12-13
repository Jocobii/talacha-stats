# F6 — Canchas en renta en el sitio público

> Parte de `docs/ORG-SITE-SERVICIOS.md` (§1.1, §5 Bloque 1). Antes de programar, lee
> **AGENTS.md completo** y esta spec. Si algo aquí contradice AGENTS.md, AGENTS.md manda:
> detente y repórtalo. Lado público del addon `site.venue_rentals` (el admin es F5). El botón
> de WhatsApp depende además de `site.whatsapp_cta` (F2).

## 1. Objetivo

Que el visitante (casi siempre un capitán que llega por un link de WhatsApp) vea **qué canchas
se rentan, cuánto cuestan y qué incluyen**, y pueda escribir con un toque con el mensaje ya
armado. Convierte el inventario de canchas en negocio para la organización sin formularios y
sin quitarle protagonismo a partidos y resultados (norte, §1.5).

## 2. Alcance

- **Incluye:** en la tarjeta pública de cancha (home), "Desde $X/h", amenidades y botón
  "Rentar por WhatsApp" cuando la cancha se renta; página `/canchas` con las canchas en renta;
  enlace "Canchas" en el nav; mensaje de WhatsApp con el nombre de la cancha.
- **No incluye:** horarios libres reales y calendario de disponibilidad; solicitudes guardadas
  (leads) ni `venue_rentals` creados desde el sitio; fotos, superficie, mapa "Cómo llegar";
  cobro en línea; el rediseño de `/servicios` con bloques de renta e inscripciones.

## 3. Contexto del código actual

- `entities/organization/queries.ts` → `getOrgPublicVenues(orgId)` devuelve **todas** las canchas
  de la org (con o sin ligas) y el horario de sus ligas activas. **No selecciona** precio ni
  amenidades. Nunca expone `venue_rentals` ni `venues.notes`; eso se mantiene.
- `features/org-site`: `mapVenueCard` → `VenueCardView` (`types.ts`), `VenueCard.tsx` y
  `OrgVenuesSection.tsx` ("Se juega aquí"; hoy su comentario deja explícito "sin botón Rentar ni precios": esa decisión se revierte aquí).
  `OrgSiteFeatures.venueRentals` y `mapOrgSiteFeatures` **ya existen**.
- `shared/lib/whatsapp.ts` → `buildWhatsappUrl(número, texto?)`. `loadOrgWhatsappCta` (en
  `app/.../org/[slug]/`) resuelve el CTA solo si el módulo está habilitado Y hay número.
- Patrón de referencia: F4 (`getOrgServicesView`, `ServicesPage`, `org-nav.ts`,
  `layout.tsx` con `hasServices`).
- `capacity` = **canchas paralelas** de la sede, no jugadores. Se muestra "N canchas".

## 4. Reglas

| Tema                       | Decisión                                                                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sin `site.venue_rentals`   | No se leen precio ni amenidades, la tarjeta queda como hoy, el nav no tiene "Canchas" y `/canchas` responde 404.                                                    |
| Cancha no rentable         | Tarjeta como hoy: sin precio ni botón.                                                                                                                              |
| Cancha rentable con precio | "Desde $600/h" (`es-MX`, MXN, sin decimales), amenidades y botón "Rentar por WhatsApp". "Desde" porque el precio puede variar por horario.                          |
| Rentable sin precio        | Sin línea de precio; el botón dice "Preguntar precio". Nunca "$0" ni texto inventado.                                                                               |
| Botón de WhatsApp          | Solo con `site.whatsapp_cta` habilitado **y** número capturado. Sin eso la tarjeta es informativa (precio y amenidades, sin botón) y el número ni viaja al cliente. |
| Mensaje                    | Plantilla i18n `org.venues.rentMessage` con `{org}` y `{venue}`. Nunca lleva datos del visitante ni fechas inventadas.                                              |
| Amenidades                 | Máximo 4 chips + "+N"; ids desconocidos se descartan.                                                                                                               |
| `/canchas`                 | Lista solo canchas con `is_rentable = true`. Sin ninguna → 404 (nunca una página vacía).                                                                            |
| Nav                        | `hasRentals` = módulo habilitado ∧ ≥1 cancha rentable; lo calcula el layout (servidor) y baja como prop booleana.                                                   |
| Sin urgencia falsa         | Nada de "quedan pocos horarios" ni contadores. Los únicos números son los reales: precio y cantidad de canchas.                                                     |
| Ruta                       | `canchas` debe estar en los slugs reservados de liga (F0). Verifica y, si falta, agrégala con su test guardián en el mismo PR.                                      |

## 5. Arquitectura

- `entities/organization/queries.ts` → `getOrgPublicVenues(orgId, { includeRental })`: con
  `includeRental: false` no selecciona las columnas de renta (los campos salen `null` / `[]` /
  `false`). Amplía `OrgPublicVenueDto` con `isRentable`, `pricePerHour` (`number | null`) y
  `amenities` (`string[]`). Se queda en la misma query; no se agrega una segunda.
- `features/org-site`:
  - `types.ts`: `VenueCardView` gana `rental: VenueRentalView | null`, con
    `{ priceLabel: string | null; amenities: VenueAmenityId[]; whatsappHref: string | null }`.
  - `lib/map-venue-card.ts`: recibe `features` y el CTA de WhatsApp; `rental` es `null` si el flag
    es `false` o la cancha no se renta. Formato de precio en una función pura aparte
    (`format-hourly-price.ts`).
  - `ui/venues/RentalBlock.tsx` (nuevo): precio, chips de amenidades y botón. `VenueCard.tsx` solo
    monta este bloque (así se mantiene bajo el límite de 150 líneas).
  - `ui/venues/RentalVenuesPage.tsx` (nuevo) y `get-org-rentals-view.ts` (server-only), mismo
    patrón que `ServicesPage` / `getOrgServicesView`.
- `shared/venue-amenities`: se reutiliza el catálogo de F5 (ids, íconos, etiquetas).
- `app/[locale]/(public)/org/[slug]/`: `canchas/page.tsx` (nueva), `layout.tsx` (calcula
  `hasRentals`), `org-nav.ts` (+ ítem `canchas` y `resolveActiveNavId`), `OrgPublicShell.tsx`
  (nueva prop), `page.tsx` (home pasa `features` y el CTA al mapper).
- i18n es/en: `org.nav.canchas`, `org.site.venues.rent`, `org.site.venues.askPrice`,
  `org.site.venues.priceFrom`, `org.venues.rentMessage`, `org.rentalsPage.*`.
- Reutilización: el `RentalBlock` y el mapper quedan listos para el bloque protagonista
  "Renta de canchas" del rediseño de `/servicios`, que va en una feature posterior.

## 6. Pasos (en orden, cada uno verificable)

1. Confirmar que F5 está aplicada (columnas en `venues` y `site.venue_rentals` otorgable).
2. Ampliar `getOrgPublicVenues` y `OrgPublicVenueDto`; test del flag `includeRental`.
3. `format-hourly-price.ts` + test.
4. Ampliar `VenueCardView` y `mapVenueCard`; actualizar sus tests existentes.
5. `RentalBlock.tsx` y montarlo en `VenueCard.tsx`; textos i18n.
6. `getOrgRentalsView` + `canchas/page.tsx` (404 sin módulo o sin canchas rentables) + metadata/SEO igual que `/servicios`.
7. `layout.tsx`, `org-nav.ts`, `OrgPublicShell.tsx`: ítem "Canchas" condicionado a `hasRentals`.
8. Slug `canchas` reservado (F0) + test guardián `league-slug.routes.test.ts`.
9. Verificación manual (sección 8) y checklist §12.

**Comandos (los corres tú):**

```bash
pnpm lint && pnpm typecheck && pnpm test
pnpm dev   # probar en el subdominio de una org con el módulo otorgado
```

## 7. Pruebas (Vitest)

- `formatHourlyPrice`: `600` → "$600"; `null` → `null`; `1250` → "$1,250".
- `mapVenueCard`: flag `false` → `rental: null` aunque la cancha sea rentable; cancha no rentable → `null`; rentable con precio y WhatsApp → `whatsappHref` con el nombre de la cancha; sin número → `whatsappHref: null`; sin precio → `priceLabel: null`; 6 amenidades → se conservan y la UI recorta a 4; amenidad desconocida descartada.
- `getOrgPublicVenues` con `includeRental: false` no devuelve columnas de renta.
- `buildOrgNav` con `hasRentals` agrega "Canchas"; sin él, no; `resolveActiveNavId("/canchas")` → `"canchas"`.
- `getOrgRentalsView`: sin módulo no consulta; solo devuelve canchas rentables.
- `loadOrgWhatsappCta` sigue sin leer el número si el módulo de WhatsApp está apagado (regresión F2).
- Slug `canchas` rechazado como slug de liga.

## 8. Criterios de aceptación

- [ ] Sin `site.venue_rentals`: home sin cambios visibles, nav sin "Canchas", `/canchas` 404.
- [ ] Con el módulo y una cancha rentable: el home muestra "Desde $X/h", amenidades y el botón; el botón abre `wa.me` con el nombre de la cancha.
- [ ] Sin número de WhatsApp o sin `site.whatsapp_cta`: tarjeta informativa, sin botón.
- [ ] Cancha rentable sin precio: botón "Preguntar precio", sin "$0".
- [ ] `/canchas` lista solo canchas rentables; sin ninguna, 404.
- [ ] Una cancha sin ligas aparece igual que hoy.
- [ ] Móvil 390 px sin desbordes y área táctil del botón ≥ 44 px; la sección no tapa el botón flotante de WhatsApp.
- [ ] Textos en es y en; sin colores fijos (solo tokens del tema de la org).
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.

Verificación manual: (1) sin el módulo, home y nav intactos y `/canchas` 404; (2) con el módulo y
cero canchas rentables: igual que el punto 1; (3) marcar una cancha como rentable con precio: aparece
en el home y en `/canchas`; (4) tocar el botón y comprobar el mensaje en WhatsApp; (5) quitar el
número de contacto: el botón desaparece; (6) pausar la renta en el admin la quita del sitio.

## 9. Fuera de alcance / notas para la siguiente feature

- Siguiente: `/servicios` rediseñado con "Renta de canchas" como bloque protagonista, usando `RentalBlock`.
- Inscripciones (Bloque 2) necesita decidir la fecha límite real: hoy solo existe `registrationCutoffMatchday` (jornada, no fecha).
- Horarios libres y "Solicitar renta" con lead guardado: Bloque 3.
- Métricas de clics en "Rentar por WhatsApp": Bloque 3.
