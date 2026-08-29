# Exporting to Affinity, Alongside Illustrator — Research & Implementation Plan

**Status as of 2026-08-12 (final for this development cycle): Option A shipped and is the
recommended path. Option B was built, tested against real data, and deliberately demoted to
experimental — see Section 6.** Everything below Section 5 was written earlier in this cycle, while
Option B still looked like the likely long-term answer; Section 6 is the corrected, final picture
after actually building and stress-testing it. Read Section 6 first if you're catching up — the
rest of the document is preserved as the real record of how that conclusion was reached, not as
current guidance on its own.

---

## 0. TL;DR for anyone picking this up

- **Ship this:** per-frame SVG export (already built) + Affinity's native `File > Place`, one SVG
  per page of a Layout (Publisher-style) document. Fully native, nothing this plugin builds can
  break it. Validated with a real exported SVG loaded via Affinity's own importer — correct
  structure, correct render.
- **Don't rely on this yet:** `Affinity_Import_Script_EXPERIMENTAL.js`, a native script that
  recreates frames as artboards directly via Affinity's scripting API. Built, and does work — but
  three separate real bugs were found and fixed in it over the course of testing (invisible
  transparency defaults, rounded-corner artboard backgrounds, no named/reusable styles at all in
  the API), and after fixing all three the user's real multi-frame deck still had unresolved issues.
  Affinity's scripting API is itself openly in beta; this looked like a pattern, not bad luck.
- **One more real bug found, unrelated to any of our code:** Affinity's own PDF export corrupts
  large/light-weight text that has negative `letter-spacing` (confirmed: identical text rendered
  correctly on-canvas, then came out with stray diacritical-mark glyphs scattered across it in the
  exported PDF). Reported to Affinity directly. If your deck uses tight-tracking display headlines,
  test PDF export on one before trusting the final output.

---

## Original research framing (predates the build-and-test work in Section 6)

**Status: research only, no code changed.** This document answers two things: (1) why your SVG
opened blank in Affinity, and (2) what it would actually take to support Affinity as a real second
export target, given how different its automation model is from Illustrator's. All claims about
Affinity's current capabilities below are from live web research done today (2026-08-11), not
training-data memory — this space has moved a lot in the last year and stale assumptions would be
actively misleading.

---

## 1. Why your SVG opened blank in Affinity

I checked this against your own exported SVG rather than guessing.

**Ruled out:** the multi-frame canvas size. I suspected the combined SVG's root `viewBox` might only
cover one frame's dimensions while later frames sit outside it via `transform="translate(...)"`
(which would make a strict SVG parser clip them to nothing). Checked
[code.js:1317-1322](../Export_to_Illustrator_Figma_Plugin/figma-plugin/code.js:1317): `totalW`/`totalH`
are correctly computed as a running max over every frame's actual right/bottom edge, and
[ui.html:613-622](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html:613) uses that for the
`viewBox`. This part is fine — not the cause.

**Leading hypothesis: `clip-path`.** Every frame is wrapped as
`<g id="f0_Frame" clip-path="url(#f0_clip0_...)">`, referencing a `<clipPath>` defined in `<defs>`
(confirmed in your actual export SVG). This is valid, standard SVG — but it's also exactly the
category of feature multiple independent reports flag as unreliable in Affinity's SVG importer:
users describe objects that "appear scattered, faint, or invisible" or a blank canvas specifically
tied to "clipping, masking, filters, etc." that Affinity's importer doesn't resolve the same way
browsers/Illustrator do — sometimes clipping content down to nothing instead of just ignoring the
clip. ([Affinity Forum](https://forum.affinity.serif.com/index.php?%2Ftopic%2F219593-affinity-designer-svg-import-not-visible%2F=))

**Other known Affinity SVG-import failure modes**, any of which could compound the above:
- Transform-origin handling that leaves imported content positioned off-canvas until manually reset.
- Nested-transform interpretation differences between renderers (our SVG nests a per-frame
  `translate(...) scale(...)` group inside the clipped group inside the root — three coordinate
  systems deep).
- Community advice specifically suggests: open the SVG in a plain browser first to confirm the file
  itself is valid (it will be — Illustrator and browsers both render it fine), then try re-saving
  as PDF and opening that instead as a diagnostic.
  ([LightBurn forum discussion](https://forum.lightburnsoftware.com/t/persistent-svg-import-problems-from-lb-to-affinity-designer-2024-clean-geometry-fails-to-render/170509))

**Suggested quick diagnostic (no code change needed):** take one exported SVG, strip everything
down to a single `<clipPath>` + one clipped rectangle by hand, and open just that in Affinity. If it
still fails to render, `clip-path` is confirmed as the culprit and the fix is mechanical (bake the
clip into the path geometry itself before export, or drop clip-path entirely for shapes that don't
strictly need it). If it renders fine, the cause is elsewhere (most likely the triple-nested
transform) and the same bisection approach narrows it further.

---

## 2. The real architectural gap: Illustrator's ExtendScript vs. Affinity's automation model

This plugin's actual value isn't the SVG — it's the ~3,600-line JSX
(`01-create-artboards-and-merge-text.jsx`) that runs *inside* Illustrator afterward: creating real
artboards from frame groups, merging Figma's per-line text runs back into single editable text
boxes, building named Character Styles, generating color swatches from Figma Styles/Variables,
outlining strokes, fixing variable-font weights, and more. A raw SVG import into *any* app — Affinity
included — only ever gets you the "before" state that JSX exists to fix.

So the real question isn't "does Affinity open SVGs" (it does), it's **"can Affinity run an
equivalent post-processing script"** — and that answer has changed dramatically in the last year.

### Until ~2025: no, categorically
Affinity's only automation was the **Macro panel** — a Photoshop-Actions-style recorder. Macros
can't hold variables, can't branch on conditions, can't read external data, and can't create new
document structure programmatically. There was, in the industry's own words, "no scripting API at
all" before very recently.
([xda-developers](https://www.xda-developers.com/connected-claude-to-affinity-batch-edit-designs-write-scripts/))

### As of 2026: a real JavaScript scripting API now exists — but it's new and still gapped
Driven by Affinity's MCP/Claude integration work, Affinity now exposes a genuine JavaScript API via
a **Scripts panel** (`Window → General → Scripts`) that can create documents, draw shapes, apply
fills/strokes, manipulate layers, and export assets — persisted scripts, not one-shot recordings.
([affinityhub.js.org](https://affinityhub.js.org/), [Affinity Help Center](https://www.affinity.studio/help/panels-scripts-panel/))

A June-2026 community status report on the API specifically states:
- **Mature:** text/story management with paragraph & character formatting, curve/node editing,
  shape creation, raster filters/adjustments, document snapshots, network requests, and artboards.
- **Missing:** boolean/pathfinder ops, contour tool, expand stroke, variable-width stroke,
  Shape-Builder-style ops, envelope/warp — none of which we'd need for this pipeline.
- **The one gap that matters most for us:** as of that report, *creating new text frames
  programmatically* wasn't yet possible (only formatting existing ones), and there's **no API to
  link text frames into flow chains across pages** — which is somewhat academic for us since we
  don't need cross-page flow, but frame *creation* is the load-bearing capability our whole pipeline
  depends on. Version 3.3 was expected to expand this further, meaning the ground is actively
  shifting under this assessment.
  ([CreoFora forum](https://creofora.com/forum/index.php?thread%2F835-state-of-affinity-scripting-early-june-2026%2F=))

### Also relevant: Affinity itself changed shape in October 2025
Canva acquired Serif and merged Photo/Designer/Publisher into one free app, **"Affinity by Canva,"**
with a new universal `.af` file format. It still opens/imports **SVG, PDF, PSD, AI, TIFF, and
IDML** — IDML support carried over from the old Affinity Publisher.
([TidBITS](https://tidbits.com/2025/10/31/canvas-affinity-combines-photo-designer-and-publisher-into-one-free-app/),
[atlassc.net deep dive](https://atlassc.net/2025/11/29/the-great-unification-of-affinity-and-canva))

**Practical implication:** any plan here should target "Affinity by Canva" (the current app), not
the discontinued standalone Affinity Publisher — and should budget for a short validation spike
before committing to the scripting-API route, specifically because the one capability we need most
(programmatic text-frame creation) was reported incomplete within the last few months.

---

## 3. Candidate strategies

### Option A — Harden the SVG specifically for Affinity's importer
Ship a second export mode (or a config flag) that produces an Affinity-friendly SVG variant:
- Bake `clip-path`s into actual path geometry instead of `<clipPath>` references (this alone may
  fix "nothing shows" — see diagnostic above).
- Embed images as base64 `data:` URIs instead of relative `images/...` hrefs (a lone `.svg` file
  opened outside its exported folder can't resolve relative paths at all in some importers —
  currently we rely on the ZIP's folder structure staying intact, which Affinity's "File > Open"
  single-file flow doesn't guarantee).
- One SVG per frame instead of one combined multi-frame canvas (simpler for Affinity to open as
  separate documents/pages, sidesteps any nested-transform fragility).

**What you get:** individually-openable, visually correct artwork in Affinity — vector shapes,
images, basic color. **What you don't get:** merged text boxes (still split per line), named
swatches, character styles, artboards-in-one-file, any of the actual value-add work the JSX does.

**Effort:** small (days). **Risk:** low. **Value:** a working baseline, not feature parity.

### Option B — Build an Affinity-native companion script (the direct JSX equivalent)
Port the JSX pipeline's logic to Affinity's new JavaScript Scripting API: read the same baked
metadata (font/size/leading, Figma Style/Variable names, segment info) we already inject for the
JSX, and use it to reconstruct text frames, swatches, and document structure natively in Affinity.

**Why this is the "real" long-term answer** if Affinity's API matures as expected: it's the only
option that can reach actual parity with what Illustrator gets today.

**Why it's not ready to commit to yet:** the API's text-frame-creation capability was reportedly
incomplete within the last few months, and its behavior/coverage is changing release to release.
Building ~3,000+ lines of new automation logic against a foundation that might not support the core
operation we need (creating a text frame from scratch) is the wrong order of operations.

**Recommended first step, not full implementation:** a 1-2 day spike — install "Affinity by Canva",
open the Scripts panel, and directly test: can a script create a new text frame with specific
content, font, size, and fill color at a specific position on a specific page? If yes, this option
is genuinely viable and should be scoped properly next. If no, revisit when 3.3+ ships.

**Effort (if the spike passes):** large — this is a comparable-scope rewrite of the JSX pipeline's
core logic in a different language/API, likely 4-8 weeks of focused work. **Risk:** medium-high,
mostly schedule risk tied to an externally-controlled, actively-changing API. **Value:** full parity.

### Option C — IDML as the interchange format (bypass scripting entirely)
Affinity Publisher's IDML import is mature and well-supported (since Affinity 1.8, still present in
the unified app) — and IDML is a **documented, text-frame-native format**: paragraph/character
styles, color swatches, and real text frames are first-class XML structures in the format itself,
not something a post-import script has to reconstruct. If we can produce a valid IDML package
directly, Affinity's *existing, already-mature* IDML importer does the reconstruction work for us —
no new Affinity-side scripting needed at all.

Two ways to get there:

**C1 — Bridge through Adobe's own conversion tooling (fastest to test).** I have direct access
*right now* to an Adobe MCP tool (`convert_pdf_to_indd`) that converts a PDF into an `.indd` or
`.idml` file. Since this plugin (or a close variant of it) can already produce a high-fidelity PDF
(Figma's own `exportAsync({format:"PDF"})`, not yet wired into this plugin's UI but a small addition
to `code.js`), the pipeline could be: **Figma → PDF → `convert_pdf_to_indd` (outputFormat: idml) →
IDML → open directly in Affinity.** This is genuinely testable within days, using infrastructure
that already exists, before writing any custom IDML generation code.
Caveat: text-frame reconstruction quality then depends entirely on Adobe's own PDF→InDesign
converter's heuristics — likely similar in *kind* of imperfection to what our own SVG+JSX pipeline
already fights (per-line runs vs. real paragraphs), just handled by a black box instead of code we
control. Worth an actual test before judging it.

**C2 — Author IDML directly from Figma's node tree (most control, most work).** IDML is a documented
(if verbose) zipped-XML format: `designmap.xml`, `Spreads/*.xml`, `Stories/*.xml`,
`Resources/Styles.xml`, `Resources/Graphic.xml` (swatches), `mimetype`, `META-INF/container.xml`.
Since `code.js` already has full access to Figma's real node tree (text ranges, styles, bound
variables, geometry) — the same data already baked into `BAKED_FIGMA_META` for the JSX today — a
new `code.js` module could write IDML XML directly, skipping SVG and the whole
Illustrator/Affinity-script question entirely. This is a large, standalone body of work (a real XML
schema to implement correctly), but it's the only option that gives us programmatic control over
*exactly* how text/styles/swatches map, rather than depending on either Affinity's scripting API
maturity or Adobe's PDF-conversion black box.

**Important limitation for either C path:** Affinity's IDML import is one-way — you can't export
back to IDML from Affinity, only save as `.af`/legacy `.afpub`. Fine for this plugin's use case
(Figma → design tool is already one-way), just worth knowing.

**Effort:** C1 small (days, mostly testing/wiring PDF export + calling the existing conversion
tool); C2 large (weeks, comparable to a new file-format writer). **Risk:** C1 low; C2 medium
(format-correctness risk, not availability risk). **Value:** potentially high-fidelity text
reconstruction "for free" via IDML's native document model, without touching Affinity's scripting
API at all.

### Option D — Plain PDF, no reconstruction (mentioned for completeness, not recommended as primary)
Both apps open PDF natively and well. But PDF doesn't solve the actual hard problem: Figma's
line-wrapped text becomes per-line runs in *any* vector export format (SVG or PDF alike) — that's a
structural gap between Figma's box model and PDF/SVG's flat run model, not an SVG-specific artifact.
Offering "Export as PDF" as a quick universal fallback button costs almost nothing to add, but it's
a worse starting point than Option C1's PDF→IDML bridge for the exact same PDF export effort.

---

## 4. Recommended path

1. **Now, near-zero cost:** run the `clip-path` bisection diagnostic (Section 1) to actually confirm
   why the current SVG fails in Affinity, since that's an open question this research didn't close.
2. **Quick win, days:** ship Option A (Affinity-hardened SVG export mode) so there's at least a
   correct visual baseline in Affinity, independent of anything else here.
3. **Validate before committing, 1-2 days:** run the Option B spike (can Affinity's Scripts API
   create a text frame from scratch, today, in your installed version?). This one experiment
   determines whether Option B is buildable at all right now.
4. **In parallel, low cost:** test Option C1 (PDF → `convert_pdf_to_indd` → IDML → open in Affinity)
   on one real deck. Cheap to try since the conversion tool already exists; tells us how good
   "free" text reconstruction via Adobe's converter actually is before investing in anything bigger.
5. **Decide the real build** based on 3 and 4's actual results, not assumptions:
   - Option B spike passes → build the native Affinity script (full parity, biggest investment).
   - Option C1 quality is good enough → wire up the PDF→IDML bridge as the real Affinity path
     (much less code than B, leans on Adobe's converter).
   - Neither is satisfying → fall back to Option C2 (hand-written IDML) as the deliberate,
     highest-control investment.

Do **not** start full implementation of B or C2 before their respective validation steps — both are
multi-week investments, and both have a cheap, fast way to find out first whether they're even
viable in their current state.

### Status as of this session

- ✅ Step 1 (clip-path diagnostic) — moot; frames render correctly once the file-collision and
  font-ambiguity bugs (Section 5) were fixed. No evidence clip-path itself was ever the problem in
  practice — kept stripped anyway since it's a safe no-cost precaution.
- ✅ Step 2 (Option A baseline) — shipped and confirmed working: all frames export, images embedded
  correctly, layer names clean, font rendering now confirmed correct once the user's own font
  install was fixed.
- ⬜ **Not yet done: Illustrator-mode regression check.** Everything this session touched was meant
  to be additive-only (new `exportTarget === "affinity"` branches that `return` before reaching the
  existing Illustrator code path) — but that claim has never actually been verified against a real
  Illustrator-mode export since Affinity mode was added. This is the cheapest, highest-priority
  next step: export the same deck in Illustrator mode and confirm it's byte-identical to before.
- ✅ **Step 3 (Option B spike) — PASSED.** The user ran it manually (screenshot: a text frame
  containing "test" created via script, visible in the Layers panel and selected on canvas with
  full Character/Typography panels active). This directly contradicts the June-2026 community
  status this doc originally cited ("text-frame creation incomplete") — it has since matured.
  **Confirmed independently in this session too**: an `mcp__Affinity__*` tool set is now available
  directly in this Claude Code environment (`execute_script`, `render_selection`,
  `list_sdk_documentation`, `read_sdk_documentation_topic`, `search_sdk_hints`,
  `list_library_scripts`/`save_script_to_library`). Reading the real SDK source confirms this is a
  genuine, fairly rich document-object-model API, not a toy: `textframeinterface.js` (text frame
  node type, story/flow properties), `glyphatts.js` (per-run character attributes — **font, size
  (`height`), `characterSpacing`, `brushFill`/`penFill` colour, underline/strikeout, super/sub,
  optical alignment, kerning, scale, shear** — i.e. everything the Illustrator JSX's character-style
  pass currently bakes), `paragraphatts.js`, `storybuilder.js`/`story.js` (building text content),
  `fonts.js`, `fills.js`, `colours.js`, `artboardinterface.js`, `nodes.js` (typed node creation).
  `list_library_scripts` came back empty — the user's test was ad hoc, not yet saved as a reusable
  script. This means **the native companion-script path (Option B) is genuinely buildable now**,
  not just theoretically per newer docs.
- ⬜ Step 4 (Option C1: PDF → `convert_pdf_to_indd` → IDML) — not started, now lower priority since
  Option B — the higher-parity option — is confirmed viable directly in this environment.

### Recommended next step

1. **Do the Illustrator-mode regression check first** — five minutes, closes the one real risk this
   whole feature could have introduced, and hasn't been confirmed yet.
2. **Scope a real Option B build.** Since the Affinity MCP tools are available directly in this
   session now, the next concrete step is a slightly bigger spike than "can it create one text
   frame": create a small script that (a) creates 2-3 text frames on one spread with different
   fonts/sizes/fill colours, (b) creates a couple of named colour swatches and a paragraph/character
   style, and (c) reads back the result to confirm it matches. That tells us whether the SDK's named
   style objects (the Affinity equivalent of Illustrator's `characterStyles`/`swatches`) exist and
   are settable from script — the one piece not yet confirmed and the direct analog of the
   Illustrator JSX's Pass 2/4 (named swatches, named character styles). If that holds, the shape of
   an Option B build becomes: feed the same tagged/baked SVG+metadata this plugin already produces
   for Illustrator into a small translation step that emits an Affinity script instead of JSX —
   much of the *logic* (color/style resolution, uniform-color detection, etc.) is reusable; only the
   output-side API calls differ.
3. **Option C1 (PDF → IDML) drops to a fallback/secondary path** rather than a parallel priority —
   worth keeping in mind if Option B's named-style spike stalls, but no longer the thing to test
   next given B's confirmed head start.

---

---

## 5. Implementation log — Phase 1 shipped (Option A, this session)

Built exactly as scoped in Section 3/Option A, as a genuinely separate path with **zero changes to
`code.js`** and **zero changes to the Illustrator JSX** — the safety property the "two modes in one
plugin" vision needs to hold long-term.

**How it's architected, and why it's safe:** `code.js` already sends one `frame-data` message per
frame *before* `ui.html`'s own script combines them into the big multi-frame canvas for Illustrator
— that combining step happens entirely client-side, in `ui.html`'s `window.onmessage` handler. So a
whole second packaging path could be added by branching on a new `exportTarget` variable **inside
that same handler**, without code.js needing to know or care which mode is active. Concretely:

- **UI:** a two-button toggle ("Illustrator" / "Affinity Beta") above the frame-info row
  ([ui.html:206-210](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html:206)), wired to a
  single `exportTarget` state variable ([ui.html:341](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html:341)).
- **`frame-data` handler:** when `exportTarget === "affinity"`, an early-branch
  ([ui.html:573](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html:573)) builds a
  **complete, standalone SVG per frame** — own `viewBox`, images inlined as base64 `data:` URIs
  (fixes the relative-path resolution problem noted in Section 3/Option A), `clip-path` stripped
  (the leading hypothesis for "nothing shows," Section 1), and every `__SWATCH_`/`__STROKE_`/
  `__STYLE_`/`__ALIGN_`/`__MULTICOLOR__`/`__SYMBOL__` JSX marker scrubbed out of layer names (pure
  noise without a companion script) — then writes it straight to the zip under an `affinity/`
  subfolder and `return`s, never reaching the Illustrator-path code below it in the same handler.
- **`export-chunk-end` / `export-complete`:** both early-return/skip their Illustrator-only work
  (combined-canvas assembly, JSX bundling, companion-script generation) when in Affinity mode
  ([ui.html:724](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html:724),
  [ui.html:772](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html:772)).

**What this delivers today:** correctly-positioned vector shapes, text (still split per line — no
companion script exists yet to merge it), and embedded images, opening as independent files in
Affinity with no external dependencies. **What it deliberately does not attempt yet:** artboards,
merged text boxes, named character styles, or named color swatches — that's Option B or C territory
(Section 3), gated on the validation steps in Section 4.

**Untested — same caveat as everything else in this project:** I have no Affinity install to verify
against. The `clip-path` strip in particular is a hypothesis-driven fix, not a confirmed one.

### Test 1 — Files actually open and render
- Export a multi-frame selection in Affinity mode, open one of the resulting `affinity/*.svg` files.
- **Expect:** it opens and shows real content (confirms/refutes the `clip-path` hypothesis directly
  — if still blank, the cause is elsewhere, see Section 1's bisection method).

### Test 2 — Images present, no missing-link icon
- **Expect:** placed images show correctly with no "missing file" placeholder (confirms the
  base64-inlining actually resolved the relative-path issue).

### Test 3 — Clean layer names
- Check the Layers panel in Affinity.
- **Expect:** no `__SWATCH_`, `TID_`/`RID_` marker noise visible in names that had them in the
  Illustrator-path SVG.

### Test 4 — Illustrator mode completely unaffected
- Export the exact same selection in Illustrator mode (the default/existing behavior).
- **Expect:** byte-identical output to before this session's changes — this mode's code path is
  never entered when `exportTarget !== "affinity"`, so this should be a formality, but it's the one
  regression check that actually matters given the "must not touch Illustrator" constraint.

### Test 5 — Multi-frame selection produces one file per frame
- Select several frames, export in Affinity mode.
- **Expect:** the zip's `affinity/` folder contains one correctly-named `.svg` per frame, not one
  combined file.

---

### Post-ship fixes (real testing feedback, same session)

1. **Missing frames on multi-frame export — fixed.** Confirmed cause: duplicate frame names (e.g.
   several unrenamed "Frame"s — a real, recurring pattern in this project's own test decks).
   `zip.file()` silently overwrites an existing entry at the same path, so N same-named frames
   collapsed into one file. Fixed with a permanent, never-resetting counter prefixed onto every
   filename (`01_About_us.svg`, `02_Frame.svg`, ...) — confirmed by the reporter: "all frames now
   coming."
2. **Text showing italic instead of regular — CONFIRMED RESOLVED, root cause was NOT the plugin.**
   Initial hypothesis (missing `font-weight`/`font-style` attributes causing ambiguous font
   matching) was disproven by direct testing: made both explicit
   (`font-weight="400" font-style="normal"`) on every affected run, re-exported, and Affinity's own
   Character panel still resolved "Plus Jakarta Sans" to Italic on an isolated single-file test
   with nothing else open. Decisive A/B test: the exact same explicit markup on a DIFFERENT font
   family ("Inter," same export) rendered correctly upright — same pattern, different outcome by
   font ⇒ not our SVG. Root cause, confirmed via the user's own Windows font metadata screen: the
   installed `PlusJakartaSans-Regular.ttf` was a **variable font file with multiple weight + italic
   instances bundled into one file** (its own metadata panel showed an "ExtraBold Italic" face
   sample under a file literally named "-Regular"), which is exactly the kind of ambiguous
   packaging that confuses a font matcher trying to resolve "Regular." **User fix:** uninstalled
   that file, installed the **static** Plus Jakarta Sans package from Google Fonts instead (clean,
   separate files per weight/style, no bundled axes) — confirmed by the user: "it got solved the
   italic problem." Closed.
   - `ensureExplicitFontStyle()` ([ui.html](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html))
     is kept — it removes a real, general ambiguity — but wasn't the fix for this particular case.
   - **Known, honest gap to remember:** Illustrator mode has a dedicated variable-font correction
     pass (`STEP 4c` in the JSX) specifically because *Illustrator's own* SVG import mishandles
     variable font axes — it always re-resolves the exact correct weight from Figma's metadata
     regardless of what's installed. Affinity mode has **no equivalent** — it trusts Affinity's own
     font matcher entirely. That worked here once the font file itself was clean, but Affinity mode
     currently has no safety net against a similarly ambiguous font on someone else's machine. Not
     urgent, but relevant if Affinity mode moves past beta — either document "use static font
     files" as user guidance, or eventually build real font-resolution logic once/if Option B
     (native Affinity scripting) is pursued.

---

## Open questions only you can answer from here

- Do you have "Affinity by Canva" installed (not a legacy standalone app), and can you access
  `Window → General → Scripts`? That's the prerequisite for the Option B spike.
- Is a Claude/MCP connector to Affinity something you can set up locally to test scripts
  interactively? (I don't have Affinity access from this environment — the Option B spike and the
  `clip-path` diagnostic both need to happen on your machine.)
- For Option C1, can you get one real deck exported as a high-fidelity PDF (via Figma's own PDF
  export, or Illustrator's File > Save As once the SVG is already in Illustrator) to test the
  conversion tool against?

---

## 6. Option B built, tested against real data, and demoted — the actual outcome

Everything above this section was written when the Option B spike had just passed and looked like
the clear path to real parity with Illustrator. This section is what actually happened once it got
built out and tested against real decks, in a later part of the same development cycle. Recorded in
full because the *reasons* for the pivot are as useful to a future reader as the conclusion.

### 6.1 — What got built

A native-import script (`Affinity_Import_Script_EXPERIMENTAL.js`, embedded in `ui.html` as a static
interpreter, bundled into every Affinity-mode export ZIP) that:
- Parses each frame's already-cleaned SVG (the same one Option A writes to the zip) into structured
  JSON — text runs, images, vector paths, rects — via the browser's own `DOMParser`.
- Recreates that structure natively inside Affinity via script: one artboard per frame
  (retry-and-verify pattern — see 6.2), real embedded images (base64 → temp Desktop file →
  `Bitmap.loadFromFile`), real editable text (`StoryBuilder`/`GlyphAtts`, direct per-run
  formatting), and a full SVG-path-command translator (M/L/H/V/C/S/Q/T/A/Z, arcs converted via
  standard endpoint-to-center parameterization) producing genuine native `PolyCurveNode`s, not
  rasterized fallbacks.

This is a real, working piece of software — verified multiple times against real exported SVGs
(including reconstructing an actual real slide with its real background photo, real headline, real
body text, at the correct font sizes and colors) with zero script errors.

### 6.2 — Three real, confirmed bugs found via live testing (not guessed)

All three were found by actually running the script against real data and inspecting results with
Affinity's own scripting API (`node.transparencyInterface.fillDescriptor.fill.alpha`), not by
reasoning about the SDK in the abstract:

1. **Artboard persistence is intermittent, not broken.** `shapeNode.artboardEnabled = true` (and the
   documented alternate `document.setArtboardEnabled(...)`) sometimes silently no-ops on the first
   attempt — echoes back `true` immediately but never actually registers
   (`doc.artboards.length` stays 0). A later attempt in the same session succeeded cleanly. Fixed
   with a retry-and-verify loop (set, then confirm via `doc.artboards` iteration, retry up to 4x).
2. **Invisible-content bug — the big one.** `PolyCurveNodeDefinition.create()` requires real
   (non-null) `lineFill`/`transparencyFill` descriptor arguments — passing `null` throws. The
   natural-looking workaround (reuse the shape's own solid color fill for those slots) is
   **semantically wrong** and collapses the node's effective alpha to ~0: the shape gets created
   successfully (visible in the Layers panel, no error thrown) but renders **completely invisible**.
   Confirmed directly: `alpha: 0.0039` with the buggy pattern vs. `alpha: 1` using the correct value,
   `FillDescriptor.createNone()`. This exact bug hit **three separate places** independently before
   all three were found: vector paths/rects, the artboard background shape (which also had a second,
   unrelated bug — see below), and text glyph attributes (which never had transparency set
   *at all*, silently defaulting to invisible rather than throwing).
3. **Artboard backgrounds rendered with rounded corners.** `Shape.create(ShapeType.Rectangle)`
   inherits corner-radius state from Affinity's own Rectangle-tool UI state rather than defaulting
   to square. Fixed by switching the artboard background to the same plain-geometry approach
   (`Curve.createRectangle()` + `PolyCurveNode`, which also supports `artboardEnabled`) already used
   for other shapes — no tool-state baggage, and it happened to fix bug #2 for this specific case at
   the same time.

Each of these was found via a real user test run, not caught in advance — meaning the actual
scripting API surface has enough undocumented, non-obvious default behavior that a fourth or fifth
bug of the same shape (silent invisible/wrong-default content, not a thrown error) is a real
possibility on the next untested code path. That pattern, more than any single bug, is what drove
the pivot decision below.

### 6.3 — Confirmed structural gap, not a bug: no named/reusable styles

Checked exhaustively (every plausible property name on a live `Document` object, and the full SDK
file listing) — there is no named/reusable character-style or color-swatch object model anywhere in
Affinity's current scripting API. Everything is direct, per-run formatting. This means even a
perfect Option B script can't give a client a single swatch to click and recolor everywhere the way
the (now-fixed) Illustrator pipeline does. Reported to Affinity as a feature gap.

### 6.4 — The pivot decision

After all three bugs above were fixed and re-verified in isolation (a genuinely disposable new
document, not the user's real file), the user ran the fixed script against their real multi-frame
deck via a third-party Affinity script-runner add-on and reported it was "still messed up." Given:
- three rounds of "fix confirmed → still broken on real data" already spent on this path,
- Affinity's scripting API being openly in beta with actively-changing, undocumented default
  behavior,
- the structural style/swatch gap (6.3) meaning even a bug-free Option B never reaches full parity
  with Illustrator mode anyway,

the call was made to **stop chasing bugs in the native script and pivot the actual release to
Option A** (SVG + native `File > Place`) instead. This isn't a failure of the Option B work — three
real, previously-undocumented bugs were found and fixed, each verified via live inspection, and
that record is preserved here for whoever picks this up once Affinity's scripting API matures
further. It's a judgment call that a beta API with a demonstrated pattern of silent-default bugs is
the wrong foundation for something meant to ship reliably *now*.

### 6.5 — Current packaging (implemented)

- `AFFINITY_README.txt` (always written) leads with the `File > Place` workflow as **RECOMMENDED**.
- The native script is renamed `Affinity_Import_Script_EXPERIMENTAL.js` — the filename itself
  signals its status — and the README section covering it is headed **EXPERIMENTAL**, explains why,
  and tells the user to only run it on a throwaway document.
- Nothing about Option A's own generation changed; this was purely a messaging/packaging update on
  top of already-working, already-shipped code.

### 6.6 — New finding: a real Affinity PDF-export bug, unrelated to any of our code

Testing the *recommended* Option A workflow end-to-end (load a real exported SVG via Affinity's own
native importer, confirm correct render, then export to PDF) surfaced a genuine Affinity bug:
large/light-weight display text with negative `letter-spacing` (confirmed case: `Inter`, 144pt,
weight 300, `letter-spacing: -0.07em`) renders correctly on-canvas but comes out of **PDF export**
corrupted — scattered stray diacritical-mark glyphs composited across the letters. Smaller text in
the same document with positive/zero letter-spacing exported cleanly in the same PDF. Isolated
specifically to the PDF export step (confirmed via direct before/after comparison of the same
document state) — not an SVG-import problem, not anything this plugin generates. Reported to
Affinity directly, with the exact reproduction.

**Practical implication:** if a real deck uses tight/negative letter-spacing on headline text (common
for modern display typography), test PDF export on one placed frame with that exact text style
before trusting the final output — until Affinity fixes this, that specific combination may need a
workaround (e.g. testing whether a "flatten"-style export preset avoids the bug, not yet confirmed
either way — the live connection dropped mid-test).

### 6.7 — What's actually next

1. **User validation of the real workflow** — Place a real multi-frame deck's SVGs into a Layout
   document, check page order/sizing, confirm it holds up at real scale (only single-frame testing
   has been done end-to-end so far).
2. **Test whether a "flatten" PDF export preset sidesteps 6.6's bug** — cheap to check, not yet done
   (Affinity MCP connection dropped mid-session before this could run).
3. **Leave Option B alone for now.** The fixes made are real and documented (6.2) for whenever
   Affinity's scripting API stabilizes further — revisit if/when named styles (6.3) ship, since
   that's the gap that matters most for real parity, not further bug-hunting on the current gaps.
