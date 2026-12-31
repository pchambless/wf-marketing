# Marketing page hero: handoff (2026-12-31)

**Goal:** try the frontend-design skill (Paul just added it) on the header and hero, and compare with this draft.

**Files**
- Draft: `drafts/hero/index.html` (uncommitted; outside `site/`, so never deployed)
- Live source: `site/index.html`, `site/css/style.css`
- Preview: `wf-marketing-draft` in wf-agents `.claude/launch.json`, http://localhost:8011

**Paul's feedback:** the mockup is pretty good, but the green is too dark (`--green` #0f3f2b, `--green-deep` #0a3021).

**Keep**
- Headline, intro, button and step wording as is (search terms).
- Start Free Trial stands out more than Login.

**Suggested next step:** keep this draft; make the skill's version in a separate folder with a lighter color direction, so the two can be compared.

**If adopted**
- Carry the style through the rest of the page.
- Self-host the fonts (Gabarito, Figtree); the draft loads them from Google.
- Decide on dark mode: the live site has one, the draft does not.
- Live bug: below 768px, `nav { display: none }` hides the whole menu, including Login.
- The "We're live!" banner was left out of the draft; decide whether to retire it.

No commit or deploy without Paul's OK.

**Update, same day: draft 2 made with the skill**
- `drafts/hero-2/index.html`: light green, yellow shelf edge, same wording. The five steps are five objects on a shelf, with lot codes on their stickers.
- `drafts/compare.html` shows both. Preview: `wf-marketing-drafts` in wf-agents `.claude/launch.json`, http://localhost:8014/compare.html
- Draft 2 keeps the whole menu on phones. Its font (Sofia Sans) also loads from Google; self-host if adopted.
- Draft 2 wording changed at Paul's request: headline ends "That Won't Break the Bank"; small line adds "then $30 a month". Keep "for Small Food Makers" in the live page title for search. Audience stays food makers of any size.
- Paul is leaning to draft 2. Nothing committed or deployed.

**Update: draft 2 is now the whole page**
- Wording is the live page's except: recall (customers only "when you log your shipments"), shipments (not accounting software), "Ingredient Types" removed from step 1.
- The "What You Get" cards became a short "Also Included" list. Add Co-Pack and Resell there once a maker is really using them.
- Screenshots retaken 2026-12-31 from the **Demo Account** (Paul: not the Test Bed) with `scripts/retake-screenshots.mjs`; its header says what it needs running. The Demo kitchen is named "Kitchen Hub - High Ridge"; the script shows "Main Street Kitchen" in the pictures only.
- The live site still has the old three; the worksheet one shows "Meal.Basic stuff" and people's names. "Ingredient Types" is now "Purchase Type" in the app.
- Not carried over: the live page's head tags (search description, canonical, og, JSON-LD), countdown banner, commented-out video slots, card link to feature pages.
- Not built: a nudge at release time when a page behind a screenshot changed (the script's SHOTS list names the pages).

**Update: draft 2 is in `site/` (2026-12-31)**
- New: `site/index.html`, `site/css/home.css` (home page only), `site/fonts/` (Sofia Sans, open license), three screenshots, `scripts/retake-screenshots.mjs`. Search tags kept from the live page. Preview: `wf-marketing`, http://localhost:8000
- Decided: light only, no dark mode; "We're live!" banner off the home page (countdown.js and launch.json are now unused). Footer links keep the six feature pages reachable.
- Left as they are: feature and privacy pages (old look, "Whatsfresh V2" header) and the commented-out video slots (in git history).
- Committed 2026-12-31 with Paul's OK. To launch: `bash market-deploy dev`, look, then `bash market-deploy prod`.

**Update: the pepper story is real Demo Account data (2026-12-31)**
- Entered in the live app's Demo Account, meant to stay: Red Peppers lot RP-261028-1 -> Hot Pepper Jelly PJ-261103-1 -> Corner Market, and -> Hot Sauce HS-261109-1 -> Hilltop Foods. Same names and lot codes as the drawing in the recall section. No practice drill was needed or started.
- All pictures now follow that lot, and the recall section has a new one, `site/features/recalls/images/recall-report.png`. Dev gets the data from its nightly copy.
- Task 1188 puts the tree report behind the "Rpt: Ingr Trace" button and drops "Rpt: Ingr Tree". After it ships, change that label in `scripts/retake-screenshots.mjs`.
- The Batch Mapping feature page picture is retaken from the same jelly batch (`batch-mapping` in the script). Intuitive Interface (Spices) and Shopping Trips (Oct 28, Red Peppers) are retaken too, and Recall-Ready now shows the recall report. Its old Recall Plan picture is still in the folder, unused.
- Live on prod since 2026-12-31 (62bb637). All Demo Account food ingredients now have purchase sizes, and the Spices picture is retaken; that picture is committed, not deployed yet.
