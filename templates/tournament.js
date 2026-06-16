// =============================================================================
// CO-SCIENTIST — TOURNAMENT VARIANT  (twin-bracket Pareto)            [TEMPLATE]
// -----------------------------------------------------------------------------
// Use this when the job is "RE-DECIDE one big choice among rival contenders":
// one question, many contenders, and you want a rigorous tournament to pick the
// winner under TWO criteria that genuinely trade off (e.g. capability vs
// buildability, power vs cost, speed vs safety).
//
// FLOW:  recon (web research, optional)
//     -> generate (capability-MAX: seeded-diverse archetypes + SEVERAL wildcards)
//     -> group stage: round-robin scientific-debate matches, each judged under
//        TWO independent lenses (twin brackets)
//     -> standings: two Elo tables; finalists = deduped UNION of top-K of each
//     -> evolve each finalist (graft a mitigation so it can earn its shot)
//     -> championship: balanced round-robin among finalists (integrated lens)
//     -> meta-verdict: the single defended decision + a markdown artifact.
//
// THE PRINCIPLE: GENERATORS run capability-max (steelman the strongest option,
// treat immature tooling as RISK to flag, not a self-veto). The JUDGING layer
// does the balancing. Don't let generators pre-censor on buildability.
//
// HOW TO USE: replace every  <<< ... >>>  placeholder. Read the comments — they
// explain the load-bearing Workflow-API patterns. Plain JS only (no TS types).
// Date.now()/Math.random()/argless new Date() THROW here — never call them; vary
// by index and pass any timestamp through the `args` global instead.
//
// SCALE: a round-robin is O(n^2) matches. Keep the field ~6-8 contenders.
// Concurrency caps ~min(16, cores-2); <=4096 items/call; <=1000 agents/run.
// =============================================================================

// -----------------------------------------------------------------------------
// meta MUST be a PURE LITERAL (no variables, calls, or spreads). Every phase()
// title and every agent({phase}) string below MUST exactly match a title here.
// (Drop the 'Recon' phase if you don't need web research.)
// -----------------------------------------------------------------------------
export const meta = {
  name: '<<< project-slug >>>-coscientist-tournament',
  description: '<<< one line: re-decide THE QUESTION via a twin-bracket Pareto tournament under LENS-A vs LENS-B >>>',
  phases: [
    { title: 'Recon', detail: 'Web-research the current facts the tournament will argue from' },
    { title: 'Generate', detail: 'Capability-MAX theorizers each steelman one distinct contender' },
    { title: 'Group stage', detail: 'Round-robin dual-lens scientific debates -> two Elo brackets' },
    { title: 'Standings', detail: 'Twin-bracket standings -> top-K of each lens -> deduped Pareto finalists' },
    { title: 'Evolve finalists', detail: 'Each finalist hardens + grafts a mitigation (earns its shot)' },
    { title: 'Championship', detail: 'Balanced integrated-value round-robin among finalists' },
    { title: 'Meta-verdict', detail: 'Final standings + the defended verdict + a saveable artifact' },
  ],
}

// -----------------------------------------------------------------------------
// BRIEF — dense, project-specific grounding injected into EVERY agent so the
// whole tournament argues from the same facts. State: the QUESTION, the hard
// constraints/invariants every contender must satisfy or explicitly solve, the
// INCUMBENT to challenge (if re-deciding), and which real docs to Read for depth.
// Be concrete and quantitative on the hard numbers. (Context-engineering: this
// is the curated grounding context — high signal, not a dump.)
// -----------------------------------------------------------------------------
const BRIEF = `
PROJECT: <<< what the system is, in 2-3 sentences. Repo/docs to Read for full detail. >>>

THE QUESTION THIS ROUND DECIDES: <<< the single choice being re-decided, sharply stated. >>>

THE BINDING INVARIANT every contender MUST satisfy or explicitly solve:
<<< the hard correctness/budget invariant. State it as a number/rule. Contenders
that break it must show HOW they solve or bound the breakage — never hand-wave it. >>>

OTHER HARD CONSTRAINTS:
- <<< constraint 1 (budget, latency, VRAM, $/unit, a forbidden operation...) >>>
- <<< constraint 2 >>>

THE INCUMBENT TO CHALLENGE: <<< the current pick + WHY it currently wins. Make it
genuinely hard to beat — the defending champion gets steelmanned too. >>>

=== THE MANDATE FOR THIS ROUND (what triggered the re-decision) ===
<<< the user's pushback(s) / the new information that reopened the question. >>>

=== ENVELOPE RULES (generator discipline) ===
- GENERATORS ARE CAPABILITY-MAX: steelman the strongest contender; treat immature
  tooling as engineering RISK to flag + mitigate, NOT a self-imposed veto. The
  TOURNAMENT's <<< LENS-B (e.g. buildability) >>> lens does the balancing.
- <<< any other round-specific rule, e.g. "option X allowed only as a tiebreak". >>>
`.trim()

// -----------------------------------------------------------------------------
// ADHD — divergent-thinking directive injected into every GENERATOR/EVOLVER to
// force lateral ideas + reasoning-by-analogy + maximal steelmanning. Keep
// generators/evolvers divergent; keep JUDGES precise (do NOT inject this into
// the match-judge / standings / meta prompts).
// -----------------------------------------------------------------------------
const ADHD = `
THINKING MODE — DIVERGENT/ADHD + CAPABILITY-MAX. Chase associations; reason by
ANALOGY (map onto another domain, borrow its structure, map back); lead with the
surprising connection. Steelman your contender to its absolute strongest form —
assume the hard engineering gets solved and argue what it BUYS. Be precise/linear
only on the hard numbers (<<< the constraint math >>>). Name the pattern. Converge
to ONE crisp contender.
`.trim()

// =============================================================================
// PHASE 1 — RECON (web research; establishes the current facts the tournament
// argues from). OPTIONAL: delete this whole block (and the 'Recon' phase) if the
// question doesn't need live facts. agentType:'general-purpose' gives the agents
// WebSearch/WebFetch. This phase is the natural RESUME anchor: keep it stable and
// edit later phases so a resume returns this cached (see SKILL.md "Resume").
// =============================================================================
const RECON = [
  { key: '<<< topic1-key >>>', title: '<<< Recon topic 1 title >>>',
    focus: '<<< the specific question to research; demand HARD NUMBERS and "works today vs claimed". >>>' },
  { key: '<<< topic2-key >>>', title: '<<< Recon topic 2 title >>>',
    focus: '<<< ... >>>' },
  // <<< add the few facts the contenders will fight over >>>
]

const RECON_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['topic', 'key_findings', 'hard_numbers', 'implications', 'confidence_0_10', 'sources'],
  properties: {
    topic: { type: 'string' },
    key_findings: { type: 'array', items: { type: 'string' } },
    hard_numbers: { type: 'string' },
    implications: { type: 'string' },               // what this means for THE QUESTION
    confidence_0_10: { type: 'number' },
    sources: { type: 'array', items: { type: 'string' } },
  },
}

log('Co-scientist tournament — twin-bracket Pareto. Phase 1: web recon.')
const recon = (await parallel(RECON.map((r) => () => agent(
  `You are a RECON analyst grounding a co-scientist tournament in CURRENT facts. Use web search/fetch aggressively; also Read the project docs cited in the brief for framing. Be skeptical, CITE sources, give HARD NUMBERS, and separate "works today" from "claimed / coming".\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== YOUR RECON TOPIC ===\n${r.title}\n${r.focus}\n\nReturn findings the tournament can rely on. Flag where the truth is uncertain.`,
  { label: `recon:${r.key}`, phase: 'Recon', schema: RECON_SCHEMA, effort: 'high', agentType: 'general-purpose' }
))) ).filter(Boolean)
const reconJson = JSON.stringify(recon, null, 2)
log(`Recon complete (${recon.length}/${RECON.length}). Generating capability-max contenders.`)

// =============================================================================
// PHASE 2 — GENERATE contenders (capability-MAX; seeded archetypes for diversity).
// Seed ONE archetype per distinct family/strategy so the field isn't N flavors of
// one idea. Always include the INCUMBENT (steelmanned + upgraded) and SEVERAL
// wildcards (contrarian / by-composition / system-level reframes). 6-8 total.
// =============================================================================
const ARCHETYPES = [
  { key: 'incumbent-plus', mandate: 'CHAMPION THE INCUMBENT, UPGRADED: <<< the current pick >>>, but answer the round\'s pushbacks ON ITS BEHALF. This is the defending champion; make it genuinely hard to beat.' },
  { key: '<<< family-a >>>', mandate: '<<< CHAMPION an off-the-shelf contender from a DISTINCT family/strategy. Confront the binding invariant head-on. >>>' },
  { key: '<<< family-b >>>', mandate: '<<< CHAMPION a second distinct family. >>>' },
  { key: '<<< family-c >>>', mandate: '<<< CHAMPION a third distinct family. >>>' },
  // --- wildcards: at least 2-3, each a genuinely different KIND of move ---
  { key: 'wildcard-contrarian', mandate: 'WILDCARD / CONTRARIAN — propose your OWN strongest contender, including options the archetypes miss (a brand-new option the recon surfaced, a heterodox combination). You may break an assumption — state which.' },
  { key: 'wildcard-composition', mandate: 'WILDCARD — CAPABILITY-BY-COMPOSITION. Build the contender from PARTS rather than one off-the-shelf option (compose/merge/stitch several specialists). Reason by analogy: capability as an assembled structure. State exactly how the binding invariant survives the composition.' },
  { key: 'wildcard-system', mandate: 'WILDCARD — REFRAME AT THE SYSTEM LEVEL. Answer the pushback NOT by swapping the core but by relocating the capability into the surrounding system/scaffold/orchestration. State what is actually being changed and how the binding invariant is preserved.' },
]

// One field-wide contender schema. Add/rename fields to your two lenses: make sure
// the schema captures evidence for BOTH the LENS-A and LENS-B debates downstream.
const CONTENDER_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['name', 'one_line_pitch', 'how_it_works', 'lens_a_case', 'lens_b_case', 'invariant_handling', 'key_risks', 'novelty_0_10'],
  properties: {
    name: { type: 'string' },                 // a SHORT distinctive name (used as the match key)
    one_line_pitch: { type: 'string' },
    how_it_works: { type: 'string' },
    lens_a_case: { type: 'string' },          // <<< rename: the CAPABILITY case (what it BUYS) >>>
    lens_b_case: { type: 'string' },          // <<< rename: the BUILDABILITY case (how hard, what's the risk) >>>
    invariant_handling: { type: 'string' },   // how it satisfies OR explicitly solves the binding invariant
    key_risks: { type: 'string' },
    novelty_0_10: { type: 'number' },
  },
}

const contenders = (await parallel(ARCHETYPES.map((a) => () => agent(
  `${ADHD}\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== RECON FACTS (ground your numbers in these; web-search more if needed) ===\n${reconJson}\n\n=== YOUR MANDATE (capability-MAX) ===\n${a.mandate}\n\nProduce ONE concrete, fully-specified contender for THE QUESTION. Pick a SPECIFIC option (named, real, or a precisely-specified config). Address every schema field with real numbers. invariant_handling MUST honestly state how it satisfies or solves the binding invariant. Steelman hard, but do NOT fabricate tooling the recon says doesn't exist — flag it as risk instead. Give the contender a SHORT distinctive name.`,
  { label: `gen:${a.key}`, phase: 'Generate', schema: CONTENDER_SCHEMA, effort: 'high' }
))) ).filter(Boolean)

const names = contenders.map((c) => c.name)
log(`Field of ${contenders.length} contenders: ${names.join(' | ')}. Running round-robin dual-lens debates.`)

// =============================================================================
// PHASE 3 — GROUP STAGE: round-robin, each match judged under TWO lenses.
// Build pairs with DETERMINISTIC for-loops (never randomize). Each match runs ONE
// agent that debates the SAME pair under both lenses (the no-extra-round trick:
// one judge call yields two bracket results).
// =============================================================================
const groupPairs = []
for (let i = 0; i < contenders.length; i++) {
  for (let j = i + 1; j < contenders.length; j++) groupPairs.push([i, j])
}

const MATCH_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['a', 'b', 'lens_a_debate', 'lens_b_debate'],
  properties: {
    a: { type: 'string' }, b: { type: 'string' },
    lens_a_debate: { type: 'object', additionalProperties: false, required: ['case_for_a', 'case_for_b', 'winner', 'margin_0_1', 'decisive_factor'],
      properties: { case_for_a: { type: 'string' }, case_for_b: { type: 'string' }, winner: { type: 'string' }, margin_0_1: { type: 'number' }, decisive_factor: { type: 'string' } } },
    lens_b_debate: { type: 'object', additionalProperties: false, required: ['case_for_a', 'case_for_b', 'winner', 'margin_0_1', 'decisive_factor'],
      properties: { case_for_a: { type: 'string' }, case_for_b: { type: 'string' }, winner: { type: 'string' }, margin_0_1: { type: 'number' }, decisive_factor: { type: 'string' } } },
  },
}

const groupMatches = (await parallel(groupPairs.map(([i, j]) => () => agent(
  `You are a TOURNAMENT JUDGE running a scientific-debate match between two contenders. This is the insight engine — argue BOTH sides hard, then decide under TWO INDEPENDENT LENSES.\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== RECON FACTS ===\n${reconJson}\n\n=== CONTENDER A ===\n${JSON.stringify(contenders[i], null, 2)}\n\n=== CONTENDER B ===\n${JSON.stringify(contenders[j], null, 2)}\n\nRun TWO separate debates on the SAME matchup:\n1. LENS A — <<< CAPABILITY: what each contender BUYS. Tooling maturity is IRRELEVANT here. Who delivers more? >>>\n2. LENS B — <<< BUILDABILITY: how feasible/safe/cheap each is to actually build, honoring the binding invariant + hard constraints. Who is more buildable? >>>\n\nFor each lens: steelman both sides, name the decisive factor, declare a winner (use the contender's EXACT name) and a margin 0..1 (0.5=toss-up, 1=blowout). The two lenses MAY pick different winners — that is the point.`,
  { label: `grp:${contenders[i].name.slice(0, 14)}-v-${contenders[j].name.slice(0, 14)}`, phase: 'Group stage', schema: MATCH_SCHEMA, effort: 'high' }
))) ).filter(Boolean)

log(`${groupMatches.length}/${groupPairs.length} group matches done. Computing twin-bracket standings.`)

// =============================================================================
// PHASE 4 — STANDINGS: a single statistician barrier-agent aggregates the
// round-robin into TWO Elo brackets, then takes top-K of each; finalists = the
// DEDUPED UNION (a lens-A monster weak on lens B still advances via its own
// bracket, and vice versa). Set TOP_K to taste (2-3 typical).
// =============================================================================
const TOP_K = 3

const STANDINGS_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['lens_a_standings', 'lens_b_standings', 'lens_a_topk', 'lens_b_topk', 'pareto_finalists', 'narrative', 'surprises'],
  properties: {
    lens_a_standings: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['contender', 'points', 'note'], properties: { contender: { type: 'string' }, points: { type: 'number' }, note: { type: 'string' } } } },
    lens_b_standings: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['contender', 'points', 'note'], properties: { contender: { type: 'string' }, points: { type: 'number' }, note: { type: 'string' } } } },
    lens_a_topk: { type: 'array', items: { type: 'string' } },
    lens_b_topk: { type: 'array', items: { type: 'string' } },
    pareto_finalists: { type: 'array', items: { type: 'string' } },
    narrative: { type: 'string' },
    surprises: { type: 'array', items: { type: 'string' } },
  },
}

const standings = await agent(
  `You are the TOURNAMENT STATISTICIAN. Aggregate a round-robin into TWIN-BRACKET standings.\n\n=== CONTENDERS (use these EXACT names) ===\n${JSON.stringify(names)}\n\n=== ALL MATCH RESULTS (each has a lens_a_debate winner+margin and a lens_b_debate winner+margin) ===\n${JSON.stringify(groupMatches, null, 2)}\n\nCompute TWO standings tables by summing MARGIN-WEIGHTED wins per contender: a LENS-A bracket (from lens_a_debate) and a LENS-B bracket (from lens_b_debate). Then take the TOP ${TOP_K} of EACH bracket; the PARETO FINALISTS = the DEDUPED UNION of those two top-${TOP_K} sets. pareto_finalists MUST be a subset of the exact contender names above. Write the narrative of what the tournament revealed and any SURPRISES (e.g., a contender strong in one bracket and dead in the other).`,
  { label: 'standings', phase: 'Standings', schema: STANDINGS_SCHEMA, effort: 'high' }
)

// Re-select finalist OBJECTS from the judge's name STRINGS. Name-matching fallback:
// exact -> substring -> pad from the top-K lists -> take all. So a slightly-reworded
// name never empties the roster. (Same pattern as the real run.)
let finalists = contenders.filter((c) => standings.pareto_finalists.includes(c.name))
if (finalists.length < TOP_K) {
  finalists = contenders.filter((c) => standings.pareto_finalists.some((f) => f.includes(c.name) || c.name.includes(f)))
  if (finalists.length < TOP_K) finalists = contenders.filter((c) => standings.lens_a_topk.concat(standings.lens_b_topk).some((f) => f.includes(c.name) || c.name.includes(f)))
  if (finalists.length < TOP_K) finalists = contenders
}
log(`Pareto finalists (${finalists.length}): ${finalists.map((c) => c.name).join(' | ')}. Evolving each to earn its shot.`)

// =============================================================================
// PHASE 5 — EVOLVE finalists: harden + GRAFT a mitigation for the weak lens.
// Independent per finalist => parallel of single-agent thunks (each only needs
// its own finalist + the shared standings). A capability-strong/buildability-weak
// finalist GRAFTS a credible mitigation so it can genuinely win the championship.
// =============================================================================
const EVOLVE_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['name', 'hardened_spec', 'mitigation', 'crossbred_from', 'pushed_further', 'residual_risks', 'confidence_0_10'],
  properties: {
    name: { type: 'string' },
    hardened_spec: { type: 'string' },
    mitigation: { type: 'string' },          // concrete fix for its weakest lens
    crossbred_from: { type: 'string' },      // best idea grafted from a rival
    pushed_further: { type: 'string' },      // one capability extension
    residual_risks: { type: 'string' },
    confidence_0_10: { type: 'number' },
  },
}

const othersSummary = JSON.stringify(contenders.map((c) => ({ name: c.name, pitch: c.one_line_pitch })))
const evolved = (await parallel(finalists.map((c) => () => agent(
  `${ADHD}\n\nYou are the EVOLUTION agent. This contender reached the Pareto final. Harden it into its best buildable form — crucially, if it is strong on one lens but weak on the other, GRAFT a credible mitigation so it can genuinely win the balanced championship.\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== RECON FACTS ===\n${reconJson}\n\n=== THIS FINALIST ===\n${JSON.stringify(c, null, 2)}\n\n=== TWIN-BRACKET STANDINGS (where it stood, what beat it) ===\n${JSON.stringify(standings, null, 2)}\n\n=== THE OTHER CONTENDERS (you may graft their best ideas) ===\n${othersSummary}\n\nProduce: a hardened spec; a CONCRETE mitigation for its biggest weakness on its weak lens (with real numbers/steps, not hand-waving); any cross-bred idea from rivals; one push-further extension; honest residual risks. Keep all constraint/correctness claims exact.`,
  { label: `evolve:${c.name.slice(0, 18)}`, phase: 'Evolve finalists', schema: EVOLVE_SCHEMA, effort: 'high' }
))) ).filter(Boolean)

// Merge evolved specs back onto finalist objects (exact name, then substring fallback).
const finalRoster = finalists.map((c) => {
  const e = evolved.find((x) => x.name === c.name) || evolved.find((x) => x.name.includes(c.name) || c.name.includes(x.name))
  return { name: c.name, base: c, evolution: e || null }
})
log(`Evolved ${evolved.length} finalists. Running the balanced championship.`)

// =============================================================================
// PHASE 6 — CHAMPIONSHIP: round-robin among finalists, BALANCED integrated lens
// (both lenses folded into one integrated-value judgment). Deterministic pairs.
// =============================================================================
const champPairs = []
for (let i = 0; i < finalRoster.length; i++) {
  for (let j = i + 1; j < finalRoster.length; j++) champPairs.push([i, j])
}

const FINAL_MATCH_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['a', 'b', 'case_for_a', 'case_for_b', 'tradeoff', 'winner', 'margin_0_1', 'decisive_factor'],
  properties: {
    a: { type: 'string' }, b: { type: 'string' },
    case_for_a: { type: 'string' }, case_for_b: { type: 'string' },
    tradeoff: { type: 'string' },            // the explicit lens-A-vs-lens-B tradeoff
    winner: { type: 'string' }, margin_0_1: { type: 'number' }, decisive_factor: { type: 'string' },
  },
}

const champMatches = (await parallel(champPairs.map(([i, j]) => () => agent(
  `You are a CHAMPIONSHIP JUDGE. These two finalists each survived the twin brackets AND evolved a mitigation. Judge on INTEGRATED VALUE: the best <<< LENS-A (capability) >>> that can ACTUALLY be delivered under <<< LENS-B (buildability) >>> + the binding invariant + every hard constraint. Weigh both lenses TOGETHER — reward big capability that comes with a CREDIBLE mitigation over a safe-but-weak option, but do NOT reward capability the mitigation can't actually deliver.\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== RECON FACTS ===\n${reconJson}\n\n=== FINALIST A (base + evolution) ===\n${JSON.stringify(finalRoster[i], null, 2)}\n\n=== FINALIST B (base + evolution) ===\n${JSON.stringify(finalRoster[j], null, 2)}\n\nSteelman both, name the explicit lens-A-vs-lens-B tradeoff, declare a winner (EXACT name) + margin 0..1 + the decisive factor.`,
  { label: `final:${finalRoster[i].name.slice(0, 14)}-v-${finalRoster[j].name.slice(0, 14)}`, phase: 'Championship', schema: FINAL_MATCH_SCHEMA, effort: 'high' }
))) ).filter(Boolean)

log(`${champMatches.length}/${champPairs.length} championship matches done. Meta-verdict.`)

// =============================================================================
// PHASE 7 — META-VERDICT: one judge ranks the finalists from the championship,
// answers the round's mandate, and emits a self-contained markdown artifact.
// =============================================================================
const META_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['champion', 'runner_up', 'final_standings', 'verdict_on_incumbent', 'mandate_responses', 'delta_vs_status_quo', 'decision_table', 'open_questions', 'next_steps', 'doc_md'],
  properties: {
    champion: { type: 'string' },
    runner_up: { type: 'string' },
    final_standings: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['contender', 'rank', 'note'], properties: { contender: { type: 'string' }, rank: { type: 'number' }, note: { type: 'string' } } } },
    verdict_on_incumbent: { type: 'string' },   // survives / upgraded / replaced — be explicit
    mandate_responses: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['pushback', 'answer'], properties: { pushback: { type: 'string' }, answer: { type: 'string' } } } },
    delta_vs_status_quo: { type: 'string' },     // precisely what changes vs the current plan, and what stays
    decision_table: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['question', 'decision', 'confidence_0_10'], properties: { question: { type: 'string' }, decision: { type: 'string' }, confidence_0_10: { type: 'number' } } } },
    open_questions: { type: 'array', items: { type: 'string' } },
    next_steps: { type: 'array', items: { type: 'string' } },
    doc_md: { type: 'string' },                  // the complete, self-contained artifact to save
  },
}

const metaOut = await agent(
  `You are the META-REVIEW agent — the final voice of a co-scientist round that re-decided THE QUESTION via a twin-bracket Pareto tournament.\n\n=== PROJECT BRIEF ===\n${BRIEF}\n\n=== RECON FACTS ===\n${reconJson}\n\n=== TWIN-BRACKET STANDINGS ===\n${JSON.stringify(standings, null, 2)}\n\n=== EVOLVED FINALIST ROSTER ===\n${JSON.stringify(finalRoster, null, 2)}\n\n=== CHAMPIONSHIP MATCH RESULTS ===\n${JSON.stringify(champMatches, null, 2)}\n\nDecide the CHAMPION + runner-up from the championship results and rank the finalists. Then deliver a decisive verdict:\n- verdict_on_incumbent: does the incumbent survive, get upgraded, or get replaced? Be explicit and honest.\n- mandate_responses: answer EACH of the round's pushbacks concretely with what the tournament concluded.\n- delta_vs_status_quo: precisely what changes vs the current plan/decision, and what stays.\n- decision_table: the re-decided questions with confidence.\n- open_questions + next_steps: concrete, ordered.\n- doc_md: a COMPLETE self-contained markdown report (the artifact to save): tournament setup, the field, the twin-bracket standings tables, the surprises, the championship, the champion + full rationale, the answers to each pushback, and the delta vs the status quo. Be decisive and quantitative.`,
  { label: 'meta-verdict', phase: 'Meta-verdict', schema: META_SCHEMA, effort: 'high' }
)

return metaOut
