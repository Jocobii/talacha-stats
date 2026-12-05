# Soporte para organizadores

> Estado: **implementado** (dic 2026, branch `feat/soporte-organizadores`).
> Fuente de verdad de reglas: `AGENTS.md` (FSD §3, UI §7.2a, feedback §7.2b, DTO §7.4, pruebas §20).

## 1. Problema

El panel admin no tenía un lugar para contactar a soporte. El único rastro era el aviso
de reglamento bloqueado (`features/tournament-rules/ui/ReglamentoScreen.tsx`), que decía
"contacta a soporte" sin enlace ni correo. Un organizador atorado no tenía a dónde ir.

**Por qué importa (norte, §1.5):** el organizador que se atora deja de capturar cédulas.
Sin cédulas no hay dato y sin dato no hay stats, identidad ni contenido. Soporte accesible
protege el flujo de captura.

## 2. Decisiones

| Tema                | Decisión                                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Mecanismo principal | **Formulario dentro de la app** en `/admin/soporte`. El correo sale del servidor vía Resend. |
| Respaldo            | Correo visible + botón copiar + `mailto:` prellenado, por si el envío falla.                 |
| Destino actual      | `adalbertojocobi@gmail.com` (temporal)                                                       |
| Destino final       | `support@talachastats.com`, cuando el ruteo de entrada en Cloudflare esté confirmado         |
| Cómo se cambia      | Variable de entorno `SUPPORT_EMAIL`. Cambiar destino = cambiar env, **sin tocar código**     |
| Remitente           | `support@<EMAIL_DOMAIN>` (`EMAIL_SENDERS.support` de `shared/lib/email.ts`)                  |
| Reply-To            | El correo del organizador: contestas el correo y le llega directo a él                       |
| Quién lo ve         | **Todos los roles** (`owner` y `organizer`)                                                  |
| Abuso               | Requiere sesión + máximo 5 envíos por usuario por hora (best-effort, ver §6)                 |

## 3. Flujo del organizador

```mermaid
flowchart TD
    A[Organizador en cualquier pantalla /admin/*] --> B{Punto de entrada}
    B -->|Sidebar: grupo Ayuda → Soporte| C[/admin/soporte]
    B -->|Menú de cuenta → Contactar soporte| C
    B -->|Enlace contextual, ej. reglamento bloqueado| C2["/admin/soporte?from=/admin/leagues/ID/reglamento&topic=reglamento"]
    C2 --> C
    C --> D[Server Component: sesión + organización + parseSupportParams]
    D --> E[SupportCard: checklist + formulario + respaldo]
    E -->|Elige tema, escribe mensaje, Enviar| F[POST /api/support]
    F --> G{Validaciones}
    G -->|Sin sesión| X1[401]
    G -->|Zod falla| X2[400 + mensaje]
    G -->|Rate limit| X3[429 + minutos de espera]
    G -->|OK| H[sendSupportRequest: arma correo con contexto]
    H --> I[Resend: from support@, to SUPPORT_EMAIL, replyTo organizador]
    I -->|Falla| X4[502]
    I -->|OK| J[notify.success + se limpia el mensaje]
    X2 & X3 & X4 --> K[notify.error con el mensaje del backend]
    E -->|Respaldo: Copiar correo o clic en el correo| L[Portapapeles / app de correo]
```

### 3.1 Puntos de entrada

1. **Sidebar** (`app/(shell)/admin/AdminShell.tsx`): grupo **"Ayuda"** al final de
   `navGroups`, fuera del bloque `isOwner`, con `Soporte` → `/admin/soporte` (ícono `LifeBuoy`).
2. **Menú de cuenta** (`AccountMenu`, mismo archivo): "Contactar soporte" arriba de "Cerrar sesión".
3. **Enlaces contextuales**: cualquier pantalla que diga "contacta a soporte" enlaza a
   `/admin/soporte?from=<ruta>&topic=<tema>`. Hoy: `ReglamentoScreen`.

Los tres llevan a la misma página. El tema llega preseleccionado y la pantalla de origen
viaja con el mensaje.

### 3.2 La página `/admin/soporte`

- `PageHeader`: "Soporte" — "¿Algo no funciona o tienes una duda? Escríbenos."
- `SupportCard`:
  - **Qué incluir**: liga y jornada, qué intentabas hacer, captura de pantalla.
  - **Formulario**: tema (catálogo cerrado) + mensaje (10–2000 caracteres, contador).
    Botón "Enviar mensaje" con spinner mientras envía.
  - Tiempo de respuesta esperado.
  - **Pie (respaldo)**: el correo como enlace `mailto:` prellenado + botón "Copiar".

### 3.3 El correo que recibe soporte

**Asunto** (mismo formato en el correo y en el `mailto:` de respaldo, `lib/support-subject.ts`):

```
[Soporte TalachaStats] <Nombre de la organización> — <tema>
```

**Cuerpo** (`supportRequestEmailHtml` en `shared/lib/email-templates.ts`, con la marca):
tema, mensaje, y la tabla de contexto: organización (nombre + id), usuario (nombre + correo),
id de usuario, rol, pantalla de origen y fecha.

**Todo lo que escribe el usuario se escapa** con `shared/lib/escape-html.ts` antes de
meterlo al HTML.

**Validación de `from`:** solo rutas que empiezan con `/admin` (no `//`), máximo 200
caracteres. Se valida dos veces: al leer la URL (`parseSupportParams`) y en el servidor al
recibir el formulario. Cualquier otro valor cae a `/admin/soporte`.

## 4. Arquitectura (FSD)

```
src/
├── shared/
│   ├── env.ts                       # + SUPPORT_EMAIL (opcional, valida formato al arrancar)
│   ├── lib/escape-html.ts           # nuevo, con prueba
│   ├── lib/email-templates.ts       # + supportRequestEmailHtml
│   └── ui/Textarea.tsx              # nuevo primitivo (gemelo de Input, compatible con RHF)
├── entities/support/                # contrato de la respuesta (§7.4): SupportRequestSent
├── features/support-contact/
│   ├── constants.ts                 # correo por default, temas, límites, rate limit, textos
│   ├── types.ts                     # SupportContext, SupportView, SupportTopicOption
│   ├── index.ts                     # barrel client-safe (NO exporta send-support-request)
│   ├── send-support-request.ts      # SOLO server: rate limit → org → arma → Resend
│   ├── lib/
│   │   ├── support-email.ts         # getSupportEmail(): env → fallback
│   │   ├── support-params.ts        # parseSupportParams (from, topic) con Zod
│   │   ├── support-subject.ts       # asunto común
│   │   ├── build-support-email.ts   # función pura: contexto → asunto + datos de plantilla
│   │   ├── build-support-mailto.ts  # función pura: mailto de respaldo
│   │   ├── map-support-view.ts      # → SupportView
│   │   └── support-rate-limit.ts    # limitador en memoria
│   ├── model/
│   │   ├── support-form-schema.ts   # Zod único: form (zodResolver) + route (safeParse)
│   │   ├── useSupportForm.ts        # RHF + mutación
│   │   ├── useSendSupportRequest.ts # TanStack Query + notify
│   │   └── useCopySupportEmail.ts   # portapapeles + notify
│   └── ui/
│       ├── SupportCard.tsx          # orquestador tonto
│       ├── SupportForm.tsx          # tema (Controller) + mensaje (register)
│       ├── SupportChecklist.tsx
│       └── SupportFallback.tsx      # correo + copiar + mailto
└── app/
    ├── api/support/route.ts         # POST, controlador delgado
    └── (shell)/admin/soporte/page.tsx
```

- `send-support-request.ts` importa `server-only` y no se re-exporta desde el barrel
  (regla del split barrel): el route lo importa por ruta directa.
- El formulario usa React Hook Form + `zodResolver` según §7.2 (es lo que usa el repo hoy).
  Ojo: §11 de `AGENTS.md` dice lo contrario ("No uses react-hook-form"); hay que corregir
  esa línea.
- El tema usa `Controller` porque `shared/ui/Select` no reenvía `ref`.

### 4.1 Configuración

```
# env.local.example
SUPPORT_EMAIL=adalbertojocobi@gmail.com
```

Si no está definida, `getSupportEmail()` usa `DEFAULT_SUPPORT_EMAIL` de `constants.ts`
(hoy el mismo Gmail). El envío además necesita `RESEND_API_KEY` y `EMAIL_DOMAIN`
(remitente `support@<dominio>`), que ya usa el registro.

## 5. Pruebas

| Archivo                                | Qué cubre                                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| `shared/lib/escape-html.test.ts`       | escape de caracteres, intento de inyección                                                    |
| `lib/build-support-mailto.test.ts`     | asunto/cuerpo, sin organización, `%20` en vez de `+`, acentos                                 |
| `lib/build-support-email.test.ts`      | asunto y datos de plantilla, sin organización                                                 |
| `lib/support-params.test.ts`           | `from` válido/externo/`//`/largo, tema fuera de catálogo, arreglos                            |
| `lib/support-email.test.ts`            | env, fallback, env vacía                                                                      |
| `lib/support-rate-limit.test.ts`       | límite, tiempo de espera, ventana, por usuario                                                |
| `lib/map-support-view.test.ts`         | ViewModel completo, sin organización                                                          |
| `model/support-form-schema.test.ts`    | mensaje corto/largo/solo espacios, tema inválido, trim                                        |
| `model/useSendSupportRequest.test.tsx` | POST + notify.success, error del backend + notify.error                                       |
| `model/useCopySupportEmail.test.ts`    | copiar, error del portapapeles, reset del estado                                              |
| `send-support-request.test.ts`         | destino, sender, Reply-To, escape, `from` externo, owner sin org, rate limit, falla de Resend |
| `ui/SupportForm.test.tsx`              | validación sin enviar, envío completo, limpia mensaje y conserva tema                         |
| `ui/SupportCard.test.tsx`              | tema preseleccionado, checklist, respaldo con mailto                                          |

## 6. Limitaciones conocidas

- **Rate limit en memoria:** vive por instancia del servidor. En serverless cada instancia
  cuenta por separado, así que el límite real puede ser mayor a 5/hora. Suficiente para
  frenar spam accidental de un usuario con sesión. Si hace falta algo estricto, moverlo a
  la BD o a un KV.
- **Sin historial:** los mensajes solo existen en el buzón. No hay tabla `support_requests`.

## 7. Migración a `support@talachastats.com`

1. Confirmar en Cloudflare Email Routing la regla `support@talachastats.com` → buzón real.
2. Mandar un correo de prueba y verificar que llega.
3. Cambiar `SUPPORT_EMAIL=support@talachastats.com` en producción. Sin deploy de código.
4. Cambiar `DEFAULT_SUPPORT_EMAIL` en `constants.ts` al correo de dominio y actualizar este doc.

## 8. Ideas futuras

- Tabla `support_requests` para historial y estado (abierto/resuelto), con migración según §15.
- Adjuntar captura de pantalla (hoy no hay pipeline de subida de archivos).
- Unificar los correos del sitio público (`/about` usa `talachastats@gmail.com`, `/demo`
  usa `adalbertojocobi@gmail.com`) con `SUPPORT_EMAIL`, o dejarlos como contacto comercial (`hello@`).
