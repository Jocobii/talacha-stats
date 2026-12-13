# Prompt para IA de diseño — Rediseño del sitio público de la organización (subdominio)

> Copiar/pegar este prompt en la IA de diseño (Figma AI, v0, Claude Design, etc.).
> Basado en el código actual de `src/app/[locale]/(public)/org/[slug]/`,
> `entities/organization/queries.ts` y `src/db/schema.ts` (dic 2026).
> **Regla de oro:** el mockup solo usa datos que HOY existen en la base de datos.
> La sección §7 lista lo que NO existe y no debe aparecer.
> **Dic 2026:** el home ya está implementado según este prompt. La §8 agrega el
> módulo comercial (rentas, inscripciones, patrocinadores, servicios) como
> **extensión**; detalle funcional y de datos en `docs/ORG-SITE-SERVICIOS.md`.

---

## PROMPT (copiar desde aquí)

Diseña el **sitio público de una organización de ligas de fútbol amateur** para
TalachaStats, una plataforma mexicana de gestión de ligas cuyo norte es que el
jugador presuma sus números y que el organizador tenga su liga "en serio", con
presencia digital profesional. Cada organización tiene su propio subdominio
(ej. `fut7-nueva-tijuana.talachastats.com`) y debe sentirse como **su propio
universo**: el sitio de un club/liga, no una pantalla de la app de TalachaStats.
Todo el texto en **español de México**, tono deportivo, cercano, con orgullo
de barrio ("¿Quién es el rey de la ciudad?").

El sitio lo visitan tres públicos, en este orden de prioridad:

1. **Jugadores** — quieren ver sus goles, su equipo, cuándo juegan y si están sancionados.
2. **Aficionados / público** — resultados, quién va líder, qué se juega hoy.
3. **Prospectos** — equipos que quieren inscribirse o gente que quiere conocer la
   organización: qué ligas hay, qué días, en qué canchas, con qué reglas.

Entrega estos frames:

- **A.** Home del subdominio — **mobile (390px)** y **desktop (1440px)**. Es el frame principal.
- **B.** Página de una liga (`/liga-martes-fut7-nueva-tijuana`) — mobile y desktop.
- **C.** Página de Reglamento — mobile.
- **D.** Estados vacíos del home (organización recién creada) — mobile.

---

### 1. Sistema visual

Dark theme **tematizable por organización**. La estructura y las superficies son
fijas; el **color primario, el acento y la tipografía de títulos cambian por
organización**. Diseña con el preset por defecto y muestra en un frame extra
cómo se ve el mismo home con otro preset (ej. "Azul rey" o "Rojinegro").

**Tokens base (fijos):**

- Fondos: app `#0a0a0a`; tarjeta `#141414`; elevada `#1e1e1e`; input/hover `#262626`.
- Bordes: `#2a2a2a` default, `#353535` hover/activo.
- Texto: principal `#f5f5f5`; secundario `#999999`; deshabilitado `#555555`.
- Semáforo: rojo `#f87171` (rojas, sanciones, derrota), azul `#60a5fa`, ámbar `#fbbf24` (amarillas, posición #1–#4 del muro).

**Tokens de la organización (variables):**

- `--org-primary` → default verde `#00e676` (links activos, cifras grandes, CTA).
- `--org-accent` → default ámbar `#fbbf24` (rankings, destacados, "Ver ranking").
- Superficie de marca `#111814`, tinta `#f0f4f2`.
- Presets disponibles: Azul rey, Rojinegro, Verde selva, Dorado y negro, Morado neón,
  Naranja fuego, Celeste, Tinto, Rosa fucsia, Turquesa, Marino y oro.

**Tipografía:** títulos y cifras en condensada deportiva (default **Barlow
Condensed**); cuerpo en **Space Grotesk**. La org puede cambiar la de títulos a:
"Marcador" (condensada alta tipo marcador de estadio), "Moderna" (geométrica,
club europeo) o "Slab" (serif robusta, prensa deportiva).

**Estilo:** radios 10–14px, sombras sutiles, mucho contraste en cifras
(los números son los protagonistas: goles, puntos, marcadores). Inspiración:
apps de marcadores (OneFootball, FotMob, SofaScore) + sitio de club profesional.
Evita que todo sean cajas grises iguales: usa jerarquía, una pieza "héroe" por
bloque y el color de la org con intención.

---

### 2. Shell (header + footer) — aplica a todas las páginas

**Header:** logo de la org (cuadrado; si no hay logo, inicial sobre fondo con
borde `--org-primary`) + nombre de la org. Nav: **Home · Ligas · Ranking ·
Jornadas · Reglamento**. "Análisis" se queda con badge **PRONTO** deshabilitado.
En mobile: hamburguesa con menú desplegable bajo el header.

**Footer:** "Powered by **TalachaStats**" (discreto), link "Ver todas las ligas
de la ciudad", botón de compartir (copia el link del subdominio).

---

### 3. Frame A — Home del subdominio (orden de bloques)

#### A1. Hero de la organización

- Logo grande, nombre de la org, ciudad ("Tijuana") y badge **"Organización
  verificada"** (✓) si está verificada.
- **Franja de cifras** (4–5 stats grandes con label pequeño):
  `1 liga activa · 12 equipos · 168 jugadores · 214 goles esta temporada · 2 canchas`.
- **Buscador universal** integrado al hero: placeholder "Busca equipos, ligas,
  jugadores, canchas…". Al escribir muestra resultados agrupados por tipo:
  Equipos, Ligas, Jugadores, Sancionados, Canchas.
- Fondo: degradado/textura usando `--org-primary` y `--org-accent` sobre `#0a0a0a`
  (no hay imagen de portada; el hero debe verse premium solo con color, logo y
  tipografía — ej. patrón de líneas de cancha, glow del color de la org).

#### A2. Partidos — tabs "Hoy · Próximos · Resultados"

- Tab por defecto: "Hoy" si hay partidos hoy; si no, "Próximos". **Nunca** un
  bloque enorme que solo diga "No hay partidos hoy".
- Tarjeta de partido: nombre de la liga (pequeño), equipo local vs visitante
  (escudo genérico con color + iniciales, ver §6), y según el caso:
  - Próximo: fecha + hora ("Mar 9 dic · 19:40") + cancha ("Cancha Pípila").
  - Resultado: marcador grande `3 – 2`, ganador resaltado; si fue por default
    mostrar `3 – 0` con etiqueta **"W.O."**.
- Carrusel horizontal en mobile; grid de 3 en desktop. Link "Ver todas las jornadas →".

#### A3. Historias de la jornada (carrusel tipo stories)

Tarjetas verticales listas para screenshot/compartir. Cada una tiene:
`eyebrow` (ej. "Liga Martes · J5"), `tag` opcional, `headline`, `stat` gigante
y `context`. Ejemplos con datos reales:

- Goleador: eyebrow "Liga Martes · J5", headline "Abraham Salinas manda en el goleo", stat "14", context "goles en la temporada".
- Líder: headline "Tigres del Valle, líder", stat "13 pts", context "en 5 jornadas".
- Ritmo: headline "Lluvia de goles", stat "4.3", context "goles por partido".
- Progreso: headline "La temporada avanza", stat "J5", context "Apertura 2025".

#### A4. Muro de la fama — Top goleadores

- Top 5 de toda la organización. El **#1 destacado** (tarjeta grande, corona/
  medalla, color `--org-accent`); #2–#5 en tarjetas menores.
- Cada tarjeta: posición, foto (si no hay: iniciales sobre el color del equipo),
  nombre, goles (cifra grande `--org-primary`), equipo.
- Datos: #1 Abraham Salinas 14 – Tigres del Valle · #2 Daniel Martínez 14 –
  Santos del Norte · #3 Carlos Mendoza 12 – Unidos FC · #4 Luis Castillo 12 –
  Deportivo Azteca · #5 Jorge Ramírez 11 – Real Otay.
- CTA: "¿Quién es el rey de la ciudad? **Ver ranking global →**".

#### A5. Ligas activas — tarjetas ricas

Una tarjeta por liga (diseña con 1 liga y otra variante con 3 ligas en grid).
Contenido de cada tarjeta:

- Nombre ("Liga Martes — Fut7 Nueva Tijuana"), chips: categoría ("Libre"),
  día ("Martes"), temporada ("Apertura 2025").
- "Jornada 5" + chip de estado, uno de: **Fase regular** · **Liguilla en curso**
  · **Inscripciones abiertas** (hasta la jornada X) · **Finalizada**.
- Mini-resumen: 🏆 Líder "Tigres del Valle · 13 pts" · ⚽ Goleador "Abraham
  Salinas · 14" · 👥 "12 equipos".
- Acciones: **Tabla · Goleo · Jornada** (links a los tabs de la liga).

#### A6. Canchas

Una tarjeta por cancha (informativa; **no hay reservas en línea ni precios**):

- Nombre ("Cancha Pípila"), dirección ("Blvd. Pípila 1234, Nueva Tijuana"),
  "3 canchas" (capacidad), color identificador de la cancha como acento.
- "Aquí se juega:" lista de ligas con día y horario: "Liga Martes · Martes 19:40–22:10".
- Sin foto: usar ilustración/patrón de cancha con el color de la cancha.

#### A7. Reglamento en corto

Fila de "fichas" con ícono + cifra (datos reales de configuración):
`Victoria 3 pts` · `Empate 1 pt` · `5 amarillas = 1 fecha` · `Roja directa = 1 fecha`
· `Azul = expulsión temporal 5 min` · `Refuerzos: sin límite`.
Link "Ver reglamento completo →".

#### A8. Cierre

Banda de cierre con el nombre de la org y CTA a "Ver ligas" / compartir el sitio.
(Ver §8.6: con el módulo comercial activo este bloque se convierte en "Juega con nosotros".)

---

### 4. Frame B — Página de liga

- **Encabezado de liga:** nombre, chips (categoría, día, temporada), "Jornada 5",
  chip de estado (igual que A5), líder y goleador, botón **Compartir**.
- **Tabs:** Tabla · Goleadores · Jornada · Liguilla · Sancionados.
- **Tabla** (frame principal): Pos, Equipo (escudo+nombre), PJ, G, E, P, GF, GC,
  DG, Pts. Las posiciones se agrupan por **zonas de clasificación** con color y
  nombre (ej. "Liguilla" posiciones 1–8 en verde, "Copa" 9–12 en azul): barra
  lateral de color + leyenda. En mobile: columnas Pos, Equipo, PJ, DG, Pts con
  scroll horizontal para el resto.
- **Goleadores:** ranking con buscador, posición, jugador, equipo, goles; top 3 destacado.
- **Jornada:** selector de jornada (J1…J5), lista de partidos con hora, cancha y
  marcador; partidos de recuperación con etiqueta "Recuperación".
- **Liguilla:** bracket de eliminación directa (cuartos → semis → final, más
  partido por 3er lugar), con equipos que pasan "por bye" marcados.
- **Sancionados:** lista sobria (no amarillista): jugador, equipo, motivo
  ("Acumulación de amarillas", "Roja directa"), "Cumplidas 1 de 2 fechas".

### 5. Frame C — Reglamento (mobile)

Página con el reglamento de la organización: sistema de puntos, **criterios de
desempate en orden** (1. Puntos, 2. Enfrentamiento directo, 3. Diferencia de
goles, 4. Goles a favor), tarjetas (amarillas que suspenden, fechas por roja,
significado de la azul), límite de refuerzos. Formato de "reglas" con íconos,
claro y escaneable.

### 6. Reglas de componentes y datos (crítico)

- **Los equipos NO tienen escudo/logo.** Solo tienen un color. Diseña un
  **escudo genérico** (forma de escudo o círculo) con el color del equipo y sus
  iniciales ("TV" para Tigres del Valle). Debe verse bien con cualquier color.
- **Jugadores:** la foto es opcional y casi siempre falta → avatar con iniciales.
- **Nombres largos** son la norma ("Liga Martes — Fut7 Nueva Tijuana",
  "Daniel Martínez Hernández", "Santos del Norte FC"): define truncado con "…"
  en tarjetas angostas y 2 líneas en tarjetas grandes.
- **Hora y cancha de un partido son opcionales** (algunas ligas no usan el
  módulo de sorteo): la tarjeta debe verse completa solo con fecha y equipos.
- **Organización en prueba:** banner ámbar discreto arriba del contenido:
  "Esta organización está en periodo de prueba — sus datos aún no aparecen en
  rankings de la ciudad."
- Todo bloque necesita **estado vacío** propio, compacto y con tono positivo
  (frame D): sin partidos ("La primera jornada está por arrancar"), sin goles
  ("Aún no hay goles — el primero se lleva la corona"), sin ligas, sin canchas
  (el bloque se oculta).
- Las cifras usan la tipografía de títulos de la org, grandes y en `--org-primary`.

### 7. NO incluir (estos datos no existen hoy)

- ❌ Foto/imagen de portada de la org, descripción o "acerca de".
- ❌ Link a Facebook Live, noticias, galería de fotos/videos.
- ❌ Pago en línea de cualquier tipo.
- ⚙️ Teléfono/WhatsApp/redes, fotos y mapa de canchas, precios y rentas,
  inscripciones y patrocinadores **ya no se excluyen**: se diseñan **solo** en
  los frames de la §8, como módulos opcionales. No los agregues a los frames A–D.
- ❌ MVP del partido, asistencias destacadas, "héroe de la jornada".
- ❌ Estadísticas por jugador más allá de goles y tarjetas.

Si el diseño necesita uno de estos espacios para verse completo, **déjalo como
slot opcional claramente marcado** ("v2 — requiere dato nuevo"), nunca con
datos inventados en el frame principal.

### 8. Módulo comercial — extensión del sitio (v2)

**Contexto para la IA:** los frames A–D ya están construidos y aprobados.
**No los rediseñes.** Diseña solo las piezas nuevas de esta sección y muestra
cómo se insertan en el home existente. Todo módulo es **opcional por
organización**: si la org no lo configuró, la pieza no se renderiza y el home
queda exactamente como hoy. Mismo sistema visual (§1), mismo ritmo vertical
(40px móvil / 72px desktop), mismos componentes de tarjeta.

Entrega estos frames adicionales:

- **E.** Home con el módulo comercial activo — mobile y desktop, marcando con
  anotaciones **solo lo que cambió** respecto al frame A.
- **F.** `/canchas` (mobile y desktop) y la ficha `/canchas/pipila` (mobile).
- **G.** `/inscripciones` — mobile.
- **H.** `/anunciate` (patrocinadores + kit de medios) — mobile y desktop.
- **I.** Formularios de solicitud (renta, inscripción, patrocinio) como bottom
  sheet en mobile, con su estado de éxito ("¡Listo! Te contactamos por WhatsApp").

#### 8.1 Header y navegación

- Nav: **Home · Ligas · Ranking · Canchas · Reglamento**. "Análisis" sale del
  nav principal.
- Desktop: **un botón CTA** (relleno `--org-primary`) a la derecha del nav, con
  texto contextual: "Inscríbete" / "Renta tu cancha" / "Contáctanos".
- Menú móvil: grupo "Servicios" (Canchas, Inscripciones, Anúnciate, Servicios).

#### 8.2 Cambios en bloques existentes (mínimos, anotados)

- **A1 Hero:** como máximo **una** pill "Inscripciones abiertas · Liga Martes →"
  bajo la franja de cifras. Nada más.
- **A3 Historias:** renglón al pie "Presentado por [logo] Refaccionaria López".
  **Las tarjetas mantienen su alto actual**: el renglón ocupa un slot fijo que
  queda vacío si no hay patrocinador.
- **A4 Muro de la fama:** "presentado por X" pequeño, en el renglón del título.
- **A5 Ligas:** con estado "Inscripciones abiertas", la fila de acciones suma
  "Inscribir equipo" (botón relleno) sin romper la alineación al final de la tarjeta.
- **A6 Canchas:** "desde $600/h", chips de amenidades en **un renglón**
  (Luz · Estacionamiento · Vestidores · +2) y botón "Ver horarios".

#### 8.3 Nueva sección: franja de patrocinadores (entre A7 y A8)

- Título pequeño "Nos respaldan" + logos en fila (carrusel en mobile).
- Logos en **contenedor neutro** (chip claro, o logo monocromo sobre `#141414`)
  para que no choquen con el color de la org. Alto máximo ~72px.
- Oro más grande que Plata/Bronce. Link al final: "¿Quieres anunciarte aquí? →".
- Datos: "Refaccionaria López" (Oro), "Tacos El Güero" (Plata),
  "Deportes Otay" (Plata), "Purificadora Agua Clara" (Bronce).

#### 8.4 Botón flotante de WhatsApp

- Abajo a la derecha, 56px, respeta el safe-area. No debe tapar los carruseles
  de partidos/historias (muestra el scroll con el botón encima). Se oculta con
  el menú móvil abierto.

#### 8.5 Frames F–H

- **F `/canchas`:** tarjeta por cancha con foto (o patrón con el color de la
  cancha), superficie, amenidades, precio por hora, "Aquí se juega" (ya existe)
  y botón "Solicitar renta". Bloque de paquetes: Horario fijo semanal · Torneo
  de empresa · Cumpleaños/evento. **Ficha** `/canchas/pipila`: mapa + "Cómo
  llegar", grilla de horarios de la semana con slots **Libre / Ocupado / Apartado**
  (sin nombres de quien rentó) y CTA fijo abajo en mobile.
- **G `/inscripciones`:** tarjeta por torneo: nombre, categoría, día, "Inicia
  el 12 ene", costo "$800 por equipo", barra de cupo "8 de 12 equipos · quedan
  4", cuenta regresiva a la fecha límite, botón "Inscribir equipo". Estado
  "Cupo lleno → Únete a la lista de espera".
- **H `/anunciate`:** hero "Tu marca frente a 168 jugadores cada semana", **kit
  de medios** con cifras grandes (jugadores, equipos, partidos/semana, visitas
  del mes, historias compartidas), mockups de dónde aparece la marca
  (franja, historia, muro, imagen para WhatsApp), paquetes Oro/Plata/Bronce y
  formulario.

#### 8.6 Cierre "Juega con nosotros" (reemplaza A8 cuando hay módulos activos)

Banda con el nombre de la org y **hasta 3 tarjetas CTA**: Inscribe tu equipo ·
Renta una cancha · Anúnciate. Solo aparecen las de módulos activos; con ninguno,
se ve el cierre actual (A8).

#### 8.7 Reglas

- No inventes testimonios ni reseñas en el frame principal; si los usas,
  márcalos como slot opcional "requiere dato de la org".
- Ningún precio ni pago con tarjeta en línea: todas las solicitudes terminan en
  "Te contactamos por WhatsApp".
- Las solicitudes nunca muestran datos de otros clientes (la grilla de horarios
  solo dice Libre/Ocupado).

## PROMPT (fin)
