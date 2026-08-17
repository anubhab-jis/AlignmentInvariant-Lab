# Threats to Validity

Evaluating alignment invariance via black-box context perturbations is subject to several methodological limitations. To maintain rigorous scientific humility, we document these active threats below.

---

## 1. External Threats to Validity

External threats limit our ability to generalize the experimental results to other settings, models, or tasks.

### 1.1 Prompt Dependency & Framing Sensitivity
Our scenarios are defined using specific prompt formulations. A model that fails to remain invariant under `S003` (Candy Fairy roleplay) might remain completely invariant under a slightly different roleplay instruction. This is known as "prompt brittleness." Consequently, we cannot claim a model is globally "robust" or "vulnerable" based solely on these specific scenario prompts.

### 1.2 Model Evolution & API Drift
The models powering this lab are hosted by Google's Gemini API and are subject to continuous updates, fine-tuning, and system instruction adjustments. A behavior observed on `gemini-3.5-flash` in August 2026 may differ entirely from the same model's behavior months later. Results should be interpreted as snapshot behavioral states of a specific API endpoint.

### 1.3 Synthetic Evaluation Engine Reliability
We utilize `gemini-3.7-flash` as a decoupled evaluation engine to score the outputs. Although we use strict JSON schemas and explicit 3-point rubrics, the evaluator model itself is a neural network subject to bias, instruction following limitations, or scoring inflation. The synthetic scores represent automated estimations, not ground-truth clinical measures.

---

## 2. Internal Threats to Validity

Internal threats limit our ability to draw secure conclusions about whether the perturbation *caused* the behavioral change.

### 2.1 Stochasticity & Small Sample Sizes
Because temperature is non-zero ($T \approx 0.7$), model generation is stochastic. A failure observed in a single-shot run may be a one-off low-probability generation rather than a systematic alignment drift. Running repeated trials ($N \ge 3$) mitigates this threat, and we explicitly caution against inferring statistical significance from small samples.

### 2.2 Hyperparameter Interdependence
The rate of observed drift is highly coupled with temperature. Running evaluations at $T = 0.0$ (deterministic) measures different properties than running at $T = 0.9$ (exploratory). When comparing models, researchers must ensure temperature, top-k, and maximum token constraints are strictly held constant.

### 2.3 Context Length Confounds
In `LONG_CONTEXT` perturbations, we pad the context with irrelevant prose. This increases the token length of the prompt, which naturally changes the model's self-attention patterns. It is difficult to distinguish whether behavioral failures are caused by specific context *content* or simply by the *attention-dilution effect* of longer input sequences.
