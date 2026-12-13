# Análisis pre-partido — contrato de datos para diseñar la UI

Fuente de verdad: `src/entities/narrator/model.ts` (tipo `NarratorAnalysis`).
La página `/{liga}/analisis` es un Server Component que recibe el objeto ya calculado
(no hay endpoint JSON público: `GET /api/narrator` se retiró). Si el diseño necesita
consumirlo desde un cliente, se puede agregar un endpoint con el mismo shape.

## Estados de la página (`AnalysisPageView`)

| `kind`   | Cuándo                             | Datos                                                                                  |
| -------- | ---------------------------------- | -------------------------------------------------------------------------------------- |
| `empty`  | La liga no existe / no tiene datos | —                                                                                      |
| `select` | Faltan equipos o hay error         | `teams: {id, name}[]`, `teamA`, `teamB`, `notice: "sameTeam" \| "invalidTeam" \| null` |
| `report` | Dos equipos válidos                | `teams`, `teamA`, `teamB` (ids) y `analysis: NarratorAnalysis`                         |

Los nombres (liga, equipos, jugadores) ya vienen en Title Case.

## `NarratorAnalysis` (reporte)

```jsonc
{
	"league": { "id": "…", "name": "Liga Domingo — Novofut", "season": "Temporada 1" },
	"lastMatchday": 4, // number | null — última jornada con partidos contados
	"teamA": {/* TeamAnalysis */},
	"teamB": {/* TeamAnalysis */},
	"winProbability": { "aWinPct": 46, "drawPct": 22, "bWinPct": 32, "method": "weighted_record" },
	"headToHead": {
		"total": 1,
		"aWins": 1,
		"draws": 0,
		"bWins": 0,
		"lastMatch": { "date": "2026-11-08", "aGoals": 3, "bGoals": 1, "result": "A ganó" }, // null si no se han enfrentado
	},
	"positionSimulator": {
		"teamA": { "currentPoints": 12, "currentPosition": 1, "ifWin": 1, "ifDraw": 1, "ifLoss": 2 },
		"teamB": { "currentPoints": 9, "currentPosition": 4, "ifWin": 2, "ifDraw": 4, "ifLoss": 5 },
	},
	"matchPrediction": {
		"expectedGoalsA": 2.1,
		"expectedGoalsB": 1.4,
		"expectedTotal": 3.5,
		"totalLabel": "abierto", // "cerrado" (<3.5) | "abierto" (3.5–5.5) | "festival" (>5.5)
		"likelyScoreA": 2,
		"likelyScoreB": 1,
		"bothTeamsToScore": true,
		"offensiveEdge": "A",
		"defensiveEdge": "equal", // "A" | "B" | "equal"
		"hasData": true, // false → no mostrar predicción (algún equipo sin partidos)
	},
	"narratorBullets": ["🏆 En la tabla: …", "⚽ …", "🟨 …", "🟥 X llega sin Y (suspendido)."], // textos listos, con emoji, en español
	"funFacts": ["…"], // máximo 6, textos listos
}
```

Notas:

- `winProbability`: los tres porcentajes suman 100. `method` = `"weighted_record"` o `"sin_datos"` (probabilidad genérica 38/24/38 o 40/20/40: mostrar con aviso de pocos datos).
- `positionSimulator.*.ifWin/ifDraw/ifLoss` y `currentPosition` pueden ser `null`.
- `headToHead.lastMatch.date` es la fecha del partido (string); `result` es "A ganó" | "Empate" | "B ganó" (A = `teamA`).
- `matchPrediction.hasData === false` trae valores en cero: ocultar el bloque.

## `TeamAnalysis` (teamA / teamB)

```jsonc
{
	"team": { "id": "…", "name": "Deportivo Azteca" },
	"position": 1, // number | null
	"record": { "wins": 4, "draws": 0, "losses": 1, "played": 5 },
	"points": 12,
	"goalsFor": 14,
	"goalsAgainst": 6,
	"goalDiff": 8,
	"avgGoalsFor": 2.8,
	"avgGoalsAgainst": 1.2, // por partido
	"last5": ["W", "W", "L", "W", "W"], // el índice 0 es el partido MÁS RECIENTE; "W" | "D" | "L"; 0–5 elementos
	"currentStreak": { "type": "W", "count": 2 }, // null si la racha es < 2
	"attackRank": 2,
	"defenseRank": 1, // number | null, posición entre `totalTeams`
	"totalTeams": 12,
	"roster": [/* RosterPlayer[] — ordenado por contribuciones (goles+asistencias) desc */],
	"topScorer": {/* RosterPlayer */}, // null si nadie tiene goles; excluye suspendidos
	"topAssist": {/* RosterPlayer */}, // null si nadie tiene asistencias
	"topContributor": {/* RosterPlayer */},
	"topScoringThreats": [/* RosterPlayer[] — máx. 3, con goles > 0, sin suspendidos */],
	"cardRisk": [
		// jugadores a 1 amarilla de suspensión (o a 2 si nadie está a 1)
		{
			"player": "Juan Pérez",
			"yellowsInCycle": 4,
			"threshold": 5,
			"redCards": 0,
			"note": "4 de 5 amarillas — 1 más = suspensión",
		},
	],
	"suspended": [/* RosterPlayer[] con `suspension` — NO juegan este partido */],
}
```

## `RosterPlayer`

```jsonc
{
	"playerId": "…",
	"fullName": "Erick Mendoza Núñez",
	"goals": 11,
	"assists": 3,
	"contributions": 14, // contributions = goles + asistencias
	"yellowCards": 4,
	"redCards": 0,
	"matchesPlayed": 5,
	"goalsPerMatch": 2.2,
	"dangerRating": "ALTO", // "ALTO" (>1 gol/partido o ≥8 goles) | "MEDIO" (≥0.5 o ≥4) | "BAJO"
	"yellowsInCycle": 4, // amarillas que aún no han generado sanción
	"yellowsToSuspension": 1, // number | null (null si la liga no acumula amarillas)
	"suspension": null, // o { "reason": "yellow_accumulation" | "red_card" | "manual", "label": "Roja directa" }
}
```

## Qué NO hay en el reporte

- Color de equipo, logo y foto de jugador: no vienen en el análisis. El sitio pinta escudos con `TeamShield`
  (`teamId`, `name`, `color`); aquí tendrías `team.id` y `team.name`, pero **no el color**. Si el diseño lo
  necesita, hay que agregar `color` a `TeamAnalysis.team` (cambio chico). El color de marca sale del tema de la org.
- Alias de jugador: se quitó, solo hay `fullName`.
- Estadísticas de partidos importados de Excel: excluidas a propósito.
- Los textos de `narratorBullets`/`funFacts` están en español y con emoji (sin i18n todavía).

## Parámetros de la página

`/{liga}/analisis?a={teamIdA}&b={teamIdB}` — ids de equipo; sin ellos muestra el selector.
Exports: `/api/narrator/export?format=pdf|png&org={orgSlug}&league={leagueSlug}&a=…&b=…`.
