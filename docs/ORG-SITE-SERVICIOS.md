# Sitio de la organización — Módulo comercial ("Juega con nosotros")

> Estado: **propuesta** (dic 2026). Complementa `ORG-SITE-IMPLEMENTATION-PLAN.md`
> y `ORG-SUBDOMAIN-HOME-DESIGN-PROMPT.md` (§8). Fuente de verdad de reglas:
> `AGENTS.md`.

## 0. Objetivo

El rediseño del subdominio dejó el sitio con cara de club profesional: partidos,
historias, muro de la fama, ligas, canchas y reglamento. El siguiente paso es que
la página **le genere negocio a la liga**: rentas de cancha, equipos inscritos,
patrocinadores y servicios extra.

Principio rector: **cada botón termina en una solicitud medible** que el
organizador ve en su panel. Eso convierte el sitio en una herramienta que se paga
sola y le da a TalachaStats su mejor argumento de venta:
_"Este mes tu página generó 9 solicitudes de renta y 3 equipos inscritos."_

Alineación con la heurística de §1.5 de AGENTS.md:

- Refuerza el **ego del organizador** (liga "en serio", con presencia comercial).
- Los patrocinios viven **dentro del contenido** (historias, muro, imágenes para
  compartir): el dato de la liga se vuelve inventario vendible.
- "Jugadores libres" refuerza la **identidad CURP** y el viral loop.
- Saca de WhatsApp+libreta algo que hoy es manual (rentas, inscripciones).

---

## 1. Módulos

### 1.1 Renta de canchas

- Ficha por cancha: fotos (opcional), tipo de superficie, amenidades (luz,
  estacionamiento, vestidores, gradas, cafetería), mapa / "Cómo llegar",
  **precio por hora** ("desde $600/h").
- **Horarios libres reales**: ventanas de `venue_time_windows` menos partidos
  programados y `venue_rentals` (`confirmed` + `tentative`). Se reutiliza la
  lógica de solapamientos de `venue-calendar`; el sitio solo la lee.
- Botón **"Solicitar renta"** → crea un lead + `venue_rental` con estado
  `tentative` y abre WhatsApp con el mensaje prellenado
  ("Hola, quiero rentar Cancha Pípila el jue 18 dic 20:00–21:00").
- Paquetes: horario fijo semanal, torneo de empresa, cumpleaños/evento.
- v1 **sin pago en línea**; el cobro entra después por `FINANCE-ENGINE.md`
  (concepto "Renta de cancha", hook C5).

### 1.2 Inscripciones abiertas

- Por liga: "Próximo torneo / inscripciones abiertas", categoría, día, fecha de
  arranque, **costo de inscripción** (texto libre por ahora: `fee_concepts` de FINANCE-ENGINE aún no existe en el schema), cupo
  ("quedan 4 lugares") y cuenta regresiva a la fecha límite.
- Formulario corto: nombre del equipo, capitán, WhatsApp, categoría.
  Cupo lleno → **lista de espera**.
- Se apoya en el chip de estado "Inscripciones abiertas" que ya existe en la
  tarjeta de liga (A5) y en `registrationCutoffMatchday`.

### 1.3 Jugadores libres / "Busco equipo"

- El jugador con identidad verificada (CURP) se ofrece como agente libre:
  posición, días disponibles y **sus números** (goles, partidos, ligas).
- Los equipos/capitanes contactan vía el organizador (nunca se expone el
  teléfono del jugador; ver §5).
- Es la primera pieza del "ecosistema de ciudad" (§1.5 capa 6) a escala de una org.

### 1.4 Patrocinadores (el diferencial)

Logos en el footer los pone cualquiera. Lo único que TalachaStats puede ofrecer es
**el patrocinador dentro del contenido**:

| Ubicación (`placement`) | Dónde aparece                                                              |
| ----------------------- | -------------------------------------------------------------------------- |
| `strip`                 | Franja compacta de logos en el home y en páginas de liga                   |
| `stories`               | Línea "Presentado por X" en las historias de la jornada                    |
| `wall`                  | "Muro de la fama presentado por X" / "Goleador de la semana by X"          |
| `share`                 | Logo en las imágenes de `share-assets` y píldoras de `post-import-content` |
| `league`                | Patrocinador de una liga concreta (encabezado de liga)                     |

- ⚠️ Hoy los logos son URLs (`organizations.logo_url` es texto): no hay subida de
  archivos. Hay que decidir el almacenamiento de imágenes antes de construir patrocinadores.
- Paquetes **Oro / Plata / Bronce** = combinaciones de placements.
- Página **"Anúnciate aquí"** con **kit de medios automático** de datos reales:
  jugadores, equipos, partidos por semana, visitas al sitio y contenido
  compartido. Le da al organizador números para vender.
- Reporte mensual para el patrocinador (apariciones, clics al link). Fase 2.

### 1.5 Servicios adicionales (catálogo simple)

Tarjetas configurables por la org, sin lógica propia: escuelita/academia infantil,
clínicas, torneos relámpago y de empresas, arbitraje para amistosos,
uniformes/balones (proveedor aliado), tienda de la liga, cafetería/bar (menú),
credencial oficial del jugador (`CREDENCIAL-PASE-JUGADOR.md`). Cada tarjeta lleva
un CTA que genera un lead tipo `service`.

### 1.6 Confianza y conversión

- Botón flotante de **WhatsApp**; contacto, horario y ubicación siempre visibles.
- "Por qué jugar aquí": cédula digital, stats en tu perfil, premios, árbitros.
- Testimonios **reales** de capitanes (capturados por la org, nunca inventados),
  galería, link a reseñas de Google.
- SEO local: JSON-LD `SportsActivityLocation` / `LocalBusiness` por cancha,
  `SportsEvent` por torneo con inscripciones abiertas, `Organization` en el home.
  Páginas indexables tipo "Renta de canchas de fut 7 en Nueva Tijuana".

### 1.7 Bandeja de solicitudes (admin)

`/admin/organizacion/solicitudes`: todas las solicitudes (renta, inscripción,
patrocinio, agente libre, servicio, contacto) con estado
`nueva → contactada → cerrada (ganada/perdida)`, acceso directo a WhatsApp y un
resumen mensual ("tu página generó…"). Al cerrar una renta ganada, la
`venue_rental` pasa de `tentative` a `confirmed`.

---

## 2. Impacto en el layout actual (la preocupación principal)

**Regla:** el home **no** se vuelve un catálogo. Gana **una sola sección nueva**
(franja de patrocinadores); todo lo demás **evoluciona bloques existentes** o vive
en **páginas propias**. Cada pieza nueva es opt-in y se oculta si la org no la
configuró, así que una org sin datos comerciales ve el sitio exactamente igual que hoy.

### 2.1 Home — bloque por bloque

| Bloque actual                | Cambio                                                                                                | Riesgo                                                                 | Mitigación                                                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| A1 Hero                      | Pill opcional "Inscripciones abiertas →" bajo la franja de cifras                                     | Saturar el hero                                                        | Máximo **1** CTA; solo si hay liga con inscripciones abiertas                                                   |
| A2 Partidos                  | Sin cambios                                                                                           | —                                                                      | —                                                                                                               |
| A3 Historias                 | Línea "Presentado por X" al pie de la tarjeta                                                         | Las tarjetas acaban de unificar su alto (commits `59233cd`, `86d937b`) | Slot de altura **fija y reservada** al pie; si no hay patrocinador queda vacío, sin cambiar la altura           |
| A4 Muro de la fama           | Subtítulo "presentado por X" junto al título                                                          | Ninguno relevante                                                      | Texto pequeño, mismo renglón del título                                                                         |
| A5 Ligas                     | Botón "Inscribir equipo" en la tarjeta cuando el estado es "Inscripciones abiertas"                   | Desalinear los botones (fix `62d9087`)                                 | Se suma a la fila de acciones existente (Tabla · Goleo · Jornada), misma alineación al final                    |
| A6 Canchas                   | + "desde $X/h", chips de amenidades, botón "Ver horarios / Rentar"                                    | Tarjetas más altas                                                     | Amenidades en 1 renglón con overflow "+2"; foto opcional como ya está previsto                                  |
| A7 Reglamento                | Sin cambios                                                                                           | —                                                                      | —                                                                                                               |
| **Nuevo: Patrocinadores**    | Franja compacta de logos entre A7 y A8                                                                | Logos con colores que chocan con el tema de la org                     | Logos en contenedor neutro (chip claro o monocromo sobre oscuro); alto máx. ~72px; se oculta sin patrocinadores |
| A8 Cierre                    | Se transforma en **"Juega con nosotros"**: 3 CTAs (Inscribe tu equipo · Renta una cancha · Anúnciate) | —                                                                      | Cada CTA aparece solo si su módulo está activo; sin módulos, vuelve al cierre actual                            |
| **Nuevo: WhatsApp flotante** | Botón fijo abajo a la derecha                                                                         | Tapar carruseles/tabs en móvil                                         | Respetar `safe-area-inset`, ocultar con el menú móvil abierto, no mostrar en páginas de cédula/admin            |

Orden resultante en `ORG_HOME_SECTIONS`:
`hero, matches, stories, wallOfFame, leagues, venues, rules, sponsors, closing`
(+ el botón flotante, que vive en el shell, no en el arreglo).

### 2.2 Navegación

Hoy: Home · Ligas · Ranking · Análisis (Pronto) · Reglamento.

Propuesta: **Home · Ligas · Ranking · Canchas · Reglamento** + **botón CTA** a
la derecha del header (desktop) con texto contextual: "Inscríbete" si hay
inscripciones abiertas, si no "Renta tu cancha", si no "Contáctanos".

- "Análisis (Pronto)" sale del nav principal (ocupa espacio sin aportar). Puede
  vivir en el menú móvil o volver cuando exista.
- Menú móvil: grupo extra "Servicios" con Canchas, Inscripciones, Anúnciate y
  Servicios.
- `org-nav.ts` y `resolveActiveNavId` se actualizan; sus tests cubren las rutas nuevas.

### 2.3 Páginas nuevas (el detalle vive fuera del home)

| Ruta                   | Contenido                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `/canchas`             | Todas las canchas, precios, amenidades, paquetes y disponibilidad                  |
| `/canchas/[venueSlug]` | Ficha de una cancha + calendario de horarios libres + formulario de renta (fase 2) |
| `/inscripciones`       | Torneos con inscripciones abiertas + formulario + lista de espera                  |
| `/agentes-libres`      | Jugadores libres de la org (fase 3)                                                |
| `/anunciate`           | Patrocinadores actuales + kit de medios + formulario                               |
| `/servicios`           | Catálogo de servicios adicionales                                                  |

⚠️ **Colisión de rutas:** las páginas de liga viven en `/[leagueSlug]`. Las rutas
estáticas ganan en Next, así que una liga con slug `canchas` quedaría inaccesible.
Antes de agregar rutas se necesita `RESERVED_LEAGUE_SLUGS`
(`ligas, ranking, reglamento, player, canchas, inscripciones, agentes-libres,
anunciate, servicios, contacto`), validada al crear y editar una liga, junto con
una revisión de las ligas existentes.

### 2.4 Página de liga

- Patrocinador de la liga (`placement = league`) junto al nombre, en pequeño.
- Si la liga tiene inscripciones abiertas: banner delgado arriba de los tabs con
  CTA a `/inscripciones#<liga>`. Sin tabs nuevos.

### 2.5 Reglas de diseño que no cambian

- Todos los componentes nuevos usan `--org-primary` / `--org-accent` y la
  tipografía de títulos de la org (`ORG-THEMING.md`).
- Mismo ritmo vertical del home (40px móvil / 72px desktop) y `SiteSection`.
- Server Components; los formularios son las únicas islas cliente.
- Componentes < 150 líneas, magic strings en `features/org-site/constants.ts` (§3.5).

---

## 3. Datos nuevos (propuesta de schema)

> Borrador; se valida contra §4 de AGENTS.md (normalización, migraciones) antes de implementar.

- **Contacto de la org** (`organization_contact`, 1:1): `whatsapp`, `phone`,
  `email`, `facebook_url`, `instagram_url`, `tiktok_url`, `maps_url`, `about`
  (texto corto), `business_hours`.
- **`venues`** (columnas nuevas): `public_slug`, `price_per_hour`,
  `surface` (enum en código), `amenities text[]` (enum en código), `photo_url`,
  `maps_url`, `is_rentable boolean default false`.
- **Inscripción por liga** (`league_registration_config`, 1:1 con liga):
  `is_open`, `team_capacity`, `starts_on`, `deadline_at`, `fee_label` (texto; migrar a `fee_concept_id` cuando exista FINANCE-ENGINE).
- **`sponsors`**: `organization_id`, `league_id` (nullable), `name`, `logo_url`,
  `website_url`, `tier` (`gold|silver|bronze`), `placements text[]`,
  `starts_at`, `ends_at`, `is_active`, `sort_order`.
- **`site_leads`**: `organization_id`, `type`
  (`rental|registration|sponsor|free_agent|service|contact`), `contact_name`,
  `contact_whatsapp`, `payload jsonb` (validado con zod por tipo),
  `status` (`new|contacted|won|lost`), `venue_rental_id` (nullable),
  `league_id` (nullable), `source_path`, `created_at`.
- **`site_services`**: `organization_id`, `title`, `description`, `icon`,
  `price_label`, `sort_order`, `is_active`.
- **Métricas mínimas** (`site_events`): `cta_click`, `whatsapp_click`,
  `sponsor_click`, por org/día (agregado, sin datos personales).
- **Módulos visibles por org** (`organization_site_modules`): flags `rentals`,
  `registrations`, `sponsors`, `services`, `free_agents`. Es la "opción C / D1"
  de `ORG-SITE-IMPLEMENTATION-PLAN.md`: `ORG_HOME_SECTIONS` sigue siendo el contrato.

Slices FSD sugeridos: `site-leads` (formularios + bandeja), `sponsors`
(CRUD + selección por placement), y ampliar `venue-management` (precio/amenidades)
y `org-site` (mappers de las secciones nuevas).

---

## 4. Seguridad y privacidad

- Formularios públicos: rate limit por IP, honeypot, validación zod en server
  (`SECURITY_RULES.md`). Sin captcha de terceros en v1.
- Los leads tienen teléfonos: solo los leen admins de esa org (filtro en query,
  igual que `league_members`).
- Agentes libres: solo datos públicos y opt-in del jugador. **Nunca** CURP,
  teléfono ni foto institucional (`institution_photo_url`).
- Los links de WhatsApp se arman con el número de la org; nunca con datos del
  visitante en la URL.

---

## 5. Plan de ejecución — feature por feature

Regla: **baby steps**. Cada feature se especifica en su propio archivo de
`docs/org-site-servicios/` (plantilla: `_PLANTILLA.md`) con arquitectura,
archivos a tocar, pasos ordenados, pruebas y criterios de aceptación, para que
cualquier agente la programe sin contexto extra. Una feature = una rama = un PR.
No se empieza una feature hasta que la anterior esté en `main`.

### Bloque 0 — entitlements (prerrequisito)

Antes del Bloque 1 se construye la Fase A de `docs/ENTITLEMENTS-Y-PERMISOS.md`
(catálogo de features, grants del owner por organización, resolvedor y guards).
Cada feature del módulo comercial nace con su `feature_key` (`site.services`,
`site.venue_rentals`, `site.whatsapp_cta`…) y se protege con `requireFeature`.
F0 (slugs) es independiente y puede ir antes o en paralelo.

Progreso: E1 (catálogo y cálculo puro) ✅ · E2 · E3 · E4 ⏳ — specs en `docs/entitlements/`.

### Bloque 1 — "La liga publica sus servicios" (sin formularios, sin pagos)

Toda solicitud se cierra **por WhatsApp con el mensaje prellenado**. No se
guardan leads ni datos personales todavía.

| #   | Feature                                                                          | Spec                          | Estado          |
| --- | -------------------------------------------------------------------------------- | ----------------------------- | --------------- |
| F0  | Slugs reservados de liga (protege rutas nuevas del subdominio)                   | `F0-slugs-reservados-liga.md` | 📝 Especificada |
| F1  | Contacto de la organización (WhatsApp, teléfono, redes) en el admin              | `F1-contacto-organizacion.md` | ⏳ Pendiente    |
| F2  | Botón flotante de WhatsApp + CTA en el header público                            | —                             | ⏳              |
| F3  | Catálogo de servicios: tabla `site_services` + pestaña "Servicios" en el admin   | —                             | ⏳              |
| F4  | Página `/servicios` + cierre "Juega con nosotros" en el home                     | —                             | ⏳              |
| F5  | Canchas: precio por hora, amenidades y "se renta" en el admin                    | —                             | ⏳              |
| F6  | Canchas: "desde $X/h" + "Rentar por WhatsApp" en la tarjeta pública y `/canchas` | —                             | ⏳              |

Decisión: **la renta de cancha vive en la cancha, no en el catálogo.** Precio y
amenidades son atributos de la cancha y ahí se conectarán después los horarios
libres y `venue_rentals`. El catálogo (`site_services`) es para todo lo demás.

### Bloque 2 — inscripciones y patrocinadores

- Inscripciones abiertas por liga (precio como texto) + `/inscripciones`.
- Patrocinadores: requiere decidir antes el almacenamiento de logos.

### Bloque 3 — solicitudes propias y métricas

- Formularios con `site_leads`, rate limit y honeypot; bandeja de solicitudes en el admin.
- `site_events` y el resumen "tu página generó X solicitudes".

### Bloque 4 — ecosistema y dinero

- Horarios libres reales (`venue-calendar`), patrocinadores dentro del contenido,
  kit de medios, pagos (FINANCE-ENGINE C5), agentes libres, tienda.

---

## 6. Preguntas abiertas

- ¿La renta de cancha la cobra la org o el dueño de la cancha (cuando no son el mismo)?
- ¿El patrocinio lo vende solo la org o TalachaStats se queda una comisión?
- ¿Precio por hora único por cancha o por franja (día/noche, fin de semana)?
- ¿Qué pasa con una solicitud de renta `tentative` que nadie confirma? (¿expira a las 24h?)
- ¿El módulo comercial entra en el plan gratuito/piloto o es upsell? (`BUSINESS-MODEL.md`)
