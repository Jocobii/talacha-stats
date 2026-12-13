# F3 — Catálogo de servicios (admin)

> Parte de `docs/ORG-SITE-SERVICIOS.md`. Addon `site.services` (depende de `site.whatsapp_cta`).
> Solo la parte de administración; mostrarlo en el sitio público es F4.

## 1. Qué entrega

Una pestaña **Servicios** en el hub de la organización donde el organizador arma el
catálogo de lo que ofrece además de sus ligas (escuelita, torneos relámpago,
arbitraje, tienda, cafetería…). Cada servicio tiene nombre, descripción corta,
precio o leyenda, ícono y si está visible.

## 2. Reglas

| Tema              | Decisión                                                                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quién             | `puede = entitlement(org, "site.services") ∧ permiso` (organizer de ESA org u owner). El servidor decide en cada request; nada se guarda en el cliente. |
| Sin el módulo     | La página responde 404, la pestaña no aparece y las rutas API responden 403 con `FEATURE_NOT_ENTITLED`. El cliente refresca y la pestaña desaparece.    |
| Límite            | Máximo 12 servicios por org (`MAX_SITE_SERVICES`), validado en el servidor (409 `SERVICE_LIMIT_REACHED`).                                               |
| Orden             | Orden de creación (`sort_order` = máximo + 1). Reordenar queda fuera de F3.                                                                             |
| Ícono             | Catálogo cerrado en código (`shared/site-services/icons.ts`); la DB guarda solo el id. Id desconocido → ícono por defecto.                              |
| Pausar            | `is_active = false` lo oculta del sitio público sin borrarlo.                                                                                           |
| Aislamiento       | Toda query de fila exige `organization_id` + `id`; un `serviceId` de otra org responde 404.                                                             |
| Revocar el módulo | Los datos se conservan (solo se oculta); al volver a habilitarlo reaparecen.                                                                            |

## 3. Datos

Tabla `site_services`: `id`, `organization_id` (FK cascade), `title` (2–80),
`description` (≤280, null), `icon`, `price_label` (≤40, null), `sort_order`,
`is_active`, `created_at`, `updated_at`. Índice `(organization_id, sort_order)`.
CHECK de longitudes como última red; Zod es la primera barrera.

## 4. Capas

- `db/schema.ts` → `siteServices`.
- `entities/site-service` → list / count / insert / update / delete (siempre por org).
- `shared/site-services` → catálogo de íconos + `ServiceIcon` (lo reutiliza F4).
- `features/site-services` → schema Zod, acciones (límite), mapper a vista, hook de mutaciones, UI (`OrgServicesPanel`, `ServiceRow`, `ServiceForm`, `ServiceIconPicker`).
- `app/api/organizations/[id]/services` (+`[serviceId]`) → compuerta (`access.ts`: sesión → permiso → `requireFeature`) y controladores delgados. La compuerta vive en `app/` porque una feature no importa a otra.
- `app/(shell)/admin/organizacion/servicios/page.tsx` + pestaña en `OrgTabBar` con `requiredFeature`.

## 5. Fuera de alcance

Render público y página `/servicios` (F4), reordenar, imágenes por servicio, leads/métricas.

## 6. Verificación manual

1. Sin el módulo: no hay pestaña "Servicios"; `/admin/organizacion/servicios` da 404.
2. Como owner, otorgar `site.services` desde "Módulos" (y `site.whatsapp_cta` si faltara): aparece la pestaña.
3. Crear, editar, pausar/activar y eliminar un servicio.
4. Crear 12 y comprobar que no aparece "Nuevo servicio"; (API) un 13.º responde 409.
5. Revocar el módulo con la pestaña abierta y guardar algo: toast de error y la pestaña desaparece tras el refresh.
