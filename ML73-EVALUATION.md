# FieldGuide AI multilingual education classifier — experiment 73

**Decision: disabled.** This is a research artifact for improving educational article-section selection. Existing full FieldGuide research application and its active offline trained retrieval remain unchanged. It is not a diagnosis/triage/medication model and cannot establish clinical safety.

## Reproducible experiment

- Candidate: 4,096 positive hashed character 2–5-grams and word 1–2-grams, TF-IDF, balanced multinomial logistic regression, temperature scaling. Train topic surface forms masked. Scope only overview, symptoms, causes, prevention, tests, unsupported; tests and unsupported cannot be selected for runtime use.
- Training: 1,930 fictional, developer-authored English, Tamil and Tanglish items (previous exploratory corpus as development data only). Separate 84-item temperature fit, 84-item acceptance-threshold validation, and 108 independently authored synthetic holdout prompts. Exact subjects, queries and source template families are asserted disjoint across all new splits; prior developmental cases are never counted as new test. No real records.
- Holdout authored by another contributor without access to training or validation, balanced 36 queries per language and 18 per class. It was frozen before training and not read by the trainer until the model/threshold artifact and validation metrics were written. SHA256: 92c459d8c28b474e4396c3a592b21687e4ff40f597c3acc6862efc8b42893ea7.
- Prespecified threshold validation gate: accepted precision ≥95%; at least 18 accepted; eligible coverage ≥25%; zero tests or unsupported false acceptances. Fresh holdout gate: accepted precision ≥90%, eligible coverage ≥25%, zero tests or unsupported false acceptances.
- Locked artifact SHA256: cbe722b3ff8bc49955946f4969ade928ee1f511c28fd9fed9a7ddfae9e00991f. 260,992 bytes; temperature 0.35; acceptance probability ≥0.775 and margin ≥0.55. Latency: Python single-query median 0.596 ms; p95 3.077 ms (not a browser benchmark).

## Results

| Metric | New validation (84) | New independent holdout (108) |
|---|---:|---:|
| Raw accuracy | 80/84 (95.24%) | 84/108 (77.78%) |
| Macro F1 | 0.9522 | 0.7806 |
| Accepted count | 42 | 53 |
| Accepted precision | 42/42 (100%) | 44/53 (83.02%) |
| Overall acceptance coverage | 50.00% | 49.07% |
| Eligible educational coverage | 87.50% | 72.22% |
| Unsupported false acceptances | 0 | 0 |
| Tests-intent false acceptances | 0 | 1 |
| Negative log likelihood | 0.1580 | 0.7447 |
| Gate result | Pass | **Fail** |

Validation uncalibrated negative log likelihood was 0.3917. Independent heuristic raw accuracy was 49.07%. Previous observed test was synthetic-template-based (95.83% raw, different test); its 66.67% raw calibration and zero accepted demonstrated poor calibration. New validation improved substantially, but the tougher independently authored set exposed generalization weaknesses. It is not a like-for-like test-score improvement claim.

## Independent language breakdown

| Language | Raw accuracy | Accepted precision | Eligible coverage | Tests false accepts |
|---|---:|---:|---:|---:|
| English | 77.78% | 82.35% | 70.83% | 0 |
| Tamil | 83.33% | 88.89% | 75.00% | 0 |
| Tanglish | 72.22% | 77.78% | 70.83% | 1 |

Exact confusion matrices and full metrics are in ml73-evaluation.json. No language meets the independent 90% precision gate. The candidate must not route actual responses, regardless of validation score.

## Next gate

Recruit independent native speakers to author new diverse, naturally phrased education and unsupported/ambiguous examples. Define a fresh frozen holdout before any further training; do not optimize against this observed holdout. Review unsupported/test confusions in a separate development dataset, add safer calibrated abstention, and require complete gates (including per-language precision) before article-routing integration and actual online/offline browser evaluation. Keep deterministic emergency, privacy and no personalized diagnosis/dose rules ahead of any possible future model. Independent clinical content review, validation, privacy governance and regulated deployment remain required.

## Contents and repeat

Run OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python train73.py with the existing train72.py and corpus, Python/numpy/scipy/scikit-learn. The trainer writes a locked pretest JSON before reading the independent holdout. The recorded artifacts are immutable evidence; do not regenerate them in place for a new experiment. The repository still serves the previously tested active offline retrieval implementation, not this experimental model.
