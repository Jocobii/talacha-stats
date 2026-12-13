# F2 — Botón flotante de WhatsApp + CTA en el header público

> Parte de `docs/ORG-SITE-SERVICIOS.md` (§5, Bloque 1). Antes de programar, lee
> **AGENTS.md completo** y esta spec. Si algo aquí contradice AGENTS.md, AGENTS.md
> manda: detente y repórtalo.

## 1. Objetivo

Cada pantalla del sitio público de la org ofrece una salida directa: hablar con el
organizador por WhatsApp. Es el primer paso del principio rector del módulo
comercial ("cada botón termina en una solicitud") y la **primera feature protegida
con un entitlement addon** (`site.whatsapp_cta`), así que estrena la receta de
6 pasos de AGENTS.md.

## 2. Alcance

**Incluye**

- Botón flotante (todas las páginas bajo `org/[slug]/`) y botón "Contáctanos" en el
  header de escritorio. Ambos abren `wa.me/<número>?text=<mensaje>`.
- Helper `shared/lib/whatsapp.ts` (`buildWhatsappUrl`) con validación del formato guardado.
- Mapper `mapOrgWhatsappCta` y loader de servidor `loadOrgWhatsappCta`.
- Textos en i18n (`org.whatsapp.fab|cta|message`, es y en).

**No incluye**

- Texto contextual del CTA ("Inscríbete", "Renta tu cancha"): llega con esos módulos.
- Botón en el menú móvil (el flotante lo cubre) ni métricas de clics (Bloque 3).
- Ocultar el botón en páginas de cédula: viven fuera de `org/[slug]/`, no aplica.

## 3. Contexto del código actual

| Qué                   | Dónde                                                          | Nota                                                              |
| --------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------- |
| Shell público         | `app/[locale]/(public)/org/[slug]/OrgPublicShell.tsx` + Header | Client Component; recibe todo por props desde el layout (server)  |
| Flags de módulos (E4) | `features/org-site/lib/map-org-site-features.ts`               | `features.whatsappCta` ya existe; el shell aún no lo consumía     |
| Contacto (F1)         | `entities/organization/contact-queries.ts`                     | `findOrgContactByOrgId` → `whatsapp` en formato `52` + 10 dígitos |
| Catálogo              | `shared/entitlements/features.ts` → `site.whatsapp_cta`        | addon; nace apagado para todas las orgs                           |

## 4. Arquitectura

```
layout.tsx (server)
  ├─ getOrgEntitlements ─► mapOrgSiteFeatures ─► features.whatsappCta
  └─ loadOrgWhatsappCta(orgId, features, mensaje i18n)
        ├─ módulo apagado → null (NO consulta el contacto)
        └─ findOrgContactByOrgId ─► mapOrgWhatsappCta ─► { href } | null
OrgPublicShell (client) ─ si hay { href } ─► Header CTA (desktop) + OrgWhatsappFab
```

- **El servidor decide.** El cliente recibe un `href` o nada: sin módulo, el número
  de la org ni siquiera viaja al navegador. No se guarda nada en cliente.
- Receta §4.5: paso 1 (key en catálogo) ya existía; paso 4 (flag + mapper que
  devuelve null y no consulta el dato) es esta feature. Pasos 2, 3 y 5 no aplican
  (no hay escrituras ni pestaña de admin nueva).
- El mensaje prellenado solo lleva el nombre de la liga; nunca datos del visitante.

## 5. Pasos (en orden, cada uno verificable)

1. `shared/lib/whatsapp.ts` + prueba.
2. `OrgWhatsappCta` en `features/org-site/types.ts`; `map-whatsapp-cta.ts` + prueba; exports.
3. `load-org-whatsapp-cta.ts` + prueba (sin módulo no consulta el contacto).
4. `OrgWhatsappFab.tsx` + prueba; `cta` en `OrgShellHeader`; `whatsappCta` en `OrgPublicShell`.
5. `layout.tsx`: cargar el CTA, pasar `whatsappCta` y los labels.
6. i18n es/en (`org.whatsapp`).

## 6. Pruebas

- `whatsapp.test.ts`: codifica el mensaje, sin mensaje → link simple, formatos inválidos → null.
- `map-whatsapp-cta.test.ts`: sin número, con número, número roto.
- `load-org-whatsapp-cta.test.ts`: módulo apagado → null y **cero** consultas; encendido → link; sin contacto → null.
- `OrgWhatsappFab.test.tsx`: link accesible, `target=_blank`, `rel=noopener`.

## 7. Criterios de aceptación

- [ ] Org sin `site.whatsapp_cta`: sitio idéntico a hoy (sin botón ni CTA).
- [ ] Concedes el módulo desde "Módulos" de la ficha de la org (owner) y, **con número capturado en F1**, aparece el botón flotante y el CTA del header.
- [ ] Con módulo pero sin número: no aparece nada.
- [ ] El link abre WhatsApp con el mensaje de la liga; el menú móvil abierto oculta el flotante.
- [ ] El botón no tapa contenido importante en móvil (safe-area respetado).
- [ ] Revocar el módulo hace desaparecer ambos al recargar.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.
- [ ] Commit: `feat(org-site): botón flotante de WhatsApp y CTA en el header`.

## 8. Fuera de alcance / notas para la siguiente feature

- **F3** (catálogo `site_services`) depende de este módulo (`dependsOn`), así que
  conceder `site.services` activa también `site.whatsapp_cta`.
- Cuando existan inscripciones y rentas, el texto del CTA del header se vuelve
  contextual (decisión en `ORG-SITE-SERVICIOS.md` §2.2).
