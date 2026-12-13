import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { makeScoutCacheKey, getCachedBlueprint, saveCachedBlueprint } from "./scoutCache";

// Bump this whenever you change the prompt or schema below.
// Old cached reports are then ignored and regenerated.
export const REPORT_VERSION = 1;

const TIERS = [
  "GENERATIONAL_SIGNATURE",
  "ELITE_RELIABLE",
  "AVERAGE_FUNCTIONAL",
  "CLEAR_LIMITATION",
] as const;

const ROLES = [
  "Advanced Playmaker",
  "Deep-Lying Playmaker",
  "Box-to-Box Midfielder",
  "Ball-Winning Midfielder",
  "Inside Forward",
  "Inverted Winger",
  "Traditional Winger",
  "Poacher",
  "Complete Forward",
  "Target Man",
  "False Nine",
  "Ball-Playing Defender",
  "Stopper",
  "Full-Back",
  "Wing-Back",
  "Sweeper Keeper",
  "Shot-Stopper",
] as const;

const TraitSchema = z.object({
  tier: z.enum(TIERS),
  note: z.string(),
});

export const ScoutReportSchema = z.object({
  peak_era: z.object({ club_or_country: z.string(), years: z.string() }),
  primary_position: z.string(),
  preferred_foot: z.enum(["Left", "Right", "Two-footed"]),
  weak_foot: TraitSchema,
  tactical_role: z.enum(ROLES),
  height_build: z.string(),
  physical: z.object({
    top_speed: TraitSchema,
    acceleration: TraitSchema,
    strength_and_balance: TraitSchema,
    aerial_presence: TraitSchema,
    stamina: TraitSchema,
  }),
  signature_weapon: z.object({ name: z.string(), description: z.string() }),
  technical: z.object({
    first_touch: TraitSchema,
    dribbling: TraitSchema,
    passing_and_vision: TraitSchema,
    chance_creation: TraitSchema,
    finishing: TraitSchema,
    defensive_work_and_duels: TraitSchema,
    tactical_iq_and_composure: TraitSchema,
  }),
  limitations: z.array(z.string()).length(3),
});

export type ScoutReport = z.infer<typeof ScoutReportSchema>;

const T = `{ "tier": "TIER", "note": "one short sentence" }`;

const SCOUT_JSON_PROMPT = `You are an elite, objective head of recruitment producing a standardized scouting dossier. Your output is parsed by software, so grade consistently.

RULES:
1. PEAK ERA LOCK: Evaluate the player only during their single most iconic, highest-performing 2-3 year peak. Give the exact club (or country) and years. Ignore early development and late-career decline.
2. ROLE LOCK: If the player played several roles, use only their most famous primary role at that peak. "tactical_role" MUST be exactly one of: ${ROLES.join(", ")}.
3. NO GAMING TERMS: Never mention EA FC, FIFA, ratings, stats, PlayStyles or numbers. Describe observable on-pitch behavior only.
4. TIERS, graded against the best players in top-flight world football:
- GENERATIONAL_SIGNATURE: top 1% in the world; defines their game.
- ELITE_RELIABLE: a major strength, executed consistently under pressure.
- AVERAGE_FUNCTIONAL: competent for top-flight football; neither a weapon nor a target.
- CLEAR_LIMITATION: a noticeable flaw that the player avoids or opponents target.
5. TIE-BREAK: if a trait sits between two tiers, choose the LOWER tier. Use GENERATIONAL_SIGNATURE for at most 2 traits in total.
6. NOTES: one short sentence of concrete behavior (body shape, habit, trigger), not general praise.
7. LIMITATIONS: exactly 3 well-documented flaws, consistent with the tiers.

Return ONLY a raw JSON object (no markdown, no commentary) with exactly this shape, where every "TIER" is one of ${TIERS.join(" | ")}:
{
  "peak_era": { "club_or_country": "string", "years": "YYYY-YYYY" },
  "primary_position": "string",
  "preferred_foot": "Left | Right | Two-footed",
  "weak_foot": ${T},
  "tactical_role": "one allowed role",
  "height_build": "string",
  "physical": {
    "top_speed": ${T},
    "acceleration": ${T},
    "strength_and_balance": ${T},
    "aerial_presence": ${T},
    "stamina": ${T}
  },
  "signature_weapon": { "name": "string", "description": "string" },
  "technical": {
    "first_touch": ${T},
    "dribbling": ${T},
    "passing_and_vision": ${T},
    "chance_creation": ${T},
    "finishing": ${T},
    "defensive_work_and_duels": ${T},
    "tactical_iq_and_composure": ${T}
  },
  "limitations": ["flaw 1", "flaw 2", "flaw 3"]
}`;

function normalizeIdentity(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

async function callScout(
  playerIdentity: string,
  model: string,
  onResponse?: (resp: any) => void
): Promise<ScoutReport> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const resp = await invokeLLM({
      model,
      temperature: 0,
      messages: [
        { role: "system", content: SCOUT_JSON_PROMPT },
        { role: "user", content: `Player Identity: ${playerIdentity}` },
      ],
    } as any);
    onResponse?.(resp);

    const raw = resp.choices[0]?.message?.content;
    const text = typeof raw === "string" ? raw : JSON.stringify(raw ?? "");
    const cleaned = text.trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
    try {
      const parsed = ScoutReportSchema.safeParse(JSON.parse(cleaned));
      if (parsed.success) return parsed.data;
    } catch {
      // bad JSON: fall through and retry once
    }
  }
  throw new Error("Stage 1 scout report failed validation");
}

function line(label: string, t: { tier: string; note: string }): string {
  return `- ${label}: ${t.tier} - ${t.note}`;
}

// Turns the validated report into the text that Stage 2 and the archetype picker read.
export function scoutReportToText(r: ScoutReport): string {
  return [
    `PEAK ERA: ${r.peak_era.club_or_country} (${r.peak_era.years})`,
    `POSITION: ${r.primary_position} | TACTICAL ROLE: ${r.tactical_role} | PREFERRED FOOT: ${r.preferred_foot}`,
    `BUILD: ${r.height_build}`,
    `SIGNATURE WEAPON: ${r.signature_weapon.name} - ${r.signature_weapon.description}`,
    "",
    "PHYSICAL:",
    line("Top speed", r.physical.top_speed),
    line("Acceleration", r.physical.acceleration),
    line("Strength and balance", r.physical.strength_and_balance),
    line("Aerial presence", r.physical.aerial_presence),
    line("Stamina", r.physical.stamina),
    "",
    "TECHNICAL AND MENTAL:",
    line("Weak foot", r.weak_foot),
    line("First touch", r.technical.first_touch),
    line("Dribbling", r.technical.dribbling),
    line("Passing and vision", r.technical.passing_and_vision),
    line("Chance creation", r.technical.chance_creation),
    line("Finishing", r.technical.finishing),
    line("Defensive work and duels", r.technical.defensive_work_and_duels),
    line("Tactical IQ and composure", r.technical.tactical_iq_and_composure),
    "",
    "NOTORIOUS LIMITATIONS:",
    ...r.limitations.map((l) => `- ${l}`),
  ].join("\n");
}

// Main entry point. Same player => same report for every user, cached by player only
// (not by height/weight/playstyle options), and always generated by the same model.
export async function getScoutBrief(
  playerIdentity: string,
  opts: { model: string; rescout?: boolean; onResponse?: (resp: any) => void }
): Promise<string> {
  const key = makeScoutCacheKey({
    playerIdentity: `scout-report-v${REPORT_VERSION}::${normalizeIdentity(playerIdentity)}`,
  } as any);

  if (!opts.rescout) {
    const cached = ScoutReportSchema.safeParse(await getCachedBlueprint(key));
    if (cached.success) return scoutReportToText(cached.data);
  }

  const report = await callScout(playerIdentity, opts.model, opts.onResponse);
  await saveCachedBlueprint(key, report as any);
  return scoutReportToText(report);
}
