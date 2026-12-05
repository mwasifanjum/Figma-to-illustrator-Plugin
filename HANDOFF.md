# Project Handoff & Technical Status

## Session Handoff — 2026-12-06 (after v4.0): Illustrator inner shadow on frames

Change in `figma-plugin/code.js` (see CHANGELOG `[Unreleased]`, pipeline_fidelity_reference.md Part 13). Checked: effect decision against mock layers,
the frame transform in Figma (pixel-identical, auto layout included), and a real plugin export plus the JSX in Illustrator (matches Figma). Test frame:
"FX showcase (effects on frames)" `1333:4506` in the TEST file.

Also: the "Add to bag" offset fix (`applyParagraphJustification` + `holdsWholeText` in ui.html), confirmed by a real export and script run.
When testing a new export, pick the script from that export's own folder: the script dialog reopens the last folder used.

---

## Session Handoff — 2026-12-06 (v4.0, Affinity live effects)

Committed and pushed (`3a219ba`). Details: CHANGELOG `[Unreleased]` and pipeline_fidelity_reference.md Part 14. 52-frame plugin export checked in Affinity, including the text-copy and
outline-only fixes (FX 44, FX 50). Open: clipped shadow (FX 46). Real-design check (Figma section "Real design cases (shadows)"): a see-through fill with a stroke exports opaque (writer applies fill opacity only without a stroke), and shapes that straddle a clipping frame edge are not clipped. Both fixed in fpPrepareShadows (ui.html). A plugin re-export of the section confirmed both, but showed a cut circle collapsing into a narrow tab (the writer cuts paths by their corner points only); ellipse curves are now cut in fpCutEllipse. A further plugin re-export of the three screens confirmed that fix. From the code, other curved vector paths crossing a clipping frame should lose their curves the same way (vendored writer; not tested). CMYK export of the 52 frames checked (shadows live and placed correctly); black shadows read darker and bluer, image layers stay RGB, and Affinity opens the file as SWOP although values are converted with FOGRA51. The hook was
patched into the bundled walker in code.js by hand; running `engine/build-engine.js` would also pull in newer FramePress source.

**Added after that commit (in v4.0):** Affinity "Editable effects" switch (default on). A plugin export with the switch off matched on the three test screens except
the poster button glow (spread applied on a non-clipping frame; fixed, and confirmed by a re-export). Gradient direction fixed (fpFixGradients) and linear gradient cards now keep live shadows; confirmed by a plugin export (wallet and poster), and the direction fix by an export of Figma frame "GR gradient direction" (1320:4506). FramePress has the same gradient-direction bug (not changed there). Shape + shadow-picture grouping added after those exports: verified by a switch-off plugin export of "GR gradient direction" (5 groups, render identical to ungrouped). The three test screens were then re-exported with the switch off: nested groups import correctly, picture counts unchanged (12 / 29 / 5), all match Figma.

---

## Session Handoff — 2026-12-05 (v3.6)

**Newest section — read this first, then the CHANGELOG `[3.6.0]` entry.** Committed and pushed. Editable effects verified on 52 Figma test frames
(file `ua72WF1lt6I83HXJ0qzWpm`, two "Live effect test cases" sections); text pipeline re-verified on the 37-frame "Pixel-align test cases" file
(all within 1 px) and a real 16-page deck. Details: [docs/pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) Part 13.

Open: CMYK/1.5x checked on the first 28 effect frames only; saturated colours and 50% blacks differ in CMYK by nature; centre/bottom boxes
still need the `02`/`03` scripts plus a manual Align.

---

## 🔄 Session Handoff — 2026-11-16 (37-frame verification, pixel-align always on)

**Newest section — read this first, then [CONTEXT.md](CONTEXT.md) and the CHANGELOG `[Unreleased]` entries dated 2026-11-15/16.**

### What happened
- Both paths were verified against the Figma "Pixel-align test cases" file (37 frames): Illustrator 0–±1 px vertical / 0 px horizontal, Affinity ±1 px.
  Method and results: [docs/pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) Part 12.
- One real miss found and fixed: paragraph spacing counted twice in `fixLinePitch` (case 19). Verified on a fresh plugin export.
- The "Pixel-align text boxes" option was removed (always on). CMYK Affinity export fixed (`iccProfile: "FOGRA51"`, `registry.color.org` allowed in
  the manifest — **re-import the plugin after a manifest change**). Panel warnings are yellow; `export-notes.txt` is no longer written.

### Open / unverified
1. The CMYK Affinity export was confirmed to run ("now it exports") but its colours were not compared against a CMYK reference. FOGRA51 is a default
   guess; a profile picker is the obvious follow-up.
2. Background-blur backdrop bake and text fill-opacity (from the 2026-11-14 section) are still not re-run end to end from inside Figma.
3. Rotated multi-line text in Affinity has no usable Figma line baselines (estimated; still matched at 0 px on the −8° case).
4. `Test_Export/` holds regenerated test outputs and was intentionally left out of the commit.

---

## 🔄 Session Handoff — 2026-11-14 (Illustrator path audit + JSX performance)

**Newest section — read this first, then [CONTEXT.md](CONTEXT.md) and the CHANGELOG `[Unreleased]` entry
dated 2026-11-14.** The older 2026-09-03 section below is still accurate for the Affinity work.

### What happened
A real 15-page deck (frames nested in `Section › Frame`) was audited frame-by-frame against Figma through the
Illustrator MCP (method: [docs/illustrator_svg_import_findings.md](docs/illustrator_svg_import_findings.md) §9).
Eight Illustrator-path bugs were root-caused and fixed, and the JSX went from **339.9 s to 25.3 s**.
Details: [docs/pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) Parts 9 and 11.

### Open / unverified
1. ⚠ **Background-blur backdrop bake** (`exportNodeWithBackdrop`, `code.js`) and the text **fill-opacity**
   (`meta.fo` + SVG `opacity`) were implemented but not re-run end to end from inside Figma. Re-export the nested
   test deck and check page 3's frosted panels and the muted captions.
2. **Area text 0–5 px lower than Figma** (only the 55 rebuilt multi-line layers; the 169 point-text layers are
   within ±1 px — measured). The "Pixel-align text boxes" option (default ON since v3.5) (`alignAreaTextBaselines`,
   JSX Step 4d) is **verified on the test deck**: all 55 area layers within ±1 px of Figma (mean −0.02 px, 46 at
   exactly 0 px; page-3 80 pt headline −6 → 0 px), run 25.3 s, moved 55 / failed 0 / cleanup problems 0. It reads
   Figma's baseline from the SVG fragment's `.anchor` and measures the rebuilt frame with a duplicate set to "H" +
   `createOutline()` (bounds[3] = baseline); `convertAreaObjectToPointObject()` does NOT work for this on the
   user's install. **Default ON as of v3.5** after verification on a second deck and an 18-case test file (15/18 within ±1 px;
   vertical Center/Bottom need the manual Align script; mixed-SIZE boxes are skipped — known limitation).
   Testing gotcha: Figma keeps a plugin's UI loaded while its window is open — close and reopen the plugin after
   editing `ui.html`, or exports silently use the old script.
   Lesson: the first two live attempts failed (and the first left 55 stray duplicates); always check duplicate
   text counts through the MCP after testing a feature that creates temporary objects.
3. **`processGroup` re-visits each text frame once per wrapping group** (7,204 visits for 224 real layers,
   ≈13 s of the remaining 25 s). Cutting it changes iteration semantics — compare before/after side by side.
4. Page 14's photo fade shows a lighter band vs Figma (minor).
5. The user's earlier **uncommitted Affinity/FramePress-engine and UI-restyle work** was committed together with
   this session's source changes because it shares `code.js` / `ui.html` and cannot be split cleanly — see the
   commit message.

### Things that look like good ideas but were tried and rejected (don't redo)
- **"Real font names in the SVG" to skip the JSX font pass** — static fonts work, variable fonts don't and the
  plugin can't detect them reliably. Built and removed. ([findings §1](docs/illustrator_svg_import_findings.md))
- **"Fast script run" (skip swatch passes)** — measured ≈1 % saving; the cost was elsewhere.
- **Text boxes via SVG** (`inline-size`, `shape-inside`, `foreignObject`) — Illustrator ignores all of them.
- **Calling the JSX "optional"** — it isn't; the raw import is one artboard, one text object per line.

### Workflow tip for the next session
Ask for a screenshot of the JSX "Done!" alert (it now prints stage timings and a merge-loop breakdown) before
optimising, and use the Illustrator MCP to compare against Figma rather than relying on screenshots from the user.
`CapturePreview` cannot show native dialogs.

---

## 🔄 Session Handoff — 2026-09-03

**Start here if you're picking this project up fresh.** The section below this one
("Project Handoff & Technical Status") is a **historical** investigation record for one specific
text-positioning bug from an earlier session — it is not current status. For current status, read
[CONTEXT.md](CONTEXT.md) (project state, completed work, lessons learned) and
[CHANGELOG.md](CHANGELOG.md) (dated entries, most recent first) before touching code. This section
is just the "what happened last, what's still open" pointer.

### Where things stand
- **Current version: v3.5** (v3.1.1 is kept as a standalone backup folder, original UI). Plugin was renamed from "Figma to Illustrator" to
  **"Figma to Illustrator / Affinity"** in v3.1.0 (`manifest.json`'s `"id"` deliberately unchanged —
  don't touch it, it's what preserves existing installs and the Community listing identity).
- Two independent export paths ship in every ZIP: the original SVG+JSX/Illustrator pipeline, and a
  native `.idml` for direct Affinity import. Both are considered fidelity-verified against real
  client decks as of the commits below — see `[3.1.1]`, `[Unreleased]`, and `[3.1.0]` in
  CHANGELOG.md for the full root-cause writeups.
- Local `master` is in sync with `origin/master` as of v3.1.1 (the "105 commits ahead, don't push
  without asking" note that used to live here is stale — that backlog was pushed at some point
  after 2026-09-03; verify with `git rev-list --count origin/master..master` before assuming
  otherwise in a future session, don't trust this line blindly).

### Most recent commits (newest first)
```
9811609 docs: cleanup housekeeping — track v2.10.0 backup + Affinity icon, tidy gitignore
34a1fda Illustrator: fix outlined-text swatch binding + clip-rect white box
240ee24 Add missing docs and session handoff to git
6b7c9da Update docs: v3.1.0 rebrand changelog + manifest icon limitation
```

### Open / unverified — needs a real Illustrator or Affinity round-trip
1. ~~**Outline Text → swatch color fix is unverified.**~~ **RESOLVED (2026-08-29).** Diagnosed live via
   the Illustrator MCP; four stacked root causes and a white-box regression were found and fixed. The
   earlier hypothesis (ancestor-walk depth) was wrong — the walk widening didn't fix it. Full writeup:
   `docs/outlined_text_swatch_fix.md`, CHANGELOG `[Unreleased]`. Verified on a real deck ("Frame 85"):
   single-colour outlined text binds to named swatches, the multi-colour title binds per-run, and the
   white box behind the AEES logo is gone.
2. **Font-substitution wrap-point divergence (Affinity path)** — IDML references fonts by name only,
   so Affinity's installed cut of e.g. "Inter" can measure subtly differently than Figma's, causing
   rare wrap differences. Documented as a known limitation in CONTEXT.md, not yet solved.
3. ~~**Compound shapes rasterize to PNG in the Affinity path.**~~ **RESOLVED (2026-09-03).** Outlined
   text glyphs / outlineStroke() bands / boolean results were baked to 4× PNG because Affinity's IDML
   importer was thought unable to represent a shape with a real hole. Disproven live via the new
   Affinity MCP (the earlier test used invalid IDML) — compound `<GeometryPathType>` contours with
   opposite-wound holes render correctly, and the path now emits them as real editable vectors. A
   same-day winding bug (depth-normalizer flipping overlapping same-direction glyph primitives into
   subtracting holes, causing thin slivers across E/A/B/R/G/H in a real geometric font) was found and
   fixed: NONZERO sources keep winding verbatim. Verified on the real deck in your open Affinity doc.
   See CHANGELOG `[Unreleased]`, CONTEXT.md. **Outline Text and Outline Strokes re-enabled on the
   Affinity tab.**
4. ~~**Rounded/pill `clipsContent` clip masks lost their rounding.**~~ **RESOLVED (2026-09-03).** A
   component badge whose "rounded" look came entirely from a `clipsContent`+`cornerRadius` clip
   around a plain sharp-rectangle fill exported with square corners — the clip logic only ever
   clipped to a bounding box. Fixed by generalizing the existing Sutherland-Hodgman clipper to a
   flattened rounded-rect polygon when a radius is present. **Live-verified**: the badge changed
   from a 4-point sharp `ShapeNode` to a 70-point real stadium `PolyCurveNode` in a live-reopened
   Affinity document. See CHANGELOG `[Unreleased]`.
5. **OPEN — a large image-traced illustration (844-subpath compound) paints solid fill across small
   areas Figma's own render leaves transparent, partially covering two foreground badges.** Reported
   as "z-index messed up" but confirmed NOT a document-order bug and NOT an export-code bug — the
   generated `.idml` XML was pulled from a real export and is byte-verified correct against Figma's
   real source (exact contour count, exact point counts, exact order). A promising point-duplication
   lead in Affinity's own IDML import was chased and ruled out as cosmetic-only (see CHANGELOG's
   "Investigated, not fixed" entry and the new Affinity SDK hint). Root cause still unknown — likely
   something about how Affinity's NONZERO fill behaves for a compound with hundreds of contours, a
   scale none of this project's earlier live-verified compound tests exercised. **Deliberately paused
   here rather than continuing to guess blind** — user chose to stop rather than keep spending session
   time on it. Resume with a per-contour winding audit or bisecting synthetic probes (50/200/500
   contours) with real visual renders at each step, not more code-reading — the code has already been
   proven correct.

### Marketing / Community listing — copy rewritten, not yet published
[COMMUNITY_LAUNCH.md](COMMUNITY_LAUNCH.md) is now a full rewrite (2026-09-04) covering both export
paths equally — the live Figma Community listing (pulled directly from the page) was still 100%
pre-Affinity v2.10.0 copy: old title, old description with zero Affinity mention, old tags, old
"What's New." New copy: title `Figma to Illustrator / Affinity — Editable Text, Images, Color
Styles` (matches the real product name exactly — an earlier draft drifted to "&" instead of "/" and
was corrected), rewritten description covering both paths as genuinely equal (not Affinity bolted
onto Illustrator copy), new feature bullets for what's actually new this version (live editable
shadows + real compound-shape vectors in Affinity), branching handoff steps, expanded tags
(`#Affinity #AffinityPublisher #IDML #Serif` added), and short "What's New" copy for v3.1.0.
**Deliberately did NOT claim InDesign compatibility** even though IDML is InDesign's native format
— every fidelity fix in this project was verified live against Affinity specifically, never
InDesign, and the launch copy's own hook calls out other plugins for claiming things they don't
actually do. Add it back in only if the user has personally verified it in real InDesign.
**Not yet pasted into the actual Community listing** — that's a manual step for the user (this
session has no way to edit that page). Two other real user comments on the live listing are still
open/unanswered too (an "exports are empty" report and a "how do I open this in desktop Figma"
question) — worth a look alongside the relaunch, not fixed by this doc.

### Implemented, then reverted (won't re-attempt without reading the note)
- **Live editable Illustrator effects** — prototyped via `PageItem.applyEffect()` (Drop Shadow, Inner
  Shadow→Inner Glow, Gaussian Blur, Noise) and tested live, but **reverted**: Illustrator's engine
  can't match Figma (no spread, no true inner-shadow offset, different multi-shadow blending, ~2×
  blur-width difference). The Illustrator path rasterizes all effects again (bake to Figma's render),
  the only deterministic match. See CHANGELOG `[Unreleased]`.

### Known limitation (don't re-attempt)
Figma's plugin manifest has **no `"icon"` field** for regular plugins — adding one throws
`Manifest has unexpected extra property: icon`. The icon shown in Figma's Plugins & widgets
search/listing panel for a local/dev plugin is auto-generated from the plugin's `id` and cannot be
customized from `manifest.json`; only Community publishing offers a real custom-icon upload. Full
detail in the `figma-manifest-no-custom-icon` memory file and CONTEXT.md.

### Housekeeping worth doing (not urgent, flagging so it isn't lost)
- **RESOLVED (2026-09-02):** the "untracked docs" bullet below was stale — all of
  `docs/image_dpi_preflight.md`, `docs/vertical_align_workflow.md`, `docs/multi_segment_text_corruption_fix.md`,
  `docs/affinity_export_feasibility_and_plan.md`, `docs/pending_test_checklist_2026-08-09.md`, and
  `HANDOFF.md` are now committed.
- `Export_to_Illustrator_Figma_Plugin_v2.10.0_BACKUP/` — **kept and tracked** (decision: leave as an
  on-disk rollback point pre-v3.1.0). Applied on 2026-09-02.
- `.claude/` (stale worktree `ec92c4a` "Plugin Name Changed", pre-v3.1.0, fully superseded),
  `.screenshot-mock/`, stray root screenshots (`Slide 16_9 - *.png`, `plugin-ui-noshadow.png`,
  `image-*.png`) and the `meta.xml`/`meta_full.xml` diagnostic dumps — **gitignored, left on disk**
  (decision: 2026-09-02). Not tracked.

---

> **STATUS: RESOLVED.** Every root cause and fix logged below shipped and is still in effect — this
> document is kept as the original historical investigation record. For the current, consolidated
> state of the text pipeline (including several fixes made *after* this document was written —
> multi-segment corruption, artboard mis-assignment on grid layouts, variable fonts, multi-color
> text, performance), start at
> [docs/pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) instead.

## 📌 Project Overview
**Plugin Name:** Figma-to-Illustrator Plugin (`Export_to_Illustrator_Figma_Plugin/figma-plugin`)

### Architecture
1. **`code.js` (Figma Plugin Core):** Extracts frames, shapes, vectors, multi-colored text attributes, font metrics, alignment (`meta.a`), area vs point text flags (`meta.pt`), and exact local coordinates (`meta.x`, `meta.y`, `meta.w`, `meta.h`). Embeds metadata into node names (`f0_TID_...`) and bakes global JSON metadata (`BAKED_FIGMA_META`).
2. **`ui.html` (Figma Plugin UI & JSX Generator):**
   - Exports Figma frames to SVG using JSZip.
   - Generates an Illustrator ExtendScript JSX file: `create-artboards-and-merge-text.jsx`.
3. **`create-artboards-and-merge-text.jsx` (Illustrator Automation Script):**
   - Runs inside Adobe Illustrator.
   - Creates artboards corresponding to Figma frames.
   - Merges fragmented SVG text nodes (`<tspan>` items imported by Illustrator as individual `PointText` items) into unified `AreaText` or `PointText` frames.
   - Restores exact fonts, font sizes, line heights, letter spacing, colors, and justification.

---

## 🎯 Primary Bug Being Addressed
**Issue Description:** Text position drifting, misplacement, and overset text (red `+` box hiding lines) for non-left-aligned text (`CENTER` and `RIGHT` paragraph justification) after running the generated JSX script in Adobe Illustrator.

---

## 🧠 Root Causes Discovered

### 1. Illustrator SVG Import Behavior for Text
- Figma exports multi-line text into SVG as `<text>` containing multiple `<tspan>` tags.
- Illustrator's SVG importer converts each `<tspan>` into a **separate `PointText` frame**.
- These `PointText` frames are added in **bottom-to-top z-order** (meaning `tfList[0]` in the script array is visually the *bottom line* of the paragraph).
- In SVG, each `<tspan>` has an explicit `x` coordinate calculated by Figma to visually align that specific line. However, inside Illustrator, the imported `PointText` frames are set to `LEFT` alignment by default.

### 2. The Overset Text Bug ("Target Audience" missing line 2)
- **Root Cause:** In `mergeTextFrames`, the script calculated `vMinX`, `vMaxX`, `vMinY`, `vMaxY` (the paragraph bounding box) *after* merging line content into `tfList[0]` and deleting `tfList[1..N]`.
- Because `tfList[1..N]` were already deleted, `geometricBounds` only measured `tfList[0]` (a single line). The resulting `AreaText` box height was calculated for 1 line only, causing all multi-line text to become overset (hidden under a red `+` port).
- **Status:** **FIXED.** `vMinX/vMaxY` calculation was moved *before* the merge/deletion loop in `ui.html`.

### 3. Horizontal Drifting & Text Teleportation
- **Root Cause A (False Anchor Calculation):** Re-calculating `boxLeft` using `anchorPointX = actualLeft + (actualWidth / 2)` based on `tfList[0]`'s `geometricBounds`. Since `tfList[0]` is just one left-aligned `<tspan>` fragment whose left edge was arbitrarily offset by Figma's SVG generator, using its `actualLeft` calculated a wrong anchor point (e.g. center calculated at `699px` instead of `960px`), shifting centered text horizontally by ~250px.
- **Root Cause B (Teleportation across Artboards):** Using Figma's `meta.x` and `meta.y` directly without activating the correct Artboard. In Illustrator ExtendScript, setting `areaFrame.left = meta.x` when `app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM` evaluates `meta.x` relative to the **currently active artboard**. Because Artboard 3 was the active artboard after `doc.artboards.add()`, `meta.x = 206` for an object on Artboard 1 caused it to be drawn on Artboard 3 (teleporting all text onto the last artboard).
- **Status:** **FIXED.** Added `activateArtboardForObject(item)` helper in `ui.html`. It converts `item.left` to global document space (`DOCUMENTCOORDINATESYSTEM`), matches it against `artboardRect` to find its true parent artboard, and calls `doc.artboards.setActiveArtboardIndex(a)`. Once the correct Artboard is active, `meta.x` and `-meta.y` map 1:1 to the Artboard!

### 4. UTF-8 Character Encoding Scrambling
- **Root Cause:** JSZip generated `create-artboards-and-merge-text.jsx` as raw UTF-8 without a Byte Order Mark (BOM). Illustrator's ExtendScript engine defaults to reading `.jsx` files using the operating system's ANSI codepage (Windows-1252), causing smart quotes (`“O”`) to be read as `â€œOâ€`. This scrambled word lengths, broke line wrap math, and corrupted text.
- **Status:** **FIXED.** Prepended `\uFEFF` (UTF-8 BOM) to `jsxContent` before writing to `zip.file(...)`.

---

## 🚫 Failed Approaches & What NOT To Do

1. ❌ **Do NOT rely on `pointFrame.geometricBounds` of merged SVG fragments to calculate center/right anchor points.** SVG `<tspan>` left edges are pre-offset by Figma's exporter, making `geometricBounds` misleading for multi-line centered text.
2. ❌ **Do NOT move `AreaText` into a transformed `GroupItem` before setting `.left` and `.top`.** Illustrator double-applies transformations on nested items. Always set `.left` and `.top` AFTER moving or recalculate relative to the active Artboard.
3. ❌ **Do NOT run `doc.artboards.add()` without tracking active artboard indexes.** `doc.artboards.add()` automatically sets the newest artboard as active, breaking any subsequent artboard-relative coordinate assignments.
4. ❌ **Do NOT save `.jsx` files without a UTF-8 BOM (`\uFEFF`).** ExtendScript will misread multi-byte characters and smart quotes as multi-character ANSI strings, distorting text width and breaking line wrapping.

---

## 📁 Key File Locations
- `Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html`: Contains all JSX script generator templates, string replacements, and metadata mapping.
- `Export_to_Illustrator_Figma_Plugin/figma-plugin/code.js`: Figma backend node extractor and metadata tagger.
- `Test_Export/2/figma_to_ai_log.txt`: Illustrator execution log file generated by the JSX script.

---

## 🧪 Next Steps for Testing & Verification
1. Export a new ZIP package using the updated Figma plugin.
2. Unzip and run `create-artboards-and-merge-text.jsx` in Adobe Illustrator.
3. Verify:
   - Are `CENTER` and `RIGHT` aligned texts positioned accurately without horizontal drift?
   - Is multi-line text (like "Target Audience") fully visible without red overset `+` ports?
   - Are texts staying on their respective Artboards (no teleporting)?
   - Are smart quotes (`“ ”`) rendering correctly without `â€œ` artifacts?
