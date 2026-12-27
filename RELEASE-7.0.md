# FieldGuide AI 7.0

22 December 2026 · Phase 10 · Evaluation with fictional examples only

## Try the update

1. Open FieldGuide-7.0.html for offline use, or open the web app and wait for “Offline copy ready” before disconnecting. The app's version appears beside its name. For the separate staff edition, use Start-FieldGuide.cmd with Node.js 24 on a local test machine.
2. Choose Ask FieldGuide. Try “How do kidneys filter blood?” and select Read section. This opens the saved passage in the app. External source links require an internet connection.
3. Ask “Compare type 1 and type 2 diabetes”. On wide displays the two articles sit next to one another. On small screens scroll to see the second entry.
4. In Health topics, search for “scurvy”. Inside the articles finds the relevant section even though the word is absent from article titles. Press New chat to clear the current question and context.
5. Test the urgent response only with a fictional case. Do not place a test call. Never rely on the app to rule out an emergency.

The new site is separate from 6.8.1. The app does not migrate stored records across domains. Keep any earlier installation until its data has been appropriately secured. Do not enter identifiable patient information.

## What runs on the device

The 1,008 existing MedlinePlus topics contain 2,989 sections. The new index covers the headings, paragraphs, titles and aliases. It is separate from the 107 field protocol sections and 50 medicine summaries. The same code runs in the website and the standalone copy.

- The training script learns a 48-dimensional latent semantic model from public topic text using TF-IDF and truncated SVD. The bundled model includes 4,788 quantized term vectors and 2,989 section vectors. It is a small search model.
- The browser combines BM25 lexical ranking with vector similarity, word coverage, heading and topic matches. The article browser exposes related sections even where the automatic answer has insufficient evidence. Ranking scores are not probabilities.
- Automatic answers are conservative. The app uses extractive retrieval, showing source passages and links for matched questions. Punctuation and some lists are reformatted. Two short summaries of heart function and water use cite NHLBI and CDC. Protocol and medicine rules are kept separate. Matched danger rules take priority over general search. An unsupported question can get a broader article, clarification or no match.
- When an eligible local language model is available, selected answers offer Find key points on device. This optional retrieval-augmented step asks the model to select a sequence of identifiers for the retrieved public passages. The app validates these identifiers and displays the saved text. It does not send the typed question or patient records to this feature. Incompatible or invalid output leaves the source in place. There is no bundled large language model, active hosted medical inference service or automatic external lookup.
- Articles are primarily English. Existing support for selected Hindi, Tamil and transliterated phrases remains. Broad passage matching is English-first. Local article content is a snapshot dated 17 December 2026. Consult qualified local reviewers for India-specific guidance.
- Existing optional general education, speech, location and external links have separate processing and connectivity requirements. Review README.md for details. The public edition has no active payments, staff backend or production patient database.

## Engineering checks

The 30 examples in eval70.json were chosen during development to check known 6.8.1 gaps. They are a regression suite, not a held-out accuracy study. In a simulated DOM, the answer contained the expected terms in 5 of 30 cases on 6.8.1 and 30 of 30 on 7.0. The new tests also check for the specified reference titles, URLs and terms in the selected passages. See baseline-681.txt and checks.txt. Tests of the optional local model use a simulated response. No live model or physical Android device was validated.

Run from the extracted directory using Python 3 and Node.js 24.

1. Run python build.py then python verify.py. The normal build checks that the saved index matches the source text. It requires no model download.
2. For browser checks install Python Playwright and set CHROME to a local Chromium executable. Run python test-70-browser.py, python test-care-browser.py, python test-village.py and python test-nearby.py.
3. To compare with a separate 6.8.1 package run node test-70.cjs PATH_TO_681. It needs the extracted directory with check.js and prod. Run node test-70.cjs alone to test this build.
4. Only if rebuilding the index, use python train70.py with NumPy 2.3.5, SciPy 1.17.0, scikit-learn 1.8.0 and threadpoolctl. Then update the cache ID in build.py and prod/sw.js, rebuild and rerun all checks. Publish only the seven files inside prod.

## Limits and review

Poor matches, missed emergencies, incomplete comparisons and false alarms remain possible. Offline references cannot establish a diagnosis or personal treatment plan. Check the full context before relying on a passage. Clinical sign-off, content permissions, regional-language evaluation, verified facility coverage, independent security review and commercial payment acceptance remain outstanding. The live facility provider issue is outside this update. Pricing stays unset. See REVIEW-6.7.md and REVIEW-6.8.1.md for the earlier reviews.

## Source references

- [MedlinePlus health topics, US National Library of Medicine](https://medlineplus.gov/healthtopics.html)
- [NHLBI, How the Heart Works](https://www.nhlbi.nih.gov/health/heart)
- [CDC, Water and Healthier Drinks](https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html)
- [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api)
- [Ollama structured output](https://docs.ollama.com/capabilities/structured-outputs)
