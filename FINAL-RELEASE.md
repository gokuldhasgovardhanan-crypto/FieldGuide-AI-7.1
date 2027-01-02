# FieldGuide AI 7.1 — Final research engineering gate
## Release decision
PASS: all 19 required suite invocations completed with exit code 0, including the full legacy suite (nested unit, integration and server checks). This is a software research release candidate, not clinical certification and not a promise of error-free behavior in real patient care. Production was not modified.
Baseline Git commit: 16b5d926ec94057d55e997a33668d87bdd2e5999. Cache revision: fg5-health-f461fd15e5b36801. All six pinned assets match SHA-256. Standalone and hosted app inline CSP digests match.
## Fixes verified
- Atomic SHA256-pinned offline installation across six assets; current status is based on complete pinned asset set rather than unbounded ready; retry, eviction recovery, corrupted HTTP-success response rejection and old-release safety.
- Encrypted staff synchronization uses byte-identical replay only after transport uncertainty; server acknowledges exact current ciphertext idempotently, rejects stale/conflicting/unauthorized writes, prevents further queued writes after unresolved conflict. Actual local staff workspace setup/login, response-loss recovery, conflict/restart/signout checked.
- Removed obsolete 8794 local snapshot mirror; local vault stays encrypted in browser; backup/export is the documented portable recovery route.
- Indexed public locations, historical ASHA state aggregates and fictional patient/staff data preserved. No real patient or individual workforce records imported. Optional live provider fails safely.
- Named native dialog, focusable skip target, focus retained during keyboard navigation rerender. Chromium tested 320, 390 and 1280px including reduced motion, forced colors, primary targets ≥24px, no horizontal overflow; tested label contrast 12.16:1 and Ask control 11.43:1. Not complete accessibility certification.
- Fixed CSP digest regression caused by a broad manifest substitution; exact markup-only rewrite preserves strict CSP.
## Final mandatory suite results
| ID | Test suite | Result | Seconds |
|---|---|---|---|
| 1 | build | PASS | 6.14 |
| 2 | full legacy non-browser and server suite | PASS | 31.33 |
| 3 | new safety regression | PASS | 0.72 |
| 4 | ASHA geography and permissions | PASS | 0.09 |
| 5 | ML74 Python/JS parity | PASS | 0.33 |
| 6 | ML74 actual app entrypoint | PASS | 0.65 |
| 7 | cache revision, failure and integrity | PASS | 0.26 |
| 8 | village workflow Chromium | PASS | 5.86 |
| 9 | clinical source flow Chromium | PASS | 7.24 |
| 10 | nearby directory Chromium | PASS | 13.31 |
| 11 | ML70 retrieval Chromium | PASS | 18.07 |
| 12 | facility provider error matrix Chromium | PASS | 36.36 |
| 13 | readiness emergency/privacy Chromium | PASS | 10.15 |
| 14 | ASHA roster and location Chromium | PASS | 4.94 |
| 15 | ML74 online/offline Chromium | PASS | 9.26 |
| 16 | weak/strong/offline installed warm network | PASS | 10.05 |
| 17 | first install/eviction/cache repair Chromium | PASS | 12.72 |
| 18 | accessibility and responsive keyboard Chromium | PASS | 10.07 |
| 19 | encrypted staff login/conflict/restart Chromium | PASS | 18.89 |
## Weak network / offline readiness
Initial web offline asset set: 17,784,055 bytes (~17.8 MB). Standalone HTML: 21,667,427 bytes (~21.7 MB). Provision on stable Wi-Fi or transfer standalone before remote travel. A cold first download on 2G is not instantaneous; initial install can be interrupted and retried. Warm installed functionality does not need network.
| Profile | Local Ask median | Local directory search |
|---|---|---|
| strong | 64.2 ms | 257.7 ms |
| simulated_2g | 80.8 ms | 479.0 ms |
| offline | 83.7 ms | 310.5 ms |
These are actual cloud Chromium on a warm installed PWA, five repeated selected local queries per profile. Strong 20ms latency, 2.5 MB/s down; simulated 2G 1,200ms latency, 20 KB/s down / 5 KB/s up; disconnected. No external HTTPS traffic. Cold deployment and low-end physical Android performance remain untested.
## ML and clinical boundaries
ML74 independent synthetic 144-case holdout: raw 122/144 (84.72%); 29/29 accepted correct; 30.21% eligible coverage, 20.14% overall; 0 unsupported/tests false acceptances. 98% precision target met only within the small accepted synthetic sample, not clinical accuracy. Remaining cases use established fallback. JavaScript/Python parity checked across all 144. Source-linked educational section only, with priority safety/privacy/medicine rules; no autonomous diagnosis or dosing.
Independent clinician validation of content and use, informed consent/authorized data, a representative low-end-device field trial, security/privacy/regulatory review and actual service directory availability remain unmet external release gates. Do not use for real patient decisions. Real-world clinical outcomes and integrations cannot be guaranteed by passing synthetic engineering tests.
## Reproduce
Install Node.js supporting the included local SQLite server and Python with Playwright, numpy/scipy/scikit-learn (training only), reportlab (packaging), plus Chromium. Run CHROME=/path/to/chromium python run-final-release.py. It rebuilds, runs all required suites, records per-suite logs and fails if any required result is missing or nonzero. The package includes full Git-tracked source, added research inputs, model artifacts, release test files and final logs; no private patient data, tokens, runtime databases or browser profiles. Open standalone HTML for the offline app; deploy the complete prod/ directory only after explicit approval.
