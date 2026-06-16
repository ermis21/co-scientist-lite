// =============================================================================
// CO-SCIENTIST — MULTI-AXIS VARIANT (template)
// -----------------------------------------------------------------------------
// Use this when the job is "optimize EVERY part of a system into one coherent
// plan." You fan divergent theorizers across N independent design AXES (+ a few
// wildcard / out-of-scope scouts), push each axis through its OWN independent
// generate -> rank -> evolve pipeline (no false barriers between axes), then
// barrier into multi-framing SYNTHESIS and a META-REVIEW judge that resolves
// cross-axis conflicts and emits the final plan.
//
// Faithful to Google's AI co-scientist: Generation -> Reflection -> Ranking
// (Elo scientific-debate) -> Evolution -> Meta-review.
//
// HOW TO USE: replace every  <<< ... >>>  placeholder. Read the comments — they
// explain the load-bearing Workflow-API patterns. Plain JS only (no TS types).
// Date.now()/Math.random()/argless new Date() THROW here — never call them.
// =============================================================================

// -----------------------------------------------------------------------------
// meta MUST be a PURE LITERAL (no variables, calls, or spreads). Every phase()
// title and every agent({phase}) string below MUST exactly match a title here.
// -----------------------------------------------------------------------------
export const meta = {
  name: '<<< project-slug >>>-coscientist-multiaxis',
  description: '<<< one line: optimize every axis of SYSTEM into one complete plan >>>',
  phases: [
    { title: 'Generate', detail: 'Divergent theorizers fan out across all design axes + wildcards' },
    { title: 'Reflect', detail: 'Adversarial reviewer runs an Elo scientific-debate per axis' },
    { title: 'Evolve', detail: 'Evolution agent hardens the winner, grafts loser ideas, pushes further' },
    { title: 'Synthesize', detail: 'Multi-framing synthesizers assemble end-to-end plans' },
    { title: 'Meta-review', detail: 'Judge resolves cross-axis conflicts and emits the complete plan' },
  ],
}

// -----------------------------------------------------------------------------
// BRIEF — dense, project-specific grounding injected into EVERY agent so the
// fan-out is consistent. State: the goal, the hard constraints/invariants, what
// is LOCKED vs OPEN, and which real docs to Read for depth. Be concrete and
// quantitative on the hard numbers (budgets, limits, correctness invariants).
// -----------------------------------------------------------------------------
const BRIEF = `
PROJECT: <<< what the system is, in 2-3 sentences. Repo/docs to Read for full detail. >>>

CORE / GOAL: <<< the one thing being optimized; the hard success criterion. >>>

HARD CONSTRAINTS (state them as numbers/invariants the tournament must respect):
- <<< constraint 1, e.g. a budget, a latency/VRAM ceiling, a correctness invariant >>>
- <<< constraint 2 >>>

LOCKED DECISIONS (do not re-litigate the core, but strict improvements are welcome):
- <<< locked decision 1 >>>

OPEN QUESTIONS this round must resolve:
- <<< open q1 >>>
`.trim()

// -----------------------------------------------------------------------------
// ADHD — divergent-thinking directive injected into every GENERATOR/EVOLVER to
// force lateral ideas + reasoning-by-analogy. Keep generators divergent; keep
// judges precise (do NOT inject this into the reflect/rank judge).
// -----------------------------------------------------------------------------
const ADHD = `
THINKING MODE — DIVERGENT/ADHD. You are a theorizer, not a checklist-walker.
- Jump fast between related ideas; lead with the surprising connection, then justify it.
- Reason by ANALOGY: map this onto another domain (distributed systems, evolution,
  economics, compilers, control theory, immune systems...), borrow its structure, map
  back. Name the pattern ("this is basically X-but-Y", "same shape as Z").
- Produce genuinely DIVERGENT proposals, not three flavors of one idea.
- Think OUTSIDE the stated scope; question assumptions; steal from recent research.
- Be precise/linear ONLY where the constraint is hard (the numbers/correctness). Diverge everywhere else.
- Converge: end with the single thread worth pulling.
`.trim()

// -----------------------------------------------------------------------------
// AXES — each becomes an independent generate->rank->evolve pipeline. Make them
// genuinely distinct parts of the system. `docs` points the agent at real files
// to Read for depth. `focus` is the sharp question that axis must answer.
// -----------------------------------------------------------------------------
const AXES = [
  { key: '<<< axis1-key >>>', title: '<<< Axis 1 title >>>',
    docs: '<<< docs/paths relevant to this axis >>>',
    focus: '<<< the sharp, specific question this axis must resolve, with the relevant constraints >>>' },
  { key: '<<< axis2-key >>>', title: '<<< Axis 2 title >>>',
    docs: '<<< ... >>>',
    focus: '<<< ... >>>' },
  // <<< add the rest of the system's axes >>>
]

// WILDCARDS — out-of-scope scouts. Keep at least: (1) a novel-paradigm scout that
// looks BEYOND the docs, and (2) a red-team scout (how does the whole plan fail?
// + the single highest-leverage thing nobody considered). They run through the
// same pipeline as real axes.
const WILDCARDS = [
  { key: 'wild-paradigm', title: 'WILDCARD: novel paradigms the docs never considered',
    docs: 'all relevant docs, but explicitly look BEYOND them',
    focus: '<<< steal from frontier research / other domains; which could be grafted on for a step-change, and how? >>>' },
  { key: 'wild-redteam', title: 'WILDCARD: red-team + highest-leverage blind spot',
    docs: 'all relevant docs',
    focus: 'Two jobs. (1) RED-TEAM: how does this whole plan most plausibly FAIL? (2) OPPORTUNITY: the single highest-leverage thing nobody has considered. Surface the unknown unknowns.' },
]

// -----------------------------------------------------------------------------
// SCHEMAS — force structured output so downstream stages get clean OBJECTS, not
// prose to parse. additionalProperties:false + required on every object.
// -----------------------------------------------------------------------------
const PROPOSAL_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['axis', 'proposals', 'most_out_of_box', 'recommendation'],
  properties: {
    axis: { type: 'string' },
    proposals: {
      type: 'array', minItems: 2, maxItems: 4,
      items: {
        type: 'object', additionalProperties: false,
        required: ['name', 'thesis', 'how_it_works', 'why_better', 'analogy', 'novelty_0_10', 'risks', 'cost_impact', 'depends_on'],
        properties: {
          name: { type: 'string' },
          thesis: { type: 'string' },
          how_it_works: { type: 'string' },
          why_better: { type: 'string' },
          analogy: { type: 'string' },
          novelty_0_10: { type: 'number' },
          risks: { type: 'string' },
          cost_impact: { type: 'string' },       // <<< rename to your hard constraint (vram_impact, $/unit, latency...) >>>
          depends_on: { type: 'string' },
        },
      },
    },
    most_out_of_box: { type: 'string' },
    recommendation: { type: 'string' },
  },
}

const REVIEW_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['axis', 'ranked', 'winner', 'debate_summary', 'cross_axis_conflicts', 'verdict'],
  properties: {
    axis: { type: 'string' },
    ranked: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['name', 'elo_0_100', 'strengths', 'kill_shots', 'fixable'],
        properties: {
          name: { type: 'string' },
          elo_0_100: { type: 'number' },
          strengths: { type: 'string' },
          kill_shots: { type: 'string' },
          fixable: { type: 'boolean' },
        },
      },
    },
    winner: { type: 'string' },
    debate_summary: { type: 'string' },
    cross_axis_conflicts: { type: 'array', items: { type: 'string' } },
    verdict: { type: 'string' },
  },
}

const EVOLVE_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['axis', 'decision', 'spec', 'rationale', 'grafted_from_losers', 'pushed_further', 'residual_risks', 'open_items', 'confidence_0_10'],
  properties: {
    axis: { type: 'string' },
    decision: { type: 'string' },
    spec: { type: 'string' },
    rationale: { type: 'string' },
    grafted_from_losers: { type: 'string' },
    pushed_further: { type: 'string' },
    residual_risks: { type: 'string' },
    open_items: { type: 'array', items: { type: 'string' } },
    confidence_0_10: { type: 'number' },
  },
}

const SYNTH_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['framing', 'consistency_check', 'plan_markdown', 'remaining_unknowns'],
  properties: {
    framing: { type: 'string' },
    consistency_check: {
      type: 'object', additionalProperties: false,
      required: ['constraints_ok', 'cost_estimate', 'conflicts_found'],
      properties: {
        constraints_ok: { type: 'boolean' },   // <<< does it respect every hard constraint in BRIEF? >>>
        cost_estimate: { type: 'string' },
        conflicts_found: { type: 'array', items: { type: 'string' } },
      },
    },
    plan_markdown: { type: 'string' },
    remaining_unknowns: { type: 'array', items: { type: 'string' } },
  },
}

const META_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['research_overview', 'decision_table', 'final_plan_markdown', 'open_questions_remaining', 'next_steps'],
  properties: {
    research_overview: { type: 'string' },
    decision_table: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['axis', 'decision', 'confidence_0_10'],
        properties: { axis: { type: 'string' }, decision: { type: 'string' }, confidence_0_10: { type: 'number' } },
      },
    },
    final_plan_markdown: { type: 'string' },
    open_questions_remaining: { type: 'array', items: { type: 'string' } },
    next_steps: { type: 'array', items: { type: 'string' } },
  },
}

// =============================================================================
// PHASES 1-3: per-axis pipeline  generate -> rank(debate) -> evolve.
// Each axis is INDEPENDENT => pipeline() (NO false barrier between stages).
// Each stage receives (prev, originalAxis, index). Guard nulls + .filter(Boolean).
// =============================================================================
const ALL = [...AXES, ...WILDCARDS]
log(`Co-scientist multi-axis: ${ALL.length} axes (${AXES.length} core + ${WILDCARDS.length} wildcard) through generate->rank->evolve, then synthesize.`)

const evolved = await pipeline(
  ALL,

  // STAGE 1 — GENERATE (divergent theorizer)
  (axis) => agent(
    `${ADHD}\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== YOUR AXIS ===\n${axis.title}\nFocus: ${axis.focus}\nRead for depth: ${axis.docs}. You MAY read more of the repo if it helps.\n\nProduce 2-4 GENUINELY DIVERGENT proposals optimizing this axis to its limit, each grounded in the real constraints. For each: an analogy that unlocks it, a novelty score, honest risks, and impact on the hard constraint. Then name the most out-of-box idea and your single recommendation. Be concrete and quantitative where the constraint is hard.`,
    { label: `gen:${axis.key}`, phase: 'Generate', schema: PROPOSAL_SCHEMA, effort: 'high' }
  ),

  // STAGE 2 — REFLECT + RANK (adversarial Elo scientific-debate). Judge = precise, NO ADHD.
  (gen, axis) => {
    if (!gen) return null
    return agent(
      `You are the REFLECTION + RANKING agent in a co-scientist pipeline (faithful to Google's AI co-scientist: scientific-debate Elo tournament).\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== AXIS ===\n${axis.title} — ${axis.focus}\n\n=== PROPOSALS TO JUDGE ===\n${JSON.stringify(gen, null, 2)}\n\nRun a rigorous adversarial tournament. For EACH proposal: assign an Elo-style score 0-100, list real strengths and the KILL-SHOTS (where it breaks against the hard constraints), and whether the kill-shots are fixable. Pick a winner. Summarize the decisive debate. Flag any conflicts this axis's winner creates with OTHER axes. Be skeptical and exact; do not reward novelty that ignores constraints.`,
      { label: `rank:${axis.key}`, phase: 'Reflect', schema: REVIEW_SCHEMA, effort: 'medium' }
    )
  },

  // STAGE 3 — EVOLVE (harden winner, graft loser ideas, push further)
  (review, axis) => {
    if (!review) return null
    return agent(
      `${ADHD}\n\nYou are the EVOLUTION agent in a co-scientist pipeline.\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== AXIS ===\n${axis.title} — ${axis.focus}\n\n=== TOURNAMENT RESULT (winner + ranking + critique) ===\n${JSON.stringify(review, null, 2)}\n\nEvolve the winning proposal into a FINAL, hardened decision for this axis: (1) fix the kill-shots the reviewer found; (2) GRAFT the best surviving ideas from the losing proposals; (3) PUSH IT FURTHER — one out-of-box extension that makes it stronger without breaking constraints; (4) state residual risks and open items honestly. Output a crisp decision + an implementable spec. Keep all constraint/correctness claims exact.`,
      { label: `evolve:${axis.key}`, phase: 'Evolve', schema: EVOLVE_SCHEMA, effort: 'high' }
    )
  },
)

const finalAxes = evolved.filter(Boolean)
log(`Evolved ${finalAxes.length}/${ALL.length} axes. Synthesizing end-to-end plans.`)

// =============================================================================
// PHASE 4: SYNTHESIZE — BARRIER (each synthesizer needs ALL evolved axes).
// Several distinct FRAMINGS compete; each assembles a coherent end-to-end plan.
// =============================================================================
const FRAMINGS = [
  { key: 'min-risk',       desc: '<<< MINIMUM-RISK framing: bias toward the most de-risked, fastest-to-ship choices >>>' },
  { key: 'max-capability', desc: '<<< MAX-CAPABILITY framing: bias toward the strongest result within (or just beyond) the envelope >>>' },
  { key: 'most-novel',     desc: '<<< MOST-NOVEL framing: maximally incorporate surviving wildcard/cross-axis synergies while staying buildable >>>' },
]

const allAxesJson = JSON.stringify(finalAxes, null, 2)

const syntheses = (await parallel(FRAMINGS.map((f) => () => agent(
  `You are a SYNTHESIS agent in a co-scientist pipeline. Assemble ALL evolved per-axis decisions into ONE coherent, complete, end-to-end plan under a specific framing.\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== YOUR FRAMING ===\n${f.desc}\n\n=== ALL EVOLVED AXIS DECISIONS ===\n${allAxesJson}\n\nProduce a COMPLETE plan as markdown (plan_markdown) covering every axis. Run a strict CONSISTENCY CHECK against every hard constraint in the brief; give a cost estimate; list any unresolved conflicts. Pick decisively under your framing — do not hedge across options.`,
  { label: `synth:${f.key}`, phase: 'Synthesize', schema: SYNTH_SCHEMA, effort: 'high' }
))) ).filter(Boolean)

log(`Got ${syntheses.length}/${FRAMINGS.length} syntheses. Meta-review judging + merging.`)

// =============================================================================
// PHASE 5: META-REVIEW — one judge picks/merges the best synthesis into the
// final complete plan, adjudicating cross-axis conflicts and emitting the doc.
// =============================================================================
const metaReview = await agent(
  `You are the META-REVIEW agent — the final step of a co-scientist pipeline. You produce the DEFINITIVE complete plan.\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== EVOLVED PER-AXIS DECISIONS ===\n${allAxesJson}\n\n=== COMPETING SYNTHESES ===\n${JSON.stringify(syntheses, null, 2)}\n\nSynthesize the SINGLE best complete plan. Pick one framing as the spine and graft the strongest elements of the others — but the result MUST be internally consistent and respect every hard constraint. Where the syntheses disagree, ADJUDICATE explicitly and say why.\n\nDeliver:\n- research_overview: a tight narrative of the optimized system and the key tradeoffs.\n- decision_table: one row per axis with the locked decision + confidence.\n- final_plan_markdown: the COMPLETE, self-contained plan document body (markdown, no front-matter) — detailed enough to start building from, incl. a phased rollout sequence.\n- open_questions_remaining: only what genuinely cannot be resolved without the user or new data.\n- next_steps: concrete, ordered, actionable.\n\nBe decisive. This is the artifact the project will be built from.`,
  { label: 'meta-review', phase: 'Meta-review', schema: META_SCHEMA, effort: 'high' }
)

return metaReview
