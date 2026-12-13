# F4 — Servicios en el sitio público

> Parte de `docs/ORG-SITE-SERVICIOS.md`. Lado público del addon `site.services`
> (el admin es F3). El botón de WhatsApp por servicio depende además de `site.whatsapp_cta` (F2).

## 1. Qué entrega

- Página `/servicios`: tarjetas con ícono, nombre, precio/leyenda y descripción de los servicios **activos**.
- Sección "Servicios" en el home (después de las canchas): hasta 4 tarjetas y, si hay más, enlace "Ver todos los servicios".
- "Servicios" en el nav del header y del menú móvil.
- Cada tarjeta lleva "Preguntar por WhatsApp" con un mensaje que incluye el nombre del servicio.

## 2. Reglas

| Tema                          | Decisión                                                                                                                                                                          |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sin el módulo `site.services` | No se consulta nada: home sin sección, nav sin enlace y `/servicios` responde 404.                                                                                                |
| Sin servicios activos         | Igual: sin sección, sin enlace en el nav, `/servicios` 404 (nunca una página vacía).                                                                                              |
| Servicio pausado              | No se muestra ni cuenta para el nav.                                                                                                                                              |
| Botón de WhatsApp             | Solo con `site.whatsapp_cta` habilitado **y** número capturado. Sin el módulo ni siquiera se lee el contacto: el número no viaja al cliente. Sin botón la tarjeta es informativa. |
| Mensaje                       | Plantilla i18n `org.services.message` con `{org}` y `{service}`. Nunca lleva datos del visitante.                                                                                 |
| Nav                           | `hasServices` = módulo habilitado ∧ ≥1 servicio activo; lo calcula el layout (servidor) y baja como prop booleana.                                                                |
| Ruta                          | `servicios` ya estaba reservada como slug de liga (F0); el guardián `league-slug.routes.test.ts` lo confirma.                                                                     |
| Orden                         | El de creación (`sort_order`), igual que en el admin.                                                                                                                             |

## 3. Capas

- `entities/site-service`: `listActiveSiteServices`, `countActiveSiteServices`.
- `features/org-site`: tipo `ServiceCardView`, `mapServiceCards` (puro), `getOrgServicesView` (server-only), UI `ServiceCard`, `OrgServicesSection`, `ServicesPage`. `OrgHomeSite` recibe `services` como prop (no se tocó `OrgHomeView`).
- `shared/site-services`: el catálogo de íconos de F3 se reutiliza tal cual.
- `app/.../org/[slug]`: `servicios/page.tsx`, `layout.tsx` (calcula `hasServices`), `org-nav.ts`, `OrgPublicShell.tsx`.
- i18n es/en: `org.nav.servicios`, `org.site.services.*`, `org.services.message`, `org.servicesPage.*`.

## 4. Fuera de alcance

Detalle por servicio, imágenes, reordenar, métricas de clics y la sección "Canchas en renta" (F5/F6).

## 5. Verificación manual

1. Sin `site.services`: el home no muestra la sección, el nav no tiene "Servicios" y `/servicios` da 404.
2. Con el módulo y 0 servicios activos: igual que el punto 1.
3. Con servicios activos: aparece la sección en el home, el enlace en el nav (desktop y menú móvil) y la página `/servicios` con todas las tarjetas.
4. Con más de 4 servicios: el home muestra 4 y el enlace "Ver todos".
5. Con WhatsApp habilitado y número: cada tarjeta abre `wa.me` con el nombre del servicio en el mensaje. Sin número o sin ese módulo: tarjetas sin botón.
6. Pausar un servicio en el admin lo quita del sitio.
