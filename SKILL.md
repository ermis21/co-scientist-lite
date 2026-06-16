---
name: co-scientist-lite
description: >
  A lightweight, runnable adaptation of Google's AI co-scientist — a multi-agent
  design/research/decision pipeline (Generation → Reflection → Ranking tournament →
  Evolution → Meta-review) authored as a deterministic Workflow orchestration script.
  Use when the user says "co-scientist", "co-scientist-lite", "run a co-scientist
  round/pipeline", "multi-agent design tournament", "fan out theorizers", "optimize
  every part of a system into one plan", "re-decide X under competing criteria", or
  wants a rigorous tournament/Elo ranking over rival design options. Requires the
  Workflow orchestration tool.
---

# Co-scientist-lite

A co-scientist run fans out many agents over a hard design/research/decision problem,
then puts their ideas through an adversarial **tournament** and converges to one
defended verdict. It is a faithful adaptation of Google's AI co-scientist
(Generation → Reflection → **Ranking** → Evolution → Meta-review), implemented as a
deterministic multi-agent **Workflow** script that YOU author per problem.

**This skill teaches you to AUTHOR a fresh Workflow script tailored to the problem.**
It is NOT a fixed script. Start from a bundled template, gut the placeholders, and shape
the phases to the question. The templates are the skeleton; the value is in a sharp
brief, well-chosen contenders/axes, and clean schemas.

## When to use (and not)

Use it for: a high-stakes design with many interacting parts; re-deciding one big choice
under competing criteria; deep exploration where you want divergence + adversarial
pressure + a defended conclusion. The payoff is the *tournament* — many lenses arguing,
not one agent's first answer.

Do NOT use it for: trivial tasks, single-fact lookups, anything one agent answers well,
or work where you can't write a crisp brief. It spends a lot of agents (and tokens) —
overkill is real.

**Prerequisite:** the user must have opted into the `Workflow` / orchestration tool. If
it isn't available, say so and offer the lighter `Agent`-based fan-out instead.

## Pick a variant

| | **Multi-axis** (`templates/multi-axis.js`) | **Tournament** (`templates/tournament.js`) |
|---|---|---|
| Shape | Optimize **every part** of a system into one coherent plan | **Re-decide one big choice** among rival contenders |
| Unit | N independent design *axes* (+ wildcards) | 1 question, many *contenders* (+ wildcards) |
| Flow | per-axis `generate → Elo-debate-rank → evolve`, then barrier → multi-framing `synthesize` → meta-review | `recon → generate → round-robin dual-lens debates → twin-bracket standings → evolve finalists → championship → meta-verdict` |
| Centerpiece | breadth + cross-axis synthesis | the **ranking tournament** |
| Use when | "make all of system X coherent" | "should we still pick A, or B/C, under capability vs buildability?" |

The tournament variant is the one to reach for when the question is "which of these wins."
Make the ranking phase the centerpiece — see the design menu below.

## Phase anatomy (the co-scientist loop)

1. **(optional) Recon** — `general-purpose` agents do web research to ground the round in
   current facts. Output structured findings (schema) injected into every later prompt.
2. **Generate** — divergent theorizers each steelman one axis / contender. Seed diverse
   archetypes + ≥2 wildcards so the field isn't three flavors of one idea.
3. **Reflect + Rank** — adversarial scientific-debate matches. **This is the insight
   engine** — argue both sides hard, name the kill-shots, score, declare winners.
4. **Evolve** — harden the survivor: fix kill-shots, graft the best loser ideas, push one
   step further. A contender "earns its shot" at the final by evolving a mitigation.
5. **Meta-review** — one judge adjudicates conflicts and emits the single defended verdict
   + a self-contained markdown artifact to save.

## Tiered-tournament design menu (the ranking phase)

The ranking phase is where co-scientist earns its keep. Options, with tradeoffs:

- **Twin-bracket Pareto** *(tournament template's default)* — judge each round-robin match
  under **two independent lenses** (e.g. capability vs buildability); keep two Elo tables;
  finalists = **deduped union of top-K of each**. A capability monster that's weak on
  buildability still advances via its own bracket. Best when two criteria genuinely trade
  off and you don't want one to silently dominate.
- **Tiered Swiss + gauntlet** — cheaper than full round-robin for a big field: pair by
  current standing each tier (winners meet winners), then a final **gauntlet** where the
  leader defends against all comers. Scales to many contenders; less exhaustive coverage.
- **Multi-weighting Elo (no-extra-round trick)** — score every match once but have the
  statistician aggregate the SAME results under several weightings (capability-heavy,
  build-heavy, balanced). Extra standings tables for **zero extra agent calls**. Use to
  sanity-check that the winner is robust to how you weight criteria.
- **Capability-RR + red-team appeal** — a balanced round-robin picks a champion, then a
  dedicated red-team agent gets one "appeal" to kill it; if the kill-shot stands, promote
  the runner-up. Cheap insurance against a confident-but-fragile winner.

Mix freely: a common strong build is twin-bracket group stage → evolve finalists →
*balanced* championship round-robin (capability and buildability folded into one
integrated-value lens) → meta-verdict. That's exactly the tournament template.

## Authoring recipe

Open the chosen template and fill it in. The load-bearing pieces:

- **`meta` is a PURE LITERAL** at the top: `export const meta = {name, description, phases:[{title,detail}]}` — no variables, calls, or spreads. Every `phase()` / `agent({phase})` string MUST exactly match a `meta.phases[].title`.
- **`BRIEF` constant** — a dense, project-specific brief injected into EVERY agent for
  consistent grounding. State the goal, the hard constraints/invariants, the incumbent (if
  re-deciding), what's locked vs open. Point agents at real docs to `Read` for depth.
- **`ADHD` constant** — a divergent-thinking directive injected into every generator/evolver
  to force lateral ideas and reasoning-by-analogy. Keep generators divergent, judges precise.
- **Schemas** — give each stage a JSON Schema (`additionalProperties:false`, `required`,
  bounded `minItems/maxItems`) so downstream stages get clean objects, not prose to parse.
- **`pipeline()` by default; `parallel()` only for a true barrier.** `pipeline(items, s1, s2, …)`
  runs each item through all stages independently with NO barrier between stages — the right
  default for per-axis/per-contender multi-stage work; each stage receives `(prev, originalItem, index)`.
  Use a `parallel(thunks)` barrier ONLY when a stage needs ALL prior results: dedup/merge,
  tournament standings, synthesis, meta-review.
- **`.filter(Boolean)`** every batch result — `agent()` returns `null` if an agent dies, and
  `parallel`/`pipeline` propagate nulls. Guard `if (!prev) return null` inside pipeline stages.
- **Deterministic loops** — build round-robin pairs with plain `for` loops
  (`for i<n; for j=i+1<n`); never randomize. **`Date.now()` / `Math.random()` / argless
  `new Date()` THROW** in Workflow — vary by index, and pass any timestamp via the `args` global.
- **Name-matching fallback** — when re-selecting objects by a judge's name strings, exact-match
  first, then substring-match, then pad/take-all, so a slightly-reworded name never empties the roster (see the tournament template's finalist selection).
- **Web recon** uses `agentType:'general-purpose'` so agents get WebSearch/WebFetch. Set
  `effort:'high'` on generators/judges/meta; `'medium'` is fine for cheaper reflect passes.
- **Labels & phases** — give every `agent()` call a short `label` and the matching `phase`
  so the run is legible while it streams.

### Scale & limits
Concurrency caps at ~`min(16, cores-2)`; ≤4096 items per `parallel`/`pipeline` call; ≤1000
agents per run. A full tournament is `O(n²)` matches — keep the field ~6-8 contenders.

### Resume (a real feature, use it)
To add contenders/wildcards or tweak a late phase WITHOUT re-paying for an expensive early
phase (e.g. web recon): stop the run with `TaskStop`, then re-invoke Workflow with
`{scriptPath, resumeFromRunId:<id>}`. The unchanged prefix of `agent()` calls returns
**cached**; from the first changed/new call onward it runs live. Keep early phases stable and
edit later ones to exploit this.

## Writing strong agent prompts (prompt-craft for the templates)

Every `agent()` call IS a prompt — the run is only as good as the prompts inside it.
This guidance is sourced from the user's **context-engineering** skill
(github.com/ermis21/prompt-engennering-skill, Karpathy's method: *"the LLM is a CPU,
the context window is its RAM, you are the OS — fill the window with just the right
instructions, examples, tools and state, not a clever one-liner."*). Apply it to the
generator/judge/evolve/meta prompts you author:

- **Set the role + goal in the first line.** "You are the TOURNAMENT JUDGE running a
  scientific-debate match…" beats an unframed request. One clear role, no conflicting personas.
- **Curate context, don't dump it.** The `BRIEF` is *selected* high-signal grounding, not
  the whole repo — point agents at docs to `Read` for depth instead of pasting them. Too
  little → underspecified; too much → "lost in the middle." Pass distilled `JSON` of prior
  stages, never raw transcripts.
- **Be explicit and positive.** Say what TO do ("give HARD NUMBERS", "use the contender's
  EXACT name", "declare a winner + margin 0..1"), not just what to avoid. State the output
  contract in the prompt even though a schema also enforces it.
- **Show the shape, enforce with schema.** The JSON Schema is your "few-shot of the format" —
  `additionalProperties:false` + `required` + bounded `minItems/maxItems` makes the model
  produce a clean object, the single highest-leverage fix for inconsistent output.
- **Flow, not one-shot (this is the whole point).** A co-scientist run is flow-engineering at
  the orchestration level: generate → reflect/debate → evolve → meta. Don't ask one agent for
  the final answer; build it across stages, each critiquing the last. (Karpathy's AlphaCodium
  example: restructuring the same model into an iterative flow lifted pass@5 19%→44%.)
- **Decompose & isolate.** Each `agent()` gets its OWN fresh context window with only what it
  needs — that's why per-axis/per-contender fan-out beats one mega-prompt. Keep raw work in the
  sub-agent; return only the distilled structured result.
- **Put the load-bearing instruction at top AND bottom.** Recency + primacy both help; the
  middle is where instructions get lost. The templates open with role and close with the
  decisive ask ("Be decisive. This is the artifact the project will be built from.").
- **Drop the bravado.** No "you MUST or else", no threats, no "world's best" — that degrades
  modern Claude. Calm, specific, structured (headers / `=== SECTIONS ===` / schemas) wins.
- **Match thinking mode to the job.** Inject the `ADHD` divergent directive into
  generators/evolvers (you WANT lateral ideas); keep judges/statistician/meta precise and
  linear (do NOT inject it there). Don't bolt redundant "think step by step" onto reasoning models.

When in doubt, invoke the `context-engineering` skill directly to lint/iterate a prompt.

## Templates

- `templates/multi-axis.js` — optimize-every-part variant (distilled from a real run).
- `templates/tournament.js` — twin-bracket Pareto tournament variant (the centerpiece).

Both are valid runnable JS modulo filling the clearly-marked `<<< ... >>>` placeholders.
Read the whole template before editing — the comments explain each pattern.

## Steps to run one

1. Confirm Workflow is available; pick the variant.
2. Copy the template into the project (e.g. `.coscientist.js`), fill the BRIEF, ADHD,
   axes/contenders (incl. wildcards), lenses, schemas, top-K.
3. Sanity-check: `meta` is a pure literal; phase titles match; no `Date.now`/`Math.random`;
   `.filter(Boolean)` on every batch.
4. Invoke Workflow with the script path. Watch labels stream by phase.
5. Save the meta-review's markdown artifact (the verdict doc). If you want to extend the
   field, `TaskStop` + resume rather than starting over.
