# FieldGuide AI 6.7 · Hold commercial launch
Review site https://fieldguide-ai-67.vercel.app/ · 21 December 2026

## Live acceptance
The Vercel page loaded. PIN 641402 → Appanaickenpatti → Coimbatore showed five district listings. Filtering 641018 returned Coimbatore Medical College Hospital. The rounded public point 11.017, 76.956 generated a Google Maps search link. Live Overpass POST returned no usable listing or error status in this browser. No cause established. Links were inspected, not independently rated for accuracy. The app did not substitute district records for nearby results.

## Test scope
- Local verify.py passed. See checks.txt for the test log. The release checks include content hash consistency, selected secret patterns, simulated cache scope and directory integrity.
- Loopback tests covered registration, permissions, assignment separation, logout, account disablement, expiry, stale writes and encrypted data after restart. Razorpay events were simulated. No real transactions or credentials were used.
- Chromium tests passed with synthetic fixture data, including GPS preview, rounded POST, response ordering, unavailable service, four district counts, report filtering, encrypted persistence and report validation.
- The public deployment contains seven static files. This is not a full audit of live staff systems, production response headers, payment gateways or actual patient data flows. No clinical clearance or commercial certification.

## Before any release
1. Contract or provision an approved Overpass-compatible host with HTTPS, CORS for the chosen site, POST /api/interpreter, agreed location handling and monitored capacity. Use a bare DNS host only. No provider keys belong in the client. With CHROME set to Chromium, run python build-provider.py HOSTNAME to build a separate review ZIP with updated disclosure, connection policy and cache version. The tests mock the provider. Recheck real responses at multiple public points and rural coverage on target devices. The public endpoint is unsuitable as a production dependency.
2. Confirm licensing and update ownership for the 16 directory records. Confirm phone contacts and refresh dates. Do not present these as nationwide coverage, bed availability or operational status.
3. Have the production owner verify the delivered security headers, remove remaining inline event handlers, and finish independent application and infrastructure review. Validate staff MFA, backup restoration, retention and consent, audit logging and incident response before collecting any patient data.
4. Validate the actual clinical workflows with qualified reviewers. Keep billing disabled until product terms, pricing, payment reconciliation and test-provider acceptance are complete.
