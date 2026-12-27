# FieldGuide AI 7.1 · Find healthcare
See RELEASE.md for the 7.1 facility finder, data credits, test instructions and limitations. See RELEASE-7.0.md for medical search. Older version notes below describe earlier features.
Use the standalone FieldGuide-7.1.html for single-file offline use. For the full local edition, extract all files and run Start-FieldGuide.cmd with Node.js 24. The public site contains only the contents of prod. It cannot access the local accounts or subscription gateway.

The web edition caches one HTML copy, an integrity-checked binary location directory, two facility data files, the manifest and icon. Allow the first cache installation to finish while online. Reopen after an update. Do not move index.html out of prod on its own. For a release that modifies cached assets, bump the shared cache identifier in build.py and prod/sw.js before rebuilding. Keep the previous deployment available until cold startup has been verified on target devices.

Run python build.py and python verify.py from the extracted directory. See checks.txt for one run. Tests include simulated browser elements and service worker events, real loopback HTTP, SQLite, generated test secrets and mocked external providers. Timings exclude rendering and network latency. The directory comparison checks byte equivalence to the supplied snapshot, not current administrative boundaries. This is an engineering preview for fictional records. Independent clinical, security, accessibility, Android and provider acceptance testing remain outside this release.

Local Razorpay test integration · 21 December 2026

Pricing is intentionally unconfigured. No customer checkout, recurring mandate or live payment has been created. The sample workspace and core features including emergency guidance work without billing.

## See the current state

Start the local staff edition below. Sign in as administrator. In Local team choose Subscription settings. The application shows Checkout disabled. Other roles cannot call the subscription endpoints. One subscription is scoped to one local team database. Only the new aggregate Team activity report is gated. The subscription is independent of the individual staff workspaces.

## Optional provider sandbox

No provider credentials or plans ship with this project. For a future test, configure the following in the server process environment only, then restart. Leave them unset to keep checkout disabled. Do not send secrets in chat, commit them or put them in the HTML.

- RAZORPAY_KEY_ID must be a test key ID.
- RAZORPAY_KEY_SECRET must match that test ID.
- RAZORPAY_WEBHOOK_SECRET must be separate from the API secret.
- RAZORPAY_PLAN_ID must identify an existing test plan with one month per cycle and INR currency.
- PRICE_PAISE must match the test plan amount in integer paise. There is no default.
- BILLING_CYCLES is the explicitly chosen number of monthly charges from 1 to 120.

The administrator reviews the plan and creates a test subscription. The checkout link goes to Razorpay. Opening it and returning does not grant access. Only a matching signed subscription.charged event for the configured plan, captured amount, currency and subscription can establish a paid period. A cancelled or paused subscription cannot access the report. The cancellation button requests immediate test cancellation. Refresh status reads the local event ledger. Last 12 charges appear for the current subscription. Team and patient information are excluded from the creation request. The application stores provider IDs, event identifiers and subscription metadata in the local team database.

The receiver is POST /razorpay/webhook. It requires the unaltered body, X-Razorpay-Signature and X-Razorpay-Event-Id. Localhost cannot receive external webhooks directly. A real sandbox trial needs a separately secured HTTPS receiver for that route alone. Never publish the staff server. Use Razorpay test events for charged, activated, authenticated, paused, resumed, pending, halted, completed and cancelled. Check successful renewal, failure and cancellation against the provider dashboard. If creation returns an uncertain result, a reconciliation marker blocks automatic duplication. Compare with the test dashboard and request developer reconciliation before another attempt.

## Verification and release boundaries

Run python build.py then python verify.py. The suite uses temporary SQLite databases, fictional accounts and simulated Razorpay responses with generated keys. The arbitrary test fixture amount in test-billing.mjs has no effect on runtime configuration. No Razorpay account, external webhook, real checkout or customer charge was tested. Before any commercial launch, implement refund and dispute handling, billing reconciliation, customer identity and invoice workflows, account recovery, deployment hardening, legal and clinical review. Live credentials are rejected by this edition.

Provider references
- https://razorpay.com/docs/api/payments/subscriptions/create-subscription/
- https://razorpay.com/docs/webhooks/subscriptions/
- https://razorpay.com/docs/webhooks/validate-test/
- https://razorpay.com/docs/api/payments/subscriptions/cancel-subscription/

## Start the staff edition

1. Extract the entire ZIP. Install Node.js 24 if required.
2. On Windows run Start-FieldGuide.cmd. On other systems run node server.mjs from the extracted folder. Keep the terminal open. Navigate to http://127.0.0.1:8765/ on that same computer.
3. On first launch, enter the one-time setup code shown in the launcher window. Choose an administrator username and a unique password of at least 12 characters. There is no password recovery. Restarting before initial setup generates a different code.
4. Open Local team → Manage accounts to create fictional staff users. Give the ASHA worker, ANM and Medical Officer the same assignment to test a review. Sign out before switching users.
5. Stop the server with Ctrl+C. The account database stays in .fieldguide62/staff.sqlite under the operating system user's home directory. Keep this folder private. Never distribute it with the source archive.

## Limits of the local preview

The server binds to loopback. Do not proxy it, expose it to a network or upload its database to Vercel. The sample workspace remains accessible separately. All built-in household examples are synthetic and bundled for every user. Staff login protects server-held workspaces and team operations. It does not turn the sample catalogue into a private patient register.

| Role | Team permissions |
| --- | --- |
| ASHA worker | Submit review requests and see own requests |
| ANM | Check assigned requests and acknowledge referrals |
| Medical Officer | Review checked requests and acknowledge referrals |
| Supervisor | Close reviewed requests across assignments |
| Administrator | Manage accounts and monitor queues |

A sender can close their own acknowledged referral. Acknowledgement records an action within this local system. It does not prove patient transfer, SMS delivery or medical treatment.

The browser encrypts each staff workspace using a password-derived AES-GCM key before saving. The account verifier uses a separately salted scrypt hash. Usernames, roles, assignments, queue metadata, tracking codes and activity timestamps remain readable in SQLite. Administrators currently choose initial staff passwords, so use synthetic accounts only. Sessions are held in server memory with a five-minute inactivity limit and eight-hour maximum. The client also locks after five idle minutes. Signing out or disabling a user invalidates their token. A server restart requires fresh sign-in. A failed or conflicting save requires an encrypted backup before reopening.

Before real use, address independent account enrolment, password changes and recovery, MFA, data retention, device access, central identity, strict browser script controls, independent security testing and clinical/privacy review. No live accounts, real patient data, OTP or billing are included. Test results cover an actual local HTTP service and a simulated browser document. Windows startup and interactive staff screens have not been verified on a physical device.

## Offline learning and assistant


Open FieldGuide-7.1.html for a standalone offline session. No model or API key is required. The standalone HTML contains the searchable content. Its browser may limit storage or PWA installation. The optional model server runs locally on your computer.

On Windows with Node.js 24, extract the entire ZIP and open Start-FieldGuide.cmd. Alternatively, run node server.mjs from this directory, then open http://127.0.0.1:8765/ on the same computer. Keep the terminal open. Stop with Ctrl+C. The server listens only on loopback and serves only the app files. There are no third-party npm dependencies.

Open Ask, leave Auto selected and try the following.
1. What is 27 multiplied by 14? Expect 378. Try "20 percent of 450" or "subtract 3 from 7".
2. Why is the sky blue? Check the NASA source. Follow with "What about sunset?"
3. Explain photosyntesis in simple words. Check that the spelling variation finds the photosynthesis card.
4. What is diabetes? Follow with "What are its symptoms?" and then "Why does the sky look blue?" to exercise topic switching.
5. Switch to Protocols only. General learning is disabled in that mode. Use New chat to reset.

## Optional model setup

The standalone file is offline-first. OpenAI and Ollama connections require the bundled server. Supply environment variables to its process, then restart it. Never place API keys in HTML, Git, browser storage, or the ZIP.

- For a local Ollama installation, set FIELDGUIDE_OLLAMA_MODEL to the name of an already installed local text model. Check ollama list. Start Ollama on 127.0.0.1 port 11434. Choose a local model without remote inference to keep computation on the computer.
- For OpenAI, configure OPENAI_API_KEY privately and set FIELDGUIDE_OPENAI_MODEL to a Responses API text model enabled in your API account. Use your provider spending controls. Each confirmed online request can incur API costs. Do not expose the loopback gateway publicly.
- Refresh the page. Try "Why is the sky blue?" then use Explain on device or Explain online. Confirm only if you want to use the provider. "How does gravity work?" tests a topic without a saved answer. The UI indicates configured connections, which can still fail if the provider is unavailable. The original saved card remains visible on failure.
- A browser with an available built-in LanguageModel can also offer on-device English generation for eligible general learning questions. No downloaded model weights are included. Free-form prompts are never sent to the remote lesson service.

The gateway accepts a fixed public card or topic ID and a language code only. It constructs a provider request from 38 public science and computing cards or 30 approved topic titles. It rejects medical cards, arbitrary text and patient fields. Online generation requires an explicit button press and confirmation. Local and online responses are labelled. Generated explanations can be wrong. Online requests are configured with store false. Provider processing rules still apply.

## Implementation and limits

The manual now has 327 saved cards, alongside 1,008 medical topics and 107 protocol sections. Retrieval uses indexed questions, aliases, weighted term matching and limited typo correction. Version 7.0 added the section search model described in RELEASE-7.0.md. The calculator supports a single operation on two numeric operands. Conversation continuity is limited to supported follow-ups. Unknown questions can return a clear no-match result. The library is static, not a live web search. Do not use this synthetic prototype for clinical decisions or real patient records.

The source builds on FieldGuide 7.0 and the original December 18 HTML. This is a separate build. It does not import another domain's saved visits. The hosted 5.1 app and commercial billing are outside this package.

## Reproduce checks

Run python build.py and python verify.py with Python 3.12 and Node.js 24. Build regenerates prod/index.html, check.js, lessons.json and the headers. The full question handler runs against a simulated document in test-ui.cjs. test-server.mjs uses a real loopback server with mocked providers. checks.txt records the results. For this preview, open Workspace & field tools for assignments, alerts and plans. Open Library & AI settings under Ask to access models. Ctrl+Enter submits a question. No real provider inference, Android test, clinical validation or live Vercel deployment was performed for this release. Confirm offline cold start, device storage, provider latency and authorisation before rollout.

## Browser setup
In Ask, supported Chrome installations can display Set up device AI. After consent Chrome can download a model. Test device AI runs a short inference check. The hosted static build has no cloud credentials. Use the loopback server for optional provider integrations.

## Finding healthcare in 7.1
Choose Find healthcare from Today or Ask. Nearby performs an on-device calculation on two independent reference sources. By district shows the undated NIC directory. See RELEASE.md for exclusions and attributions. GPS preview requires a secure context and permission. The optional Check live map button sends a two-decimal area centre to overpass-api.de in a GET URL. Google Maps area links send three decimals only when opened. A map can be wrong or stale. Confirm locations, hours and available services directly.

## Keeping reports
Open encrypted workspace from the village BEFORE entering aggregate figures. Choose Create, use a unique workspace ID and a long passphrase, then reopen the village. Save encrypted report. After restart, unlock the same workspace on the same device and origin. Clearing browser storage or losing the passphrase can lose data. Use encrypted backups. Reports do not migrate automatically between sites. Only the personal encrypted workspace saves these figures across sessions. The public tab uses unencrypted session storage. Staff previews discard edits when the panel closes. Text reports are unencrypted. Use fictional or public aggregate data only. No live patient, government surveillance or stock feed is connected.
Run CHROME=/path/to/chromium python test-nearby.py and test-village.py with Playwright installed. Location and network fixtures are simulated. Run node test-release.mjs for directory parity and offline caching.

## 6.7 release review — commercial release blocked
Sixteen selected institutional records. Data from district hospital listings at https://coimbatore.nic.in/public-utility-category/hospitals/ (5), https://tiruppur.nic.in/public-utility-category/hospitals/ (4), https://erode.nic.in/public-utility-category/hospitals/ (4), https://nilgiris.nic.in/public-utility-category/hospitals/ (3). Checked 2026-12-21 against the pages only. Two uncertain phone formats omitted. No independent calls or operational status checks. Review reuse terms and refresh before distribution.
In 7.1 the optional external search uses an explicit GET with a coarser area. Independent Maps links send rounded coordinates only on click. District records are bundled and searchable offline. Public Overpass is for evaluation only. Provision a supported provider and update connect-src, disclosure, endpoint and tests before launch. See https://dev.overpass-api.de/overpass-doc/en/preface/commons.html
Local evidence in checks.txt. Browser fixtures test-village.py and test-nearby.py cover input validation, district filters, failed feed, map links, tab isolation, GPS simulation and encrypted persistence. No proof of live provider availability. Server tests use loopback and disposable accounts only. No live payment or staff backend deployed. Inline event handlers remain allowed. Recheck delivered headers on production hosting, remove inline handlers, complete independent security/privacy and clinical review, test backups and recovery on actual devices, and approve incident response before any real patient use. No pricing configured.
