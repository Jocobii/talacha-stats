# H2 — Hero del home: UI móvil y escritorio

> Parte del rediseño del hero (`docs/ORG-SITE-IMPLEMENTATION-PLAN.md` §8.1). Depende de **H1**
> (datos y mappers). Antes de programar, lee **AGENTS.md completo** y esta spec. Si algo aquí
> contradice AGENTS.md, AGENTS.md manda: detente y repórtalo. Referencia visual: artboards
> `HeroMovil`, `HeroLaptop` y `HeroEstados` del canvas de diseño.

## 1. Objetivo

Pintar el hero con `OrgHeroView` de H1: primero lo que la organización **es** (nombre, frase,
cifras reales), luego **qué hacer** (un solo CTA), **dónde jugar** (ligas), y datos prácticos.
Móvil primero (es lo que más se usa); escritorio reacomoda los mismos bloques en dos columnas.

## 2. Alcance

- **Incluye:** reescribir `ui/hero/*`; estilos del fondo (brillo + líneas de cancha); animación del
  punto "hoy"; escalas tipográficas nuevas; textos es/en; Muro de la Fama muestra los goles de
  temporada; ancla `#partidos`; reestilizar el buscador dentro del hero.
- **No incluye:** nuevos datos (H1); cambios al header/nav salvo quitar la línea divisoria con el hero;
  el calendario de canchas; cambios a las demás secciones del home.

## 3. Prerrequisitos de diseño

- [ ] Artboards `HeroLaptop` y `HeroEstados` pasados al mismo lenguaje que `HeroMovil` y aprobados.
      **No programar escritorio sobre el artboard viejo.** El móvil puede salir antes.
- [ ] Decidir si el logo vuelve al cuerpo del hero (el mockup móvil lo muestra solo en el header).

## 4. Contexto del código actual

| Qué           | Dónde                                                        | Nota                                                                                                                                                                           |
| ------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hero actual   | `ui/hero/OrgHero.tsx`, `HeroStats.tsx`, `HeroPitchLines.tsx` | `OrgHero` recibe `search: ReactNode` desde `page.tsx`; el buscador **no** va dentro de un contenedor con `overflow-hidden` (su dropdown absoluto se recorta; plan §12 punto 7) |
| Fondo         | clase `org-hero-bg` (globals.css)                            | se reemplaza por brillo radial de marca con tokens                                                                                                                             |
| Tipografía    | `shared/ui/typography-scales.ts`                             | solo ahí se agregan tamaños (§ AGENTS)                                                                                                                                         |
| Botones       | patrón `bg-brand text-pitch`                                 | `--brand-on` **no existe** en el repo: no usarlo                                                                                                                               |
| Labels        | `site.hero.*` en `shared/i18n/messages/{es,en}/org.json`     | hoy: verified, seasonGoals, activeLeagues, teams, players, venues, emptyTitle, emptyBody                                                                                       |
| Sección Ligas | `ui/leagues/OrgLeaguesSection.tsx`                           | queda; el carrusel del hero es un índice rápido de la misma data                                                                                                               |

## 5. Arquitectura de componentes (cada uno ≤150 líneas)

```
ui/hero/
  OrgHero.tsx          composición + grid responsive (móvil: 1 col; lg: 2 col)
  HeroBackdrop.tsx     brillo radial + líneas de cancha (reemplaza HeroPitchLines.tsx)
  HeroLivePill.tsx     "● Hoy · 8 partidos desde las 19:40 ›" → enlaza a #partidos
  HeroWordmark.tsx     <h1> con lead + accent (texto íntegro para lectores de pantalla/SEO)
  HeroTagline.tsx      frase en dos tonos (primera oración ink, resto ink-2)
  HeroStats.tsx        marcador de 3 columnas (equipos/jugadores/sedes); oculta ceros
  HeroCta.tsx          botón principal 58px + línea de cierre con reloj
  HeroLeagueRail.tsx   carrusel con snap (móvil) / lista vertical (lg)
  HeroLeagueCard.tsx   día grande, nombre, categoría · equipos; variante "inscripción abierta"
  HeroSearchBlock.tsx  título "¿Ya juegas aquí?" + el `search` recibido
  HeroInfoList.tsx     lista agrupada: Cómo llegar, Horario, Síguenos
```

- Todo Server Component salvo lo que ya sea client (el buscador). Sin hooks nuevos.
- Cada bloque se **omite por completo** si su dato es null/vacío: sin huecos, sin placeholders
  visibles (el `[Horario de atención]` del mockup es solo indicador de diseño).
- Caso sin CTA (`cta === null`): el bloque de búsqueda sube de jerarquía (botón de 58px, texto
  "Encuentra tu equipo") — caso C del tablero.
- Nombre: `<h1>` con `<span>` para el accent; `tier` elige la escala (`wordmark`, `wordmarkMd`,
  `wordmarkSm`). Nombre largo: la escala `sm` permite dos líneas.
- Píldora "hoy": respeta `prefers-reduced-motion` (el punto no pulsa).
- Colores solo por tokens (`brand`, `brand-ink`, `pitch`, `surface`, `line`, `ink*`); sin hex.
- Accesibilidad: píldora y botón con `focus-visible`; objetivos táctiles ≥44px; contraste AA del
  texto sobre el brillo (el brillo vive detrás, opacidad baja).

### Tipografía nueva (`typography-scales.ts`)

`SITE_TITLE_SIZES`: `wordmark` (84px móvil), `wordmarkMd` (64px), `wordmarkSm` (48px); valores de
escritorio a confirmar con el artboard laptop aprobado. Si `SITE_TITLE_SIZES.hero` queda sin uso,
eliminarlo. `STAT_SIZES`: tamaño de la cifra del marcador (≈34px). `STAT_SIZES.xl` (goles gigantes)
se queda para el Muro si lo usa.

## 6. Pasos (en orden, cada uno verificable)

1. `typography-scales.ts` + (si aplica) `globals.css`: brillo del hero y animación del punto
   (`@keyframes` con media query `prefers-reduced-motion`).
2. `HeroBackdrop`, `HeroWordmark`, `HeroTagline`, `HeroStats` + pruebas.
3. `HeroCta`, `HeroLivePill`, `HeroLeagueCard`, `HeroLeagueRail`, `HeroInfoList`, `HeroSearchBlock` + pruebas.
4. `OrgHero.tsx` compone en móvil. `OrgHomeSite.tsx`: sin cambios de orden de secciones.
5. i18n es/en: `site.hero.live.{today,next,idle}`, `tagline.generated`, `cta.{register,contact,deadline}`,
   `rail.{title,registrationOpen,teams,seeAll}` (es: «Inscripciones abiertas», «Ver todas»), `search.title`, `info.{directions,hours,follow}`,
   `verifiedShort`; eliminar las claves que dejen de usarse (`seasonGoals`, `activeLeagues`, `emptyBody`…)
   o moverlas al Muro. Los textos con plural usan ICU (`{count, plural, …}`); la lista de categorías y
   días usa `Intl.ListFormat` con el locale activo.
   5b. Retirar de `OrgHeroView.counts` lo que ya no se pinte (`seasonGoals`, `activeLeagues`) y de `map-org-hero.ts`
   si aplica; `isEmpty` sigue leyendo `counts.seasonGoals` del DTO de entities.
6. `ui/wall/OrgWallSection.tsx`: línea "{n} goles esta temporada" si `seasonGoals > 0`.
7. `OrgMatchesSection`/`SiteSection`: `id="partidos"` y `scroll-margin-top` por el header fijo.
8. Escritorio (solo con artboards aprobados): izquierda identidad + frase + CTA + buscador; derecha
   panel de ligas (lista vertical) + datos prácticos; píldora arriba a ancho completo.
9. Quitar `HeroPitchLines.tsx` y estilos huérfanos; actualizar `docs/ORG-SITE-IMPLEMENTATION-PLAN.md` §8.1.
10. Revisión visual en emulador móvil (390px y 360px) y escritorio (1280px).

## 7. Pruebas

- `HeroStats`: oculta ceros; con todo en cero no renderiza el bloque.
- `HeroCta`: `register` con y sin línea de cierre; `contact`; `null` no renderiza; `target=_blank` y `rel=noopener`.
- `HeroLeagueRail`: orden recibido, abierta destacada, enlace "Ver todas" solo con `hasMore`.
- `HeroWordmark`: el texto accesible es el nombre completo aunque se parta en dos spans.
- `HeroInfoList`: cada fila solo con su dato; sin datos no renderiza.
- Regresión: `OrgHero` con casos A–D de `HeroEstados` (snapshot de estructura, no de estilos).

## 8. Criterios de aceptación

- [ ] A 390px, sin scroll, se ven nombre, frase, cifras y el CTA principal (o el buscador si no hay CTA).
- [ ] Un solo CTA primario a la vez; ninguna cifra en 0; ningún dato inventado.
- [ ] Org sin contacto: el hero queda limpio (sin filas ni botones vacíos).
- [ ] Org con 12 ligas: 4 en el carrusel/panel + «Ver todas»; con 4 o menos, sin enlace.
- [ ] Nombre de 40 caracteres no rompe el layout (2 líneas, sin desborde horizontal).
- [ ] El dropdown del buscador no se recorta.
- [ ] Con `prefers-reduced-motion`, el punto no pulsa.
- [ ] Org en prueba y sin partidos: píldora "Temporada por arrancar" o "Próxima jornada", nunca "0 partidos".
- [ ] es y en completos; sin hex en el diff.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.
- [ ] Commit: `feat(org-site): nuevo hero del home (H2)`.

## 9. Verificar antes de programar (no confirmado al escribir esta spec)

1. `GlobalSearch` acepta `className`/variante para el campo de 54px; si no, agregar una prop de
   estilo en su propio slice (cambio mínimo, no importar de otra feature desde org-site).
2. Que el header público (`OrgShellHeader`) ya muestre logo y nombre; si no, el logo vuelve al hero.
3. Cómo se llama hoy el texto de "inscripción abierta" en las tarjetas de ligas: reutilizar la clave si existe.
4. `SiteSection` admite `id`.

## 10. Fuera de alcance / siguiente

Aplicar el mismo lenguaje visual al resto de secciones del home; versión del hero en `/ligas`.
