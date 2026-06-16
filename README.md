# co-scientist-lite

A **lightweight, runnable adaptation of [Google's AI co-scientist](https://research.google/blog/accelerating-scientific-breakthroughs-with-an-ai-co-scientist/)** — packaged as a [Claude Code](https://claude.com/claude-code) **skill**.

It fans out many agents over a hard design / research / decision problem, puts their ideas through an adversarial **Elo tournament**, evolves the survivors, and converges to one defended verdict — implemented as a deterministic multi-agent **Workflow** orchestration script that the model authors *per problem* (it is not one fixed script).

Faithful to the co-scientist loop: **Generation → Reflection → Ranking (tournament) → Evolution → Meta-review**. "Lite" because it's a practical, single-box reimplementation built on a Workflow orchestrator — not Google's full research system.

## What's inside

| File | Purpose |
|---|---|
| `SKILL.md` | The skill itself: when to use, the two variants, the tiered-tournament design menu, the authoring recipe, and a prompt-craft section. |
| `templates/multi-axis.js` | **Optimize-every-part** variant — fan theorizers across N design axes (+ wildcards), each `generate → Elo-rank → evolve`, then multi-framing synthesis + meta-review. |
| `templates/tournament.js` | **Re-decide-one-choice** variant (the centerpiece) — a **twin-bracket Pareto Elo tournament**: capability-max generation → round-robin dual-lens debates → twin standings → evolve finalists → balanced championship → meta-verdict. |

Both templates are valid runnable JS modulo filling the clearly-marked `<<< ... >>>` placeholders.

## When to use it

A high-stakes design with many interacting parts; re-deciding one big choice under competing criteria; deep exploration where you want divergence + adversarial pressure + a defended conclusion. **Not** for trivial tasks or single-fact lookups — it spends a lot of agents and tokens on purpose.

## Install

Copy the skill into your Claude Code skills directory:

```bash
git clone https://github.com/ermis21/co-scientist-lite ~/.claude/skills/co-scientist-lite
```

(or into a project's `.claude/skills/`). Then invoke it by saying **"run a co-scientist round"**, **"multi-agent design tournament"**, or **"re-decide X under competing criteria"**.

**Prerequisite:** the `Workflow` orchestration tool must be available / opted into in your harness.

## Credits

- Pipeline design after Google DeepMind's **AI co-scientist**.
- Prompt-craft guidance folded in from the companion **[context-engineering](https://github.com/ermis21/prompt-engennering-skill)** skill (Karpathy's *"LLM = CPU, context window = RAM, you = OS"* framing).

## License

MIT — see [LICENSE](LICENSE).
