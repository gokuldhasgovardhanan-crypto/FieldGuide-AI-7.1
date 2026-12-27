# FieldGuide 6.8.1 · Health and medicine
22 December 2026 · Evaluation with fictional cases only

Open Ask and enter a general health question. Ask can show a source article, a shorter answer or a local protocol. Browse Health topics for the full offline index. Open Medicines and type a generic name to see selected uses, possible side effects and a source link. Links use the internet. The directory and standalone package do not need a model subscription. There is no guarantee that a question will be understood or answered correctly.

## Coverage and evidence

The knowledge base includes 1,008 health topics supplied in the earlier MedlinePlus snapshot and 50 manually written medicine summaries. See medicines.json for per-ingredient source URLs. Information was checked against NHS and MedlinePlus pages on 22 December 2026. Additional health references in health68.js include CDC, NIDDK, FDA and NHS pages. Labels and recommendations can differ between countries. These are selected sources, not local prescribing guidelines. No Indian brand is identified by name alone.

The 1,008-title test asks a single predictable question per saved title. It checks routing to a matching article or alternative education entry. It cannot measure open-ended accuracy. The medicine tests check saved uses, side effects and personal dosing boundaries for each ingredient. The case tests cover English and selected Hindi, Tamil and Tanglish phrases. Most full answers are in English. Automated checks use synthetic cases. See checks.txt for results and test-care.cjs for assertions. Use Python 3, Node.js 24 and Playwright with Chromium. Run python build.py, python verify.py, then set CHROME to the browser executable and run python test-care-browser.py, python test-village.py and python test-nearby.py.

## Limits before clinical or commercial use

This update uses offline retrieval and rules. It does not train a new medical language model. Personal diagnoses, dose calculation, changes to prescriptions and interaction clearance are outside scope. A danger rule can miss a real emergency or misread an educational question. Do not use these tests as clinical validation. Require qualified review of content, local protocols, regional language coverage, urgent scenarios and real-world questions. Review content permissions, data protection and infrastructure before commercial use. Existing limitations on provider availability and production security remain in REVIEW-6.7.md. Public builds are static. Customer payments remain disabled. Workspaces stay on the original device and site unless explicitly exported and restored.

## Changes since 6.8

A new check runs before medicine and article lookup in both automatic and protocol modes. It handles additional reports of difficulty breathing, sudden colour changes, reduced responsiveness and possible stroke. It uses the existing emergency message. The Ask screen now carries an emergency contact even if a question is misunderstood. The app recognises more wording about reflux, selects matching article headings and handles selected vaccine questions. The web version uses a new offline cache. Close all FieldGuide 6.8 tabs and reopen online to finish installing this build. The browser title should show FieldGuide AI 6.8.1.

Additional tests cover 25 urgent phrases in each question mode, five non-urgent phrases that should not trigger the new emergency rule, selected questions and an offline reload in Chromium. Some wording still may be missed. The reference checks and software tests do not establish clinical safety. Use only fictional information for evaluation.

## References for the patch

- [NHS guidance on serious illness in young children](https://www.nhs.uk/baby/health/is-your-baby-or-toddler-seriously-ill/)
- [NHS guidance on colour changes](https://www.nhs.uk/symptoms/blue-skin-or-lips-cyanosis/)
- [NHS stroke symptoms](https://www.nhs.uk/conditions/stroke/symptoms/)
- [NHS heartburn and acid reflux](https://www.nhs.uk/conditions/heartburn-and-acid-reflux/)
- [Government of India emergency response system](https://112.gov.in/)
