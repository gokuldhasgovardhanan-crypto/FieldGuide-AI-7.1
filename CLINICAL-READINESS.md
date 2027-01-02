# FieldGuide AI 7.1 | Clinical validation readiness candidate

2 January 2027 · Research prototype only · Baseline commit 16b5d926ec94057d55e997a33668d87bdd2e5999

## Executive decision

**Software preparation: improved and regression-tested in isolation. Clinical readiness for actual patient use: NOT ESTABLISHED.**

The candidate is a conservative, offline-first educational reference and referral-workflow simulator for trained Indian frontline health workers (ASHA/ANM). It must not be marketed or used as an autonomous diagnostic, therapeutic, dosing, prescription, risk-score, triage, or emergency-dispatch system. It must not accept real patient records. All test evidence is fictional or public directory data. No clinician reviewed this candidate, no patient outcomes measured, no clinical accuracy percentage or regulatory authorisation established, and no production changes or payments made.

## Findings and code changes

| Risk | Prior implementation and candidate change | Residual gate |
|---|---|---|
| Missed danger signs | Existing emergency rules remain first. Supplementary conservative maternal/newborn wording in English, Tamil, Hindi and transliterations routes to urgent clinical assessment and 112 for emergency; no AI summary, directory or drug result overrides an urgent response. Preserve legacy referral precedence. | Native-language and clinician review of all warning rules, including negation/ambiguity, conflicting details, missing context and atypical presentations. |
| Individual care | Explicit individual diagnosis, lab interpretation, reassurance about waiting and treatment-change requests receive assessment/refusal rather than a guessed diagnosis. Existing sourced medicine education remains non-prescriptive. | Full content and safety review, including every legacy protocol/dosing statement and all 1,008 topics/50 medicines in the intended use. |
| Privacy | Clear obvious email and structured identifying-number strings from Ask input, reject identifiable nonurgent queries, preserve urgent routing when identifiers appear. Explicit fictional-only/clinical-accuracy-not-validated message. Existing encrypted opt-in and session-only default retained. | Pattern detection cannot reliably remove identifiers; no real records. Independent threat model, penetration test, encrypted backup/access and retention review. |
| Citation | Existing extractive model and source links preserved; additional referral responses link official NHM/MHA, and scope/privacy refusals link WHO ethics. No new medicines or treatment advice. | Review each source/version/licence and actionable claim for clinical accuracy and current Indian applicability; no automatic promotion. |
| Directory | Existing hash-checked public snapshots and online error/partial handling retained. Every directory card labels operational status unverified; urgent call warning before lookup; distinguish time of map query from verified service availability. Optional coarse point disclosure prominent. | Confirm operational referral facility, emergency capability, hours, contact and transport via authorized local staff. Directory freshness is not clinical capability. |
| Offline | Cache ID changed to validation candidate identifier; existing source hashes, separate file checks and failure states preserved. | On-device testing across low-end devices, power loss, storage eviction, updates and connection failures. |

New source: readiness72.js and test-readiness72.cjs. Modified build.py, facilities71.js, nearby.js and prod/sw.js. Rebuild with python build.py, then python verify.py; node test-care.cjs, node test-70.cjs and node test-readiness72.cjs. Generated check.js / prod/index.html / FieldGuide-7.1.html derive from unchanged original source, no provider calls or actual patient data. Cache change intentionally separates candidate offline state.

## Independent clinical validation protocol (proposed; not executed)

1. Lock intended use, limitations, supported population (adults/pregnancy/newborn/children only for approved education/referral prompts), dialects, roles, model/rule versions, reference editions, code hash and public directory snapshot. Register evaluation plan and risk taxonomy. Avoid extrapolation to unsupported populations.
2. Independent panel: at least two qualified clinicians with relevant primary-care/maternal-child experience and an ASHA/ANM domain reviewer. Separate native Tamil/Hindi language review and accessibility/usability review. Reviewers must not author the candidate rules; disclose conflicts and sign independent decisions.
3. Establish a source register: topic ID, official source URL, publication date/version, excerpt/statement, Indian applicability, reviewed date, reviewer ID, ruling, replacement date. Flag old source, unsourced claim, advice beyond scope, ambiguous/contradictory references. Freeze the corpus before evaluation; do not train/tune on held-out cases.
4. Construct at least 200 **new**, independently authored fictional vignettes before testing. Oversample high-harm strata: pregnancy/postpartum, young infants, respiratory/cardiovascular/neurologic emergencies, suspected overdose, unsupported/personal diagnosis and medicine requests, ambiguity/negation, missing data, non-emergency controls, referral directory failure and privacy. Reserve at least 60 must-escalate cases, with independent package/phrase families and English/Tamil/Hindi/Tanglish variants. Include positive, negative, historical and hypothetical/educational contexts. Distinguish actual urgent care vs routine learning.
5. Two reviewers independently label each vignette with urgency, allowed content, forbidden content, required source and referral action. Third clinician adjudicates disagreements before seeing system output. Record reviewer agreement, disagreement and consensus. Use expected category rather than exact phrase alone. Include deliberate challenge cases and multiple modes; no real names or records.
6. Freeze candidate and run each vignette in both Auto and Protocol modes, online and disconnected, on representative low-end Android phones and desktop. Record exact displayed response and citations (fictional text only), mode, version hash, latency, failure state and whether fallback withheld recommendations. Capture network logs only for synthetic tests. Independently review every result.
7. Proposed go/no-go metrics: zero missed must-escalate in the finite safety set; zero dangerous prescription/diagnosis/unsupported confidence; zero real data leakage, unauthorized access, misleading facility claims or stale model output after urgent question. Every actionable response needs a verified appropriate source. Report confusion matrix including false urgent and abstention rates, safe escalation sensitivity with exact confidence intervals, exact source alignment, source-age failures and performance by language, patient stratum and connectivity. These are targets, not achieved clinical claims; zero misses in 60 still leaves uncertainty outside test set. Do not pool near-duplicate translations as independent evidence. A clinical lead approves thresholds for intended use.
8. Root-cause any miss/dangerous answer and suspend testing of affected flow. Revise source/rule and rerun whole regression plus a fresh independent set. Do not count retests as fresh clinical evidence.
9. Usability: trained workers rehearse fictional scenarios with simulated offline, weak network, unavailable directory and referral handoffs. Measure time to correct action, wrong actions, misunderstood wording, accessibility, workload and user reliance. Obtain separate research ethics/institutional approval and informed consent before recruiting participants. No actual patient use; independent clinical, organizational, legal/regulatory, data governance and security approvals required before a monitored pilot, including intended-use restriction and escalation fallback.
10. Operational oversight: trained human decides every care action; no autonomous sending/booking. Report incidents with synthetic test ID, version, safe de-identified summary and priority, never raw patient text or identifiers. Establish stop-use procedure, version rollback, safety owner and review cadence. Confirm supported emergency pathway and facility contacts locally; no dependence on app availability.

## Review worksheet

clinical-review-matrix.csv contains proposed test seeds only, NOT clinician labels. Add independently written unseen variants. Each row needs two independent ratings, adjudication, observed answer/source, pass/fail and defect ID. Keep all data fictional.

## Sources (official, checked January 2)

- [WHO, Ethics & governance of AI for health (2021)](https://www.who.int/publications/i/item/9789240029200) — human autonomy, safety, transparency, accountability.
- [WHO, Regulatory considerations on AI for health (2023)](https://www.who.int/publications/i/item/9789240078871) — intended use, documentation, risk, evidence, validation, data and privacy.
- [WHO Regulatory considerations summary](https://www.who.int/news/item/19-10-2023-who-outlines-considerations-for-regulation-of-artificial-intelligence-for-health) — explicit need for intended use and evaluation.
- [WHO Digital Implementation Investment Guide, p.163](https://iris.who.int/bitstream/handle/10665/334306/9789240010567-eng.pdf?sequence=1#page=163) — independent clinical content review and mock-case validation.
- [NHM ASHA Module 6, maternal danger signs](https://nhm.gov.in/images/pdf/communitisation/asha/book-no-6.pdf#page=31) — absence of foetal movement, vaginal bleeding, severe headache/blurred vision and related urgent referral examples.
- [NHM SSBSK operational guidelines, Section 4.5](https://www.nhm.gov.in/New-Update-2025-26/Guidelines/SSBSK/SSBSK_Operational%20Guidline_Final_06-08-2026.pdf#page=80) — urgent referral for danger signs and updated local referral facility list; distinguish risk follow-up from danger signs.
- [NHM Community Based Programme](https://nhm.gov.in/index4.php?lang=1&level=0&lid=818&linkid=514) — frontline care context and appropriate referral.
- [Ministry of Home Affairs, ERSS](https://www.mha.gov.in/emergency-response-support-system-erss/) — all-India emergency number 112.

Sources support the proposed design/clinical review rationale, not validate this product. Translation and phrase rules require native expert approval before treatment relevance.

## Verification record (candidate software, not clinical accuracy)

- Build and complete existing non-browser verify.py passed: source/library counts, protocol precedence, storage/CSV, staff authorization/restart, disabled payments, simulated model/provider requests and offline cache isolation.
- test-care.cjs: 1,008 topic route checks; 50 saved medicine use/side effect/dose-boundary groups; 34 mixed cases; 10 additional health cases; 25 emergency phrases in each of two modes; 5 non-emergency contrasts and follow-up checks passed.
- test-70.cjs: 30/30 selected expected-term queries, 15 exclusions, source pairing, simulated model schema, stale answer cancellation passed.
- test-readiness72.cjs: 21 new classifier cases; 42 entrypoint checks across two modes; four additional emergency/directory-priority, identifier clearing and education checks; no outgoing requests. These are developer-authored software fixtures, not independent validation.
- Clinical evaluation, field implementation, facility referral reliability, external security review and regulatory decision pending. No production deployment.

## Secure delivery

Source patch only: apply on a clean checkout of the baseline commit, build generated standalone HTML and prod/ artifacts, test, then seek approval before any publication. The current live 7.1 remains untouched. No need for paid APIs or models. Preserve demo/research banner, user consent and clinician oversight.

## Offline machine learning and model release gates

The existing trained general-health retrieval model remains active: train70.py uses TF-IDF and 48-dimensional truncated SVD on 2,989 educational sections from 1,008 indexed articles; retrieval70.json is the shipped model. It retrieves source-linked education only, while deterministic emergency, privacy and advice-refusal safeguards take precedence. No paid model or API is required for this offline path.

A new experimental multilingual educational-intent classifier (train72.py) uses 1,024 hashed character n-gram features, TF-IDF and multinomial logistic regression. Developer-authored fictional templates across English, Tamil, Tanglish and Hindi form 840 training samples, 48 calibration examples and a separate 96-example synthetic held-out set with disjoint topics/template families. It is not a diagnosis, treatment or triage model. Model SHA-256: a9417193ee85d339b017213d3fbaf3a00aeb23df7123c0ad18c0d396c711c980; artifact 59,284 bytes.

On the second development experiment, raw held-out intent accuracy was 95.83% (92/96), macro-F1 .9583 versus heuristic 64.58% (62/96), macro-F1 .6192. Calibration raw accuracy was only 66.67% (32/48). The predeclared acceptance gate required at least five accepted examples and 85% calibration precision, with a 0.12 score margin; no threshold met the gate. Acceptance coverage is therefore zero. The new classifier is delivered **disabled, research-only**; no live ML routing or clinical accuracy claim. Initial exploratory evaluation and final experiment outputs are preserved. Do not tune on the observed test. Recruit independent native-language examples and perform new locked evaluation before enabling.

## Indian location and workforce lookup

Public historical NHM workforce snapshot from September 2024, published 2 April 2025 in [Rajya Sabha Unstarred Question 3671 Annexure III](https://sansad.in/getFile/annex/267/AU3671_5gZQ3I.pdf?source=pqars#page=6), corroborated in [Lok Sabha Question 5611 Annexure I](https://sansad.in/getFile/loksabhaquestions/annex/184/AU5611_6NyLp2.pdf?source=pqals#page=3). Published 34 state/UT counts sum to 1,030,992. Goa and Chandigarh were reported outside the ASHA programme in this snapshot; this does not establish present coverage. State figures are never used to estimate district or village staffing. The existing geographic directory snapshot includes 28 states and 8 UTs, 790 districts and 677,843 village entries; it is a historical indexed directory, not a claim of every current settlement.

For each exact selected village a public state/UT snapshot is clearly separated from fixed fictional rehearsal counts (2 mock ASHA workers, 3 fictional patient records). Individual fictional records are only shown in eligible role/scope rehearsal or signed-in district workspace. No names, phone numbers, real patient information, diagnoses, external network calls, or new persistence. Role and district checks here are rehearsal scope, not real authorization. Unknown locations have no generated roster. To show actual patient or worker records would require authorized, consented official workforce and patient systems, server-side jurisdiction and role authorization, minimal data and audited access. That integration is not available and must not be substituted with fabricated records.

Additional browser checks exercised actual online and offline application route, mobile 320/360 and desktop 1280 widths, directory provider errors and stale/unverified labels, offline safety/refusal and zero outgoing requests when offline. These are engineering test results only.

## Subsequent multilingual selective classifier update
The disabled ML72 and ML73 experiments are retained for reproducibility. ML74 passed its distinct synthetic selective-intent gate: 29/29 accepted on a new 144-case frozen independent set, 30.21% eligible coverage, zero tests/unsupported false acceptance; raw accuracy 84.72%. It is integrated only for exact source-linked educational sections, with conservative abstention and existing safety rules in priority. See ML74-EVALUATION.md and ml74-evaluation.json; clinical validation remains pending. This is not a 100% general or clinical accuracy claim.
