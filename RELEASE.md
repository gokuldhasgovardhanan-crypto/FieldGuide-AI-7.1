# FieldGuide AI 7.1 • Find healthcare
22 December 2026 | Evaluation with fictional cases and public points

## Try it

- Choose **Find healthcare** from Today or Ask. Enter 11.017 and 76.956, a public test point in Coimbatore, then choose **Search nearby**. At 5 km this build returns 25 named community map entries and no eligible NIC points. Widen the radius to 10 km and search again to see both sources. These are checks against fixed data. Confirm services before travelling.
- Choose **By district**, then **Tamil Nadu** and **Coimbatore**. The snapshot contains 284 entries under this historical district name, including 33 listed as primary health centres. Use the type and text filters. A village opened through the India directory preselects a district only where its state and district match. A PIN search selects a village and does not infer a facility location.
- The India village index, the 16 selected Tamil Nadu hospital contacts and the two new indexes serve different purposes. The geographical reach of the village index does not imply comprehensive facility coverage. No ABDM/HFR API is connected.
- For a single-file offline copy open FieldGuide-7.1.html in a current browser. For a hosted installation wait for Offline copy ready. The app and both facility files must be installed before disconnecting. Local records do not migrate across website domains. Avoid real personal data.

## What users can rely on

Device search orders records within each source by approximate straight-line distance. It uses a point rounded to three decimal places and a radius of 5, 10 or 25 km. The two sources can overlap. Do not add their counts. A zero means no results in the selected snapshot and radius. Missing records, stale names, shifted districts, inaccurate coordinates and permanently closed sites are possible. We have not confirmed opening hours, capacity, bed availability, telephone service or emergency capability. These results cannot establish that a facility can accept a referral.

The application checks each data file's SHA-256 digest against the build, verifies the files during offline installation and handles failures separately. The downloaded JSONs contain public facility data only. The two bundled directories are independent. No joining, conflation or cross-source deduplication is attempted.

## Dataset provenance

[India Geodata catalogue, downloads and hashes](https://yashveeeeeeer.github.io/india-geodata/datasets/healthcare-facilities/), accessed 22/12/2026.

1. National Informatics Centre, NIC HealthGIS, year unknown. INDIA_HEALTH_FACILITIES_NIC.geojson, India Geodata, undated edition accessed 22/12/2026. [Source file](https://github.com/yashveeeeeeer/india-geodata/releases/download/healthcare/facilities/INDIA_HEALTH_FACILITIES_NIC.geojson). Published under [Government Open Data License – India](https://www.data.gov.in/government-open-data-license-india) as identified by the catalogue. No official endorsement. Source SHA-256 is 2a9100cfa6ed33c90a3888e40b63400d876106d64ba4ab9148f3c0fd3c616f70.
   
   The importer selects named centres, cleans labels, normalizes selected state names, groups by historical district, removes duplicate output rows and uses four-decimal coordinates. Invalid points and coordinates shared after rounding receive no distance. The output contains 141,507 directory records in 532 source groups, 115,088 with distance points, from 147,957 input features. Only five categories are represented. District groups and legacy jurisdiction labels are source metadata, not current national coverage.
2. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), regional extracts by Geofabrik, India Geodata, osm-healthcare-2026-11-27.geojson.zip, snapshot 27/11/2026, accessed 22/12/2026. [Source file](https://github.com/yashveeeeeeer/india-geodata/releases/download/osm-polygons-2026-11-29/osm-healthcare-2026-11-27.geojson.zip). Source SHA-256 is 3d5e97649e2232ca24ed8714657c69346b368447502678e7553c54bd3a5d39a6.

   The separately distributed adapted database prod/mapped71.json remains available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The app offers a direct download under Data sources and limits. The importer selects 6,125 named hospital and clinic sites from 6,855 features and estimates the midpoint of the largest polygon's bounding box. A midpoint can lie outside a building. It is unsuitable as an entrance or routing destination.

The catalogue hashes establish file integrity only. Review original provenance, redistribution rights and regional data quality before commercial use. The separate institutional contacts retain their district website references in the app and REVIEW-6.7.md.

## Online lookup and privacy

Local search uses first-party static files or their offline copies. No search point is sent to a third-party service by that search. Preview GPS uses the browser's location capability. The optional **Check live map** action sends a two-decimal area centre via HTTPS GET to overpass-api.de. The URL and IP address can be logged by the service. The 5.8 km request allows for rounding. Up to 150 named candidates are filtered to 5 km from the displayed point. The app shows up to 12, subject to source coverage and query limits. A fresh response is a map query, not a check of operational availability. The app cancels the request after 11 seconds. Failed, partial, busy, empty and offline states are distinct from the directory results. Google Maps area links share the three-decimal point on click. Facility map links open the facility's approximate marker. Do not enter private patient locations.

Public Overpass is optional and intended for evaluation. The previous live service failure has no proven single root cause. A supported provider and live field tests are still required before release. See [usage guidance](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html). To prepare an alternate build run python build-provider.py with the operator-approved bare host of an HTTPS Overpass service that allows GET and CORS. The tool updates the host, notice and cache ID. Confirm privacy terms and test before deploying.

## Build and test

Use Python 3.12, Node.js 24 and Playwright with Chromium. Set CHROME to the browser executable. From this extracted folder run python run-checks71.py. It rebuilds the application and executes the local regression checks. The included checks.txt records one run. Test cases use simulated providers, synthetic reports and public coordinates. Screen sizes are browser simulations. No actual clinical decisions or patient records were used.

Both public indexes are included under prod. To regenerate them independently, run python prepare71.py with the original NIC GeoJSON and the OSM ZIP paths in that order. The importer checks both published digests first. Review future editions before changing the pins, metadata, labels and regression cases. For a changed release assign a new matching cache ID in build.py and prod/sw.js. Run the full suite. Publish only the nine files inside prod. The staff server is loopback only. Never deploy the full engineering archive.

Clinical review, independent security and privacy testing, rights review, field validation on low-end Android, facility updates and payment acceptance remain outstanding. Checkout is disabled and pricing is unset.
