# F1 — Contacto de la organización

> Parte de `docs/ORG-SITE-SERVICIOS.md` (§5, Bloque 1). Antes de programar, lee
> **AGENTS.md completo** y esta spec. Si algo aquí contradice AGENTS.md, AGENTS.md
> manda: detente y repórtalo.

## 1. Objetivo

Hoy la liga no tiene dónde decir "así me contactas". F2 (botón de WhatsApp), F4
(`/servicios`) y F6 (rentar cancha) cierran **todo por WhatsApp**: sin un número
guardado y validado no hay módulo comercial. F1 le da al organizador un lugar
para capturar su contacto, y deja el dato listo y confiable para que el sitio
público lo lea.

Norte (§1.5): refuerza el ego del organizador (liga "en serio", con presencia)
y es el primer paso para que el sitio genere solicitudes medibles.

## 2. Alcance

**Incluye**

- Tabla `organization_contact` (1:1 con la org) y migración.
- Teléfonos mexicanos normalizados a `52` + 10 dígitos (`shared/lib/phone.ts`).
- Validación Zod compartida cliente/servidor; el servidor es la autoridad.
- `PUT /api/organizations/[id]/contact` (owner u organizer de esa org).
- Pestaña **Contacto** en el hub (`/admin/organizacion/contacto`).

**No incluye**

- Mostrar el contacto en el sitio público (lo hace F2 y las siguientes).
- Armar links de WhatsApp (`wa.me`): F2.
- Entitlement: **F1 es core**. Capturar el contacto no se vende; lo que sí será
  addon es el botón flotante (`site.whatsapp_cta`, F2).
- Subir imágenes, validar que el número tenga WhatsApp, o teléfonos fuera de México.

## 3. Contexto del código actual

| Qué               | Dónde                                                            | Nota                                                                   |
| ----------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Precedente 1:1    | `organization_themes` + `entities/organization/theme-queries.ts` | Mismo patrón: `unique` en `organization_id`, `upsert`, CHECKs como red |
| Auth del endpoint | `src/app/api/organizations/[id]/theme/route.ts`                  | `canManageOrg…`: owner o `user.organizationId === id`                  |
| Pestañas del hub  | `src/shared/ui/OrgTabBar.tsx`                                    | Pestaña sin `requiredFeature` = core                                   |
| Resolución de org | `src/app/(shell)/admin/organizacion/resolve-org.ts`              | Cada page la llama; owner usa `?org=<slug>`                            |
| GeneralTab        | `features/organization-profile`                                  | Usa react-hook-form (heredado). **No se toca ni se imita** (§11)       |

## 4. Arquitectura

### 4.1 Datos

`organization_contact` (todo nullable salvo ids): `whatsapp`, `phone`, `email`,
`facebook_url`, `instagram_url`, `tiktok_url`, `maps_url`, `about` (≤280),
`business_hours` (≤120), `updated_at`.

CHECKs (red final; Zod es la primera barrera): teléfonos `^52[1-9][0-9]{9}$`,
URLs `^https://`, longitudes de `about` y `business_hours`.

Decisión: tabla aparte y no columnas en `organizations`, igual que el tema:
`organizations` se lee en cada request de todo el producto y el contacto solo en
el sitio público y este panel.

### 4.2 Seguridad

- Los links de redes se renderizarán en el sitio público, por eso **no se acepta
  cualquier URL**: solo `https` y dominios de la red correspondiente
  (`CONTACT_HOSTS`). Maps acepta `google.com` y `goo.gl` (cubre
  `maps.app.goo.gl`); es amplio a propósito, el enlace corto de Maps es el
  formato habitual del organizador.
- Teléfono y correo son datos públicos que la org decide publicar; no se guardan
  datos del visitante.

### 4.3 Flujo

```
page.tsx (server) ── findOrgContactByOrgId ── mapContactToForm ──► OrgContactPanel (client)
                                                                        │ submit
   useOrgContactForm: ContactFormSchema.safeParse (solo para mostrar errores)
        └─ apiFetch PUT ─► route.ts: auth → ContactFormSchema → upsertOrgContact
                                                   └─ responde mapContactToForm(row)
```

Sin React Query ni almacenamiento en cliente: el dato inicial viene del servidor,
tras guardar se pinta lo que respondió el servidor y se hace `router.refresh()`.

## 5. Pasos (en orden, cada uno verificable)

1. `shared/lib/phone.ts` + `phone.test.ts`.
2. `schema.ts`: tabla `organizationContact` (+ tipos). `pnpm db:generate` →
   **revisar que el SQL solo cree `organization_contact`, su FK y 3 CHECKs**; luego
   `pnpm db:migrate:run`.
3. `entities/organization/contact-queries.ts` y su export en `index.ts`.
4. `features/organization-contact/`: `constants`, `types`, `lib/` (`parse-host-url`,
   `collect-field-errors`, `map-contact-form`), `model/contact-schema`,
   `model/useOrgContactForm`, `ui/`.
5. Route `PUT /api/organizations/[id]/contact` + prueba.
6. Page `/admin/organizacion/contacto` y pestaña "Contacto" en `OrgTabBar`.

## 6. Pruebas

- `phone.test.ts`: normaliza `664 123 4567`, `+52 …`, `+52 1 …`; rechaza cortos,
  `0…`, otros países.
- `parse-host-url.test.ts`: dominio y subdominio sí; `http`, dominio ajeno y
  "termina igual" (`notfacebook.com`) no.
- `contact-schema.test.ts`: todo vacío → todo `null`; normalizaciones; límites.
- `map-contact-form.test.ts`, `collect-field-errors.test.ts`.
- `route.test.ts`: 401, 403 (otra org), 200 (propia y owner), 400, 500.

## 7. Criterios de aceptación

- [ ] Migración nueva solo con `organization_contact`; aplicada.
- [ ] Un organizer guarda su contacto y al recargar ve los datos formateados
      (`664 123 4567`); vaciar un campo lo deja en `NULL`.
- [ ] Un organizer no puede editar el contacto de otra org (403).
- [ ] WhatsApp de 9 dígitos o un link de Instagram en el campo de Facebook muestran
      error claro y no guardan.
- [ ] El hub muestra la pestaña Contacto a owner y organizer (8 pestañas).
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.
- [ ] Commits: `feat(db): tabla organization_contact` y
      `feat(org-site): contacto público de la organización`.

## 8. Fuera de alcance / notas para la siguiente feature

- **F2** lee `findOrgContactByOrgId` desde `app/` (como los flags de E4), arma
  `https://wa.me/<whatsapp>?text=…` con un helper en `shared/lib/` y protege el
  botón con `site.whatsapp_cta` (receta de 6 pasos en AGENTS.md).
- El contacto `about`/`business_hours` también alimentará el cierre
  "Juega con nosotros" (F4).
