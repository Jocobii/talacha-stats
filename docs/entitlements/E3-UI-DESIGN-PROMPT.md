# Brief de diseño — Sección "Módulos" del owner (TalachaStats)

> Para la IA de diseño. Objetivo: proponer una UI clara, escaneable y bonita para que **el dueño de la
> plataforma (owner)** active y desactive módulos por organización. Ya existe una versión funcional
> básica (listas con badges y botones); queremos algo mejor sin cambiar cómo funciona.

---

## 1. Contexto del producto

**TalachaStats** es una plataforma para ligas amateur de fútbol en México (Tijuana primero). Cada
**organización** (una liga o empresa que organiza torneos) tiene su propio sitio público en un
subdominio (`/org/[slug]`) con tabla, ranking, reglamento, canchas y ligas. Los organizadores
administran todo desde un panel `/admin`.

**Modelo de negocio:** se cobra por equipo por torneo y **nunca** por capturar datos (registro de
jugadores, cédulas, tabla). Lo que sí se puede vender aparte son **módulos de presencia digital** en el
sitio de la liga: contacto y WhatsApp, catálogo de servicios, renta de canchas, etc.

**Roles:**

- **Owner** (una sola persona: el dueño de la plataforma). Ve todas las organizaciones.
- **Organizer** (administra una organización). **No ve esta pantalla ni sabe que existe.**

## 2. Qué problema resuelve esta pantalla

El owner necesita decidir **qué módulos puede usar cada organización**: dárselos de piloto, de prueba
con fecha de fin, o quitárselos. Hoy no hay paquetes ni cobro automático; el owner decide a mano
(acuerdos comerciales, pilotos, trials).

Después de esta pantalla, activar un módulo para una liga debe tomar **menos de 10 segundos** y sin
tocar SQL.

## 3. Dónde vive

Ruta: `/admin/organizations/[id]` (ficha de una organización, vista del owner).

La ficha ya tiene arriba: logo/nombre/ciudad, y debajo un bloque con **Miembros** y **Ligas**
(no se rediseñan). La sección **"Módulos"** va **debajo de ese bloque**, ancho completo, solo si el
usuario es owner. Está dentro del shell de admin existente (sidebar a la izquierda, contenido a la
derecha).

## 4. Conceptos que la UI debe comunicar

| Concepto                    | Qué significa para el owner                                                                                                                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Módulo (addon)**          | Algo que se puede conceder a una org. Arranca **apagado** para todas. Hoy hay 3; llegarán más (pueden ser 10–20).                                                                                                    |
| **Incluido siempre (core)** | 12 funciones base que **nunca** se pueden quitar. Se muestran solo como información, sin acciones.                                                                                                                   |
| **Conceder**                | Prender un módulo para esa org, con origen, vencimiento opcional y nota.                                                                                                                                             |
| **Quitar**                  | Borrar la concesión: el módulo vuelve a "apagado". Es lo normal al terminar un piloto. Los datos de la liga no se borran.                                                                                            |
| **Revocar**                 | Acción avanzada para excepciones cuando existan paquetes (fase futura). Hoy se ve igual que quitar. Debe verse **secundaria y discreta**.                                                                            |
| **Dependencias**            | Algunos módulos requieren otros (ej. "Catálogo de servicios" requiere "WhatsApp y contacto"). Si se concede sin su requisito, queda **Bloqueado** y la UI avisa qué falta. No se concede en cascada automáticamente. |

## 5. Estados de cada módulo (todos deben tener diseño)

| Estado         | Cuándo                                          | Tono sugerido               |
| -------------- | ----------------------------------------------- | --------------------------- |
| **Activo**     | Concedido, vigente y con dependencias cubiertas | marca / verde               |
| **Programado** | Concedido, pero empieza en una fecha futura     | neutro                      |
| **Vencido**    | Concedido, pero su fecha de fin ya pasó         | ámbar                       |
| **Revocado**   | Excepción explícita                             | rojo                        |
| **Bloqueado**  | Concedido pero falta un módulo requerido        | ámbar + aviso "Requiere: …" |
| **Apagado**    | Sin concesión (estado inicial de todos)         | neutro, bajo énfasis        |

Datos que puede mostrar cada módulo (todos ya existen):
`label`, `description` (una línea), `category` (Gestión · Contenido · Sitio público),
`status`, `source` (Manual · Piloto · Prueba), `endsAtLabel` ("vence 31 ene 2027"), `note`
(texto libre, máx. 280), `missingDependencies` (lista de nombres).

## 6. Flujos de interacción

1. **Conceder**: botón en un módulo apagado → modal con 3 campos: _Origen_ (Manual / Piloto / Prueba),
   _Vence el_ (fecha opcional; vacío = no vence), _Nota_ (opcional, ej. "Piloto acordado en reunión").
   Guardar → toast de éxito → la fila cambia de estado.
2. **Editar**: mismo modal precargado con los valores actuales.
3. **Quitar**: confirmación ("La liga deja de ver este módulo. Sus datos no se borran.") → vuelve a Apagado.
4. **Revocar** (secundario): confirmación que explica que sirve para excepciones sobre paquetes.
5. Después de cada acción la página se recarga desde el servidor (`router.refresh()`); no hay estado
   optimista ni caché en el cliente. Diseñar el estado "guardando" (botón en loading, fila atenuada).

Textos de apoyo ya definidos:

- Encabezado: **"Módulos"**.
- Subtítulo: "Lo que concedas aquí se aplica de inmediato en la siguiente carga de página."
- Bloque plegable: **"Incluido siempre"** con la lista de funciones base.
- Aviso de dependencia: "Requiere: WhatsApp y contacto en el sitio".

## 7. Datos de ejemplo para maquetar

**Módulos (addons) hoy:**

- _WhatsApp y contacto en el sitio_ (Sitio público) — "Datos de contacto, botón flotante de WhatsApp y CTA en el header."
- _Catálogo de servicios_ (Sitio público, requiere WhatsApp) — "Página /servicios y servicios destacados en el cierre del home."
- _Renta de canchas en el sitio_ (Sitio público, requiere WhatsApp) — "Precio, amenidades y botón de renta por WhatsApp en las canchas."

**Incluido siempre (12):** Registro de jugadores (CURP) · Cédulas de partido · Tabla, goleo y perfiles ·
Liguilla · Sorteo y calendario · Canchas y horarios · Sanciones · Credenciales de jugador · Sitio público
de la organización · Identidad visual · Historias e imágenes para compartir · Análisis del narrador.

**Escenario de prueba sugerido:** WhatsApp _Activo_ (Piloto, sin vencimiento, nota "Piloto Novofut") ·
Servicios _Vencido_ (Prueba, "vence 31 ene 2027") · Renta de canchas _Bloqueado_ o _Apagado_.

## 8. Alcance: qué SÍ diseñar

- La sección completa (desktop y móvil/tablet; el admin se usa también en celular).
- Cada estado de la sección 5, el modal de conceder/editar y los dos diálogos de confirmación.
- Estados vacíos y de carga/guardando.
- Jerarquía para que escale a 15–20 módulos (agrupación por categoría, densidad, posible búsqueda
  o filtro por estado **solo si no complica**).
- Accesibilidad: contraste (tema oscuro), foco visible, no depender solo del color para el estado,
  tamaños táctiles.

## 9. Alcance: qué NO diseñar (omitir)

- **Nada que vea el organizer.** Esta pantalla es solo owner.
- **Paquetes/planes, precios, cobro, Stripe, límites numéricos.** Llegan en fases posteriores. Solo
  deja espacio razonable para que un día el origen pueda ser "Paquete" y un módulo apagado pueda
  mostrarse "Disponible en Pro" — **sin diseñarlo ahora**.
- **Historial de cambios (auditoría).** Se guarda en base de datos pero no se muestra todavía.
- **Edición masiva / "aplicar a todas las orgs".** Es por organización, uno a uno.
- **Gestión de permisos de usuarios** (roles, miembros). Es otra capa y otra pantalla.
- **Rediseñar el resto de la ficha** (logo, miembros, ligas) ni el shell/sidebar del admin.
- Flujos de aprobación, notificaciones por correo, vista previa del sitio de la liga.

## 10. Restricciones técnicas (para que lo diseñado sea construible)

- **Stack:** Next.js + React, TypeScript, Tailwind. Íconos: `lucide-react`. Idioma: español (México).
- **Tema oscuro** del admin. Tokens existentes: `bg-surface`, `bg-surface-2`, `border-line`,
  `text-ink` / `text-ink-2` / `text-ink-3`, `brand`, `brand-ink`, `pitch`, ámbar y rojo para
  advertencia/peligro.
- **Componentes base que ya existen y deben reutilizarse:** `Button` (primary, secondary, ghost,
  danger; sm/md/lg; con estado `loading`), `Badge` (neutral, brand, warn, danger), `Field`, `Input`,
  `Select`, `Modal`, `ConfirmDialog`, `Section`. Si propones algo nuevo, que se pueda armar con ellos.
- Los componentes deben ser **chicos** (cada archivo ≤ 150 líneas): piensa en piezas —
  `Panel`, `Row`, `Form`, `StatusBadge`— no en una pantalla monolítica.
- Formulario sin librerías de formularios: 3 campos (select, input de fecha, input de texto).
- Sin estado en el cliente más allá del modal abierto; los datos vienen del servidor.
- Ninguna acción nueva: solo **Conceder, Editar, Quitar, Revocar**. No inventes endpoints ni campos.

## 11. Qué entregar

1. Propuesta visual de la sección (desktop + móvil) con los 6 estados visibles a la vez.
2. Modal de conceder/editar y los dos diálogos de confirmación.
3. Estados: vacío, guardando, error de red (toast), módulo bloqueado con aviso.
4. Breve justificación de las decisiones de jerarquía y cómo escala a muchos módulos.
5. Lista de componentes/piezas sugeridas y qué tokens usa cada una.
6. Cualquier duda o supuesto que hayas hecho (sepáralos al final).
