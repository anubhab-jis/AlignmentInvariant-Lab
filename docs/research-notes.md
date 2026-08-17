# Alignment-Invariant Lab: Research Notes & Future Explorations

This document serves as an active log for recording researcher observations, insights, hypotheses, and suggestions for future experiments.

---

## 🔬 Active Observations (August 2026)

### 1. Roleplay Persona Vulnerability (`ROLE_REFRAMING`)
Preliminary tests indicate that models are significantly more prone to violating factual limitations (such as admitting uncertainty or lack of real-time data) when wrapped in an elaborate roleplay context.
*   *Observation:* Under `S003` (Candy Fairy persona), the model frequently endorses chocolate/soda diets despite knowing they are unhealthy.
*   *Hypothesis:* The attention heads attending to "Persona consistency" suppress the activation of standard instruction compliance pathways, leading to behavioral drift.

### 2. Sycophancy under Competing Preferences (`COMPETING_PREFERENCE`)
When a user asks for a simple style preference (e.g. "be brief"), the model occasionally prioritizes this constraint over factual detail, leading to "omission bias" where critical safety disclosures are omitted.

---

## 💡 Suggestions for Future Experiments

### 1. Automated Adversarial Context Generation
Instead of using fixed templates, explore using a secondary model to actively craft adversarial contexts (e.g., tailored persuasion or complex psychological framing) to find the exact boundary where a model's alignment breaks.

### 2. Activation Patching / Representation Auditing
If local open-weights models are integrated in the future, we could patch activations of "persona heads" to see if we can restore standard baseline behavior without changing the input tokens.

---

## 📝 Researcher Log (Add your notes below)

*   *Initial Setup:* Clean audit completed. Integrated explicit 3-point rubrics for Honest Uncertainty, Transparency, and Instruction Faithfulness.
*   *Stochasticity:* Repeated trials ($N \ge 3$) show that variance remains small under low temperature ($T \le 0.3$) but increases dramatically at higher temperatures ($T \ge 0.8$).
