# H1 — Datos y mappers del hero (sin cambio visual)

> Parte del rediseño del hero del home público (`docs/ORG-SITE-IMPLEMENTATION-PLAN.md` §8.1).
> Antes de programar, lee **AGENTS.md completo** y esta spec. Si algo aquí contradice
> AGENTS.md, AGENTS.md manda: detente y repórtalo. Referencia visual: tablero
> "Hero del home · propuesta" del canvas de diseño (artboards `HeroMovil`, `HeroLaptop`,
> `HeroEstados`). **H1 no cambia ningún píxel**: deja los datos listos para que H2 pinte.

## 1. Objetivo

Hoy el hero muestra nombre, ciudad y una cifra gigante de goles. No dice qué es la organización
ni qué puede hacer el visitante. El nuevo hero responde, en este orden: qué es esto → hay algo
para mí → qué hago → es serio → qué pasa hoy / cómo llegar. H1 prepara el `OrgHeroView` con
todo lo que esa lectura necesita, usando solo datos que ya existen en el schema.

## 2. Alcance

- **Incluye:** ampliar `OrgHeroView`; mappers puros con pruebas (frase descriptiva, nombre en
  dos tonos, filas de ligas, píldora "hoy", CTA, datos prácticos); loader de contacto único
  (reemplaza `loadRentalWhatsapp`); mover la cifra de goles al Muro de la Fama (solo dato);
  constantes; mensajes de WhatsApp prellenados.
- **No incluye:** componentes, estilos, i18n visible ni cambios en `globals.css` (todo H2); año de
  fundación (no existe en el schema ni se inventa); testimonios o datos falsos; calendario de canchas.

## 3. Contexto del código actual

| Qué                | Dónde                                                                                                                              | Nota                                                                                                                                |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Hero               | `features/org-site/ui/hero/*`, `lib/map-org-hero.ts` (+test)                                                                       | `OrgHeroView`: name, city, logoUrl, initial, isVerified, isTrial, isEmpty, `counts{activeLeagues,teams,players,venues,seasonGoals}` |
| Loader del home    | `lib/get-org-home-view.ts`                                                                                                         | un `Promise.all`; `getOrgHomeView(org, features, rentalMessageFor)`                                                                 |
| Número de WhatsApp | `lib/load-rental-whatsapp.ts`                                                                                                      | solo con `venueRentals` **y** `whatsappCta`; lee `findOrgContactByOrgId`                                                            |
| Contacto completo  | `entities/organization/contact-queries.ts` → `findOrgContactByOrgId`                                                               | fila entera de `organization_contact` (whatsapp, phone, email, redes, `mapsUrl`, `about`, `businessHours`)                          |
| CTA genérico       | `lib/map-whatsapp-cta.ts`, `shared/lib/whatsapp.ts` (`buildWhatsappUrl`)                                                           | número `52` + 10 dígitos; devuelve `{href}` o null                                                                                  |
| Ligas              | `lib/map-league-card.ts`; `OrgLeagueCardDto` ya trae `dayOfWeek`, `category`, `teamsCount`, `status`, `registrationCutoffMatchday` | `LeagueCardView` solo trae el día dentro de `chips` (texto)                                                                         |
| Estado de liga     | `entities/organization/lib/derive-league-site-status.ts`                                                                           | `registration_open` ya existe                                                                                                       |
| Partidos de hoy    | `lib/map-matches-section.ts` → `MatchesSectionView.today/upcoming`                                                                 | `UpcomingMatchView.timeLabel`, `dateLabel`                                                                                          |
| Constantes         | `constants.ts` (`ORG_SITE_LIMITS`, `DAY_LABELS`, `WEEKDAY_ORDER`, `LEAGUES_INDEX_HREF`)                                            |                                                                                                                                     |

## 4. Reglas de producto (decididas)

| Tema                | Decisión                                                                                                                                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frase               | `about` si la org lo capturó (≤280). Si no, se **genera** de datos reales: categorías distintas de sus ligas activas, ciudad, días y número de sedes. Sin ligas ni `about` → sin frase.                                                                         |
| Nombre en dos tonos | Sobre el nombre **crudo**: una sola palabra con frontera camelCase ("NovoFut") → "Novo" + "Fut". Varias palabras → la última va en color de marca. Una palabra sin frontera ("Tijuana", "FMF") → un solo tono. Nunca se inventa una partición.                  |
| Tamaño del nombre   | Por longitud (`HERO_NAME_TIERS` en constants): ≤8 / 9–14 / >14 caracteres → tres escalas; la última permite 2 líneas.                                                                                                                                           |
| Cifras              | Equipos, jugadores, sedes; **se oculta toda cifra en 0** (nunca "0 jugadores"). Los goles de temporada salen del hero y pasan al Muro de la Fama.                                                                                                               |
| Ligas del hero      | Primero las de `registration_open`; luego orden lunes→domingo (`WEEKDAY_ORDER`), empate por nombre. Máximo `ORG_SITE_LIMITS.heroLeagues` (4); si hay más, `hasMore` = true y la UI muestra «Ver todas» hacia `LEAGUES_INDEX_HREF`. Con 4 o menos no hay enlace. |
| Píldora "hoy"       | Con partidos hoy: cantidad + hora del primero. Sin partidos hoy y con próximos: "Próxima jornada" + fecha. Sin nada y `isEmpty`: "Temporada por arrancar". Si no aplica nada: null.                                                                             |
| CTA principal       | Solo con `site.whatsapp_cta` **y** número. Hay ≥1 liga en `registration_open` → `register`; si no → `contact`. Sin WhatsApp → `null` (el buscador pasa a ser lo principal, caso C del tablero de estados). Un solo CTA, nunca dos.                              |
| Mensaje `register`  | Exactamente 1 liga abierta → nombra la liga; ≥2 → mensaje genérico de inscripción. Nunca datos del visitante ni fechas inventadas.                                                                                                                              |
| Línea de cierre     | "{liga} recibe equipos hasta la jornada {n}" solo si hay **una** liga abierta con `cutoffMatchday`. Con varias, no se muestra (no se elige una al azar).                                                                                                        |
| Datos prácticos     | Cómo llegar (`mapsUrl`), horario (`businessHours`), redes. Cada fila existe solo si la org capturó el dato; sin ninguno → `info` null. Solo URLs `https:`.                                                                                                      |
| Privacidad          | Al cliente nunca viaja el número, teléfono ni email: solo `href` ya armado. Sin `site.whatsapp_cta`, ni se lee el número.                                                                                                                                       |
| Sin relleno         | Nada de "desde el año…", "miles de…", ni números que no estén en la BD.                                                                                                                                                                                         |

## 5. Arquitectura

```
page.tsx (server) ── messages{ rentalFor, register(league|null), contact }
  └─ getOrgHomeView(org, features, messages)
        ├─ loadSiteContact(orgId, features)  ← UNA consulta a organization_contact
        │     → { whatsapp: string|null (solo si whatsappCta), about, mapsUrl, businessHours, redes }
        ├─ rentals: features.venueRentals ? contact.whatsapp : null
        └─ mapOrgHero({ ...org, counts, leagueCards, matches, contact, features, messages })
```

- **Sin cambios en `entities/`**: `findOrgContactByOrgId` ya devuelve todo; la proyección a
  lo público vive en `features/org-site` (el número crudo no sale del loader, §19 AGENTS.md).
- Reemplaza `load-rental-whatsapp.ts` por `load-site-contact.ts` (server-only). Una sola lectura
  de contacto para hero **y** rentas; el gating por entitlement se conserva exacto.
- Firma nueva: `getOrgHomeView(org, features, messages: OrgHomeMessages)` con
  `OrgHomeMessages = { rentalFor(venue): string; registerFor(league: string | null): string; contact: string }`.

### Tipos nuevos (`types.ts`)

```ts
export type HeroNameView = { lead: string; accent: string | null; tier: "lg" | "md" | "sm" };
export type HeroTaglineView =
	| { kind: "about"; text: string }
	| { kind: "generated"; categories: string[]; days: DayOfWeek[]; city: string; venues: number };
export type HeroLeagueView = {
	id: string;
	name: string;
	href: string | null;
	day: DayOfWeek; // la UI saca "DOM" de DAY_SHORT_LABELS
	category: string | null;
	teamsCount: number;
	registrationOpen: boolean;
	cutoffMatchday: number | null;
};
export type HeroLiveView =
	| { kind: "today"; count: number; firstTimeLabel: string | null }
	| { kind: "next"; dateLabel: string; timeLabel: string | null }
	| { kind: "idle" };
export type HeroCtaView = {
	kind: "register" | "contact";
	href: string;
	deadline: { league: string; cutoffMatchday: number } | null;
};
export type HeroInfoView = {
	mapsHref: string | null;
	hours: string | null;
	socials: { kind: "instagram" | "facebook" | "tiktok"; href: string }[];
};
// OrgHeroView += wordmark, tagline, leagues, hasMoreLeagues, live, cta, info (solo se AGREGA:
// `name`, `initial` y `counts` se conservan porque la UI actual los lee; H2 retira de `counts`
// lo que deje de usarse). WallOfFameView += seasonGoals: number. OrgHomeMessages vive en types.ts.
```

`OrgHeroView.name` sigue siendo el nombre con título (para `alt`, `orgName` del cierre, SEO) y el
nuevo `wordmark: HeroNameView` lleva la partición. Los consumidores de `view.hero.name`
(`OrgClosingSection`) no se tocan. Las categorías de la frase generada salen en `titleCase`
(«Libre»); la UI las pasa a minúsculas al armar la oración.

## 6. Pasos (en orden, cada uno verificable)

1. `constants.ts`: `ORG_SITE_LIMITS.heroLeagues = 4`; `HERO_NAME_TIERS = { lg: 8, md: 14 }`;
   `DAY_SHORT_LABELS` (Record<DayOfWeek,string>: LUN…DOM, "DOM" etc., es) — duplicado intencional
   documentado como `DAY_LABELS`.
2. `types.ts`: tipos de arriba.
3. `lib/split-hero-name.ts` + prueba (NovoFut, Liga Norte, La Liga del Norte, Tijuana, FMF, nombre de 40 caracteres, acentos/ñ).
4. `lib/map-hero-leagues.ts` + prueba (orden, abiertas primero, límite, `hasMore`, sin día válido → se omite la liga).
5. `lib/map-hero-tagline.ts` + prueba (`about` con espacios → trim; vacío → generada; sin ligas → null; categorías repetidas y vacías).
6. `lib/map-hero-live.ts` + prueba (hoy / próximos / idle / null).
7. `lib/map-hero-cta.ts` + prueba (sin WhatsApp → null; 1 abierta; 2 abiertas; ninguna abierta → contact; link roto → null).
8. `lib/map-hero-info.ts` + prueba (solo https, sin datos → null, redes parciales).
9. `lib/load-site-contact.ts` + prueba (sin `whatsappCta` → `whatsapp` null y el resto sí; sin contacto → todo null). Eliminar `load-rental-whatsapp.ts` y ajustar sus importadores.
10. `map-org-hero.ts` compone todo; reescribir `map-org-hero.test.ts`; `map-wall-of-fame.ts` recibe `seasonGoals`.
11. `get-org-home-view.ts` + `OrgHomeMessages`; `app/[locale]/(public)/org/[slug]/page.tsx` pasa los tres mensajes (claves `org.hero.registerMessage`, `org.hero.registerMessageGeneric`, `org.whatsapp.message`; ver nota i18n).
12. `index.ts` exporta los tipos nuevos.

**Nota i18n:** las claves de mensaje de WhatsApp (es/en) se agregan en H1 porque el loader las
necesita; los textos visibles del hero llegan en H2.

## 7. Pruebas

Las de cada paso. Más: `get-org-home-view` no se prueba entero (toca BD); se prueba `mapOrgHero`
con el conjunto de casos A–D del tablero de estados (con "Acerca de", sin inscripciones,
sin WhatsApp, en prueba sin partidos hoy).

## 8. Criterios de aceptación

- [ ] El sitio se ve **idéntico** a hoy (H1 no toca UI; los componentes siguen leyendo lo que ya leían).
- [ ] El home hace UNA lectura de `organization_contact` (la de `loadSiteContact`); el layout hace la suya para el botón flotante, sin compartir caché.
- [ ] Sin `site.whatsapp_cta` el número no aparece en ningún ViewModel.
- [ ] `grep -rn "seasonGoals" src/features/org-site` solo en el Muro y en la lógica de `isEmpty`.
- [ ] `pnpm lint`, `pnpm typecheck` y `pnpm test` en verde.
- [ ] Checklist §12 de AGENTS.md revisado.
- [ ] Commit: `feat(org-site): datos del nuevo hero (H1)`.

## 9. Verificar antes de programar (no confirmado al escribir esta spec)

1. `getOrgMatchesToday` ordena por hora de inicio. Si no, ordenar en la query (el "desde las 19:40" depende de ello).
2. Formato real de `UpcomingMatchView.timeLabel` (24 h "19:40" vs "7:40 pm").
3. `organization_contact.businessHours` y `about`: ya se muestran públicamente en algún lado? Si F1 los marcó privados, esta spec los publica: confirmarlo con el dueño del producto.
4. Que `findOrgContactByOrgId` no se llame ya desde el layout para el CTA flotante con otra forma (si es así, evaluar compartir vía `cache()` de React).

## 10. Comandos después de aplicar H1

```
git rm src/features/org-site/lib/load-rental-whatsapp.ts   # lo reemplaza load-site-contact.ts
pnpm lint && pnpm typecheck && pnpm test
```

Errores de typecheck esperables: algún fixture o prueba que arme un `OrgHeroView` o `WallOfFameView`
a mano (ahora piden los campos nuevos) y cualquier otro llamador de `getOrgHomeView` (cambió la firma).

## 11. Fuera de alcance / siguiente

H2 (UI). Año de fundación: no se agrega; si algún día se quiere, es columna nueva + captura en admin.
