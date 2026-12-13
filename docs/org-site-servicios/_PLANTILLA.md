# F? — Nombre de la feature

> Parte de `docs/ORG-SITE-SERVICIOS.md` (§5). Antes de programar, lee **AGENTS.md completo**
> y esta spec. Si algo aquí contradice AGENTS.md, AGENTS.md manda: detente y repórtalo.

## 1. Objetivo

Qué problema resuelve, en 2–3 líneas, y cómo conecta con el norte (§1.5 de AGENTS.md).

## 2. Alcance

- **Incluye:** …
- **No incluye:** … (lo que se deja explícitamente para otra feature)

## 3. Contexto del código actual

Archivos y funciones existentes relevantes, con ruta. Lo que ya existe y NO se debe duplicar.

## 4. Arquitectura

- Capa por capa (FSD): `entities/` → `features/` → `app/api/` → `app/…/page.tsx`.
- Datos: tablas/columnas nuevas, migración (§15 de AGENTS.md), DTO (§7.4), ViewModel (§19).
- Diagrama o flujo si ayuda.

## 5. Pasos (en orden, cada uno verificable)

1. …
2. …

## 6. Pruebas

Casos concretos (Vitest) que deben existir y pasar.

## 7. Criterios de aceptación

- [ ] …
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.

## 8. Fuera de alcance / notas para la siguiente feature
