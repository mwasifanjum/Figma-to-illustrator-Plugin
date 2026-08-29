# Pending Test Checklist — 2026-08-09 Session

**Status: NONE of this has been run against real Figma/Illustrator yet.** Everything below was
implemented by reading and editing code only — I have no live Figma or Illustrator access in this
environment, so per this project's own rule ("get real data, don't guess") none of it should be
treated as confirmed working until it's actually exported and opened. This doc exists so testing is
targeted instead of "just try the whole plugin and hope."

This session now has two rounds of changes. Round 1 (below, sections 1-4) is described above.
**Round 2 — 2026-08-10** fixes three confirmed real bugs found from an actual exported SVG/screenshot
(`Test_Export/4`), plus a real fix to the character-style override issue, plus a new progress window
for the main JSX. See sections 5-8.

---

## 1. Swatch naming from Figma color Styles

**What changed:** [ui.html](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html) —
`applyNamedStylesToAll()`'s `recordColorMapping()` now reads the `__SWATCH_<name>` / `__STROKE_<name>`
tags that `code.js`'s `applyAllTags()` was already generating from `fillStyleId`/`strokeStyleId` but
that nothing previously consumed. When present, the tag name is used as the swatch name and dedupe
key instead of the raw hex/CMYK value string.

### Test 1.1 — Basic Style name preserved
- Create a Figma color Style, e.g. `"Brand/Primary"`, apply it as a fill to a rectangle.
- Export → run `01-create-artboards-and-merge-text.jsx`.
- **Expect:** Illustrator Swatches panel shows a swatch named `Brand_Primary` (slashes become
  underscores — same convention as Character Styles), not `#RRGGBB`.

### Test 1.2 — Same Style reused across multiple frames/sections
- Apply `"Brand/Primary"` to shapes in 2–3 different frames in the same export batch.
- **Expect:** ONE swatch named `Brand_Primary` in the doc, applied to all of them — not duplicates,
  not separate hex-named swatches.

### Test 1.3 — Two different Styles that happen to resolve to the same color value
- Create two Styles with identical hex values but different names, e.g. `"Brand/Primary"` and
  `"Legacy/Blue"`, apply each to a different shape.
- **Expect:** TWO separate named swatches (`Brand_Primary`, `Legacy_Blue`), both the same color —
  this is intentional (preserves your semantic token names) but is a behavior change from before,
  where identical values always collapsed into one swatch. Worth eyeballing that this is actually
  what you want.

### Test 1.4 — Stroke Style vs Fill Style on the same shape
- One shape with a fill Style AND a different stroke Style applied.
- **Expect:** two distinct swatches, correctly assigned to fill vs stroke respectively.

### Test 1.5 — Text with a fill Style
- A text layer with a paint Style applied as its fill (uniform, not per-character).
- **Expect:** swatch named after the Style, applied to the text fill in Illustrator.

### Test 1.6 — Unstyled color (no Style attached) still works
- A shape with a plain ad-hoc fill color, no Style.
- **Expect:** falls back to the old behavior — swatch named by hex/CMYK value, unchanged from
  before this session.

### Test 1.7 — Multi-color text (`__MULTICOLOR__`) is unaffected
- A text box with per-character/per-word fill color variation (no single Style covers the whole
  run).
- **Expect:** still reads color per character and does NOT collapse to one style-named swatch —
  confirm the multi-color text still shows its correct per-character colors, not a single flattened
  color.

### Test 1.8 — RGB vs CMYK document type
- Export the same Styled color twice: once to an `_RGB` named file, once to `_CMYK`.
- **Expect:** same swatch name (`Brand_Primary`) in both, but the underlying swatch is a genuine
  `RGBColor` in one doc and `CMYKColor` in the other (check via the swatch's color type/values, not
  just its name).

---

## 2. Swatch naming from Figma Variables (design tokens)

**What changed:** [code.js](../Export_to_Illustrator_Figma_Plugin/figma-plugin/code.js) —
new `getVariableName()` / `getBoundColorVariableName()` / `hasBoundColorVariable()` helpers resolve
a fill/stroke's bound color Variable (`fills[0].boundVariables.color`) via
`figma.variables.getVariableByIdAsync()`, cached by id. `applyAllTags()` is now `async`; its node
filter now also catches nodes with ONLY a bound Variable (no Style at all), and for each node a
Style name (if present) wins over a Variable name. This is brand new code, never exercised against a
real Figma variable — highest-risk item in this whole list.

### Test 2.1 — Basic Variable name preserved, no Style involved
- Create a Figma color Variable, e.g. `"color/brand/primary"`, bind it directly to a fill (not
  through a Style — bind the variable straight to the paint).
- **Expect:** swatch named `color_brand_primary` in Illustrator, same as the Style case.

### Test 2.2 — Variable bound to a stroke
- Bind a color Variable to a stroke only (no fill variable, no style).
- **Expect:** `__STROKE_`-equivalent swatch correctly named and applied to the stroke.

### Test 2.3 — Same Variable reused across frames/sections ("web sections" case from earlier)
- Bind the same Variable to fills in multiple different frames.
- **Expect:** ONE swatch, correctly named, shared across all of them — this is the actual scenario
  you originally asked about.

### Test 2.4 — Variable + Style both present in the same file (mixed case)
- One shape using a Style, a different shape using a directly-bound Variable, in the same export.
- **Expect:** both come through correctly named, independently — Style-named swatch for one,
  Variable-named swatch for the other, no interference between the two paths.

### Test 2.5 — Variable with mode switching (light/dark or brand variants)
- If your variables use Figma Modes (e.g. a "Light"/"Dark" collection), export while a specific mode
  is active.
- **Expect:** the variable resolves to whichever mode was active at export time (this just reads
  `getVariableByIdAsync`, so it should reflect the currently active mode — but this is unverified
  and worth specifically checking since mode-resolution edge cases are easy to get wrong).

### Test 2.6 — Second/third fill index with a bound variable (known gap)
- A shape with two fills, where the variable is bound to the SECOND fill, not the first.
- **Expect (known limitation, not a bug to report):** this is NOT expected to pick up the variable
  name — only `fills[0]` is checked, matching the pre-existing Style behavior. Confirms the
  documented limitation rather than a surprise.

### Test 2.7 — Performance / no export slowdown
- Export a large deck (the kind used in prior speed testing, ~50+ frames) with variables used
  throughout.
- **Expect:** no noticeable slowdown vs. before this change — `getVariableByIdAsync` is cached by
  id, so a token reused hundreds of times should only resolve once. Worth a rough before/after time
  comparison since this added an `await` into a previously-synchronous per-frame pass.

---

## 3. Character Style color-key fix (fixes the "style shows black" report)

**What changed:** [ui.html](../Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html) —
`getOrCreateCharacterStyle()` was previously cached/named by font+size+leading+tracking only, never
color. Since `charStyle.applyTo()` always resets color to whatever's baked into the style, and the
FIRST text block processed for a given name decided that baked-in color forever, every other block
sharing that font/size but a different real color kept reusing a style with the wrong color baked
in — even though the on-canvas text itself was always corrected afterward via `restoreColors()`.
New Step B2 folds the resolved color (usually a named swatch from Section 1/2 above, e.g.
`[Brand_Primary]`) into the style's name/cache key, so each font+size+color combination now gets
its own, correctly-colored style. Applied to both the single-style path and the per-segment
(mixed font-size-in-one-box) path.

### Test 3.1 — Style swatch preview now matches applied text
- Take the exact repro from the earlier report: two text blocks with the same font/size but
  different colors.
- **Expect:** Character Styles panel now shows TWO entries (e.g. `Body 16pt [Brand_Primary]` /
  `Body 16pt [Legacy_Red]`), each with a swatch preview that matches the text it's applied to — not
  one shared entry stuck on black.

### Test 3.2 — Same font+size+color reused still collapses to ONE style
- Multiple text blocks that genuinely share font, size, AND color.
- **Expect:** still ONE Character Style shared across all of them (confirms the fix didn't
  regress into creating a new style per text block).

### Test 3.3 — Mixed font-size box (segments) with a single color
- A text box with e.g. a bold heading + normal body, same color throughout, using the per-segment
  path.
- **Expect:** each segment's style correctly includes the color key and displays the right color;
  no visual change vs. before on the artboard.

### Test 3.4 — Multicolor text unaffected
- A `__MULTICOLOR__` text block (per-character color variation).
- **Expect:** its style still has no color baked in at all (unchanged from before this fix) — this
  path explicitly skips Step B2.

---

## 4. Regression checks (things that should NOT have changed)

Since all three changes are scoped to swatch/style naming, confirm nothing else moved:

- **SVG/PNG output byte-for-byte unaffected.** `applyAllTags` now returns a Promise instead of a
  string directly, but the single call site now `await`s it — diff a re-export of a deck used in a
  prior session (e.g. `Test_Export/13/1_RGB/`) against its old output; only the swatch NAMES inside
  the JSX-driven Illustrator doc should differ, not the exported ZIP contents.
- **Export still completes without new errors** on a deck with zero Styles and zero Variables (pure
  ad-hoc colors) — confirms the fallback path doesn't throw.
- **Export still completes on a deck with boolean/subtract shapes** (see the separate, still-untested
  boolean-shape question from earlier in this session — unrelated to this change, but worth folding
  into the same real-world test pass if you're already opening Illustrator).

---

## 5. Style/Variable tag bugs (found from real `Test_Export/4` SVG + screenshots)

Three separate, confirmed bugs — not one. Ground truth was the actual exported SVG, not a guess.

### Bug A — frame's own fill/stroke was never checked
`code.js`'s `applyAllTags()` used `frameNode.findAll(...)`, which only walks descendants, never the
node it's called on. A Variable/Style bound to the top-level Frame's own background fill (confirmed:
Figma renders this as a bare, unnamed `<rect fill="white"/>`) was never even attempted. Fixed by also
checking `frameNode` itself.

### Bug B — swatch tag landed on the wrong SVG element
A color that belongs to a Figma FRAME (common for Auto Layout "chip"/card backgrounds) gets tagged
correctly on the wrapping `<g id="...__SWATCH_Name">`, but the actual colored `<rect>` inside is
unnamed — confirmed: `<g id="f0_Frame 1__SWATCH_Color_5"><rect ... fill="#F0C71C"/></g>`. Illustrator's
import makes that inner rect its own nameless item, so the tag was never read. Fixed in `ui.html` by
walking up the ancestor chain (same pattern already used for the `__STYLE_` text-tag fallback) when
the leaf item has no tag of its own.

### Bug C — deprecated sync style lookup silently failed
`getStyleName()` used `figma.getStyleById()` (deprecated, synchronous) — confirmed to return null for
at least one real Style ("Neon") while resolving local Variables fine. Switched to the async
`figma.getStyleByIdAsync()` (documented replacement, handles remote/Team Library styles correctly),
with a sync fallback for older API surfaces.

### Test 5.1 — Re-run the EXACT Test_Export/4 repro
- Same frame: `Color 4` (Variable, local), `Color 5` + `Lemon Yellow` (Variable, Frame-level chip
  background), `White` (Variable, frame's own background), `Neon` (Style).
- **Expect:** ALL FIVE now appear as named swatches in Illustrator (`White`, `Color_5`,
  `Lemon_Yellow`, `Neon`, `Color_4`) — not just `Color 4` as before.

### Test 5.2 — grep the re-exported SVG directly (fastest check, no Illustrator needed)
- `grep -o 'id="[^"]*__SWATCH_[^"]*"' <exported>.svg`
- **Expect:** an entry for `Neon`'s rectangle now exists (it had zero tag before — Bug C), and the
  frame's own background rect note: this one still won't show a tag itself (it's the exporter's bare
  `<rect>`, genuinely unnamed) — confirm instead that the wrapping `<g id="f0_Frame__SWATCH_White">`
  (or similar) now exists per Bug A's fix, and that Section 5's ui.html-side ancestor-walk (Bug B) is
  what actually resolves it into a real swatch despite the leaf rect having no id.

### Test 5.3 — Performance sanity
- `getStyleByIdAsync` is now cached (`STYLE_NAME_CACHE`) same as variables — confirm no noticeable
  slowdown on a large deck reusing the same style/variable many times.

---

## 6. Character Style override / "turns black on click" fix

**The real root cause** (found from the two new screenshots): `code.js` tags `__MULTICOLOR__` onto
**every** text frame unconditionally (a deliberate, documented choice for Pass 1's swatch-color
reading — see the comment at `ui.html` Pass 1). Section 3's earlier color-key fix used that same tag
to decide whether to bake color into a style, so it was *never* baked (the tag is always true) — the
style stayed colorless (black), and `restoreColors()` always wrote the real color back as a direct
per-character override afterward. That's what the Character Styles panel's `+` (override) marker was
reporting, and why manually clicking the style row in Illustrator reverted text to black.

**Fix:** determine actual color uniformity empirically from the already-captured `savedColors` array
(via `colorsEqual`) instead of trusting the tag. Only text that is genuinely one solid color now gets
that color baked into its style and skips the redundant restore; segmented (mixed font-size, always
direct-write) and genuinely multi-color text are unchanged.

### Test 6.1 — The exact repro from the screenshots
- The "We guide students…" white text on the dark green box.
- **Expect:** Character Styles panel shows this style **without** a trailing `+`, and clicking the
  style row no longer turns the text black — the style itself now carries white.

### Test 6.2 — Genuinely multi-color text still safe
- A text block with real per-character color variation.
- **Expect:** unchanged from before — still shows as an override (expected, since there's no single
  color to bake into one style), colors still correct on canvas.

### Test 6.3 — Segmented (mixed font-size) text
- A heading+body box in one frame, single color, multiple font sizes.
- **Expect:** unchanged visually; this path was left untouched (documented as out-of-scope — it
  never routed color through a style to begin with, direct writes throughout).

---

## 7. Progress window for the main JSX

**What changed:** `01-create-artboards-and-merge-text.jsx` previously gave zero feedback between
launch and the final "Done!" alert, which on a large deck looks indistinguishable from Illustrator
having hung. Added a non-modal ScriptUI palette window (shown from artboard creation through the
final alert) with a label + progress bar, updated at each major step and with real per-group counts
during the text-merge loop (the actual long stretch). Every call is wrapped in try/catch and no-ops
if the window fails to create, so this cannot break the script even in an environment where
ScriptUI misbehaves. The window is also force-closed in the top-level `catch` so a mid-script error
can't leave it stuck open.

### Test 7.1 — Basic visibility
- Run the script on any deck.
- **Expect:** a small floating palette window appears immediately after artboard creation begins,
  updates through "Merging text frames…", "Applying character styles & swatches…", etc., and closes
  itself right before the final "Done!" alert.

### Test 7.2 — Large deck, the actual use case that prompted this
- Run on the biggest deck available.
- **Expect:** the progress bar visibly advances through the merge step with real counts (e.g.
  "Merging text frames… (45 / 210)"), confirming it's not just cosmetic/stuck.

### Test 7.3 — Doesn't block or interfere
- **Expect:** the palette window does not require any interaction, doesn't steal focus in a way that
  blocks the script, and companion scripts `02-`/`03-` (untouched, no progress window added — they're
  fast enough not to need one) still work normally afterward.

### Test 7.4 — Failure path
- (Harder to force deliberately, but if a script error ever occurs) confirm the progress window
  closes itself before the "Script failed…" alert, rather than staying stuck on screen.

---

## 8. REGRESSION FOUND & FIXED — ancestor-walk (Section 5/Bug B) caused text to disappear

Confirmed via real export `Test_Export/5`: the ancestor-walk fallback from Section 5 searched every
item's name+ancestor-chain unconditionally, so a text item WITH its own real id (e.g. Figma's
`TID_663_6107__Website`) could still match a distant, unrelated ancestor's tag (the whole Frame's own
`__SWATCH_White`) — reassigning correct dark-green body text onto the frame's white background
swatch. Invisible white-on-cream text looked exactly like "content went missing" in Illustrator.

**Fixed:** the fallback now only fires for items with NO name of their own at all (Illustrator's
default for a truly anonymous SVG node — the actual pattern it exists for). Anything with a real id
never looks past its own name.

### Test 8.1 — Re-run the exact Test_Export/5 repro
- The "About us" frame: photo + "Who We Are" on left, "A Trusted Australian Organisation Since 2008"
  heading + body paragraph on right, dark green (#124A45), plus a purple `Brand_Primary` rectangle.
- **Expect:** heading and paragraph both visible again in dark green — not blank/white.

### Test 8.2 — Confirm Section 5 fixes still work (didn't get reverted by this fix)
- Same frame set: chip backgrounds (`Color_5`, `Lemon_Yellow`, `Ruby`, `Neon`), frame backgrounds
  (`White` x3, one per frame), `Brand_Primary`, `Test_Color_1`/`Test_Color_2` (+ its stroke).
- **Expect:** all still appear as named swatches — this fix narrows WHEN the fallback fires, it
  doesn't remove it, so the genuinely-unnamed chip/frame-background cases should be unaffected.

### Test 8.3 — General sweep for any other now-suspect text
- Since this bug could in principle affect ANY text/shape sharing a frame with a frame-level or
  chip-level tag, do a broader visual check across a full deck (not just the one repro frame) for
  any other unexpectedly white/wrong-colored text.

---

## 9. Process colors instead of Spot colors (fixes the duplicate-swatch issue)

**What changed:** swatches were being created as genuine Spot colors (`doc.spots.add()` +
`SpotColor` wrapper applied to text/shapes) — wrong model for flat design/brand colors, and the
likely cause of the stray unnamed "C# M# Y# K#" swatches appearing alongside the correctly-named
ones (a live Spot reference vs. a plain value baked separately into a Character Style's own
`fillColor` could diverge into two different-looking-but-same-color entries). Switched entirely to
plain named **process color** swatches: `doc.swatches.add()` + `swatch.color = <RGBColor/CMYKColor>`,
applied by assigning that same plain value directly — no `doc.spots`/`SpotColor` anywhere in this
path anymore. Character-style naming (Section 3/6) still shows the friendly name, not raw hex, via a
new one-time value→name reverse lookup built right after the swatches are created. Summary alert
now reports `doc.swatches.length` instead of the now-irrelevant `doc.spots.length`.

### Test 9.1 — No more stray CMYK-named swatches
- Re-run the Test_Export/5-style repro (or your latest deck).
- **Expect:** only the correctly-named swatches appear (`Color 4`, `Brand Primary`, `Ruby`, etc.) —
  no extra `C# M# Y# K#` or `Hex ...` entries for colors that DO have a Style/Variable name.

### Test 9.2 — Swatch Options dialog shows Process, not Spot
- Double-click any of the named swatches in Illustrator.
- **Expect:** Color Type = **Process Color**, not Spot Color (no tint slider).

### Test 9.3 — Character style naming still friendly
- Check a uniformly-colored text block's style name in the Character Styles panel.
- **Expect:** still shows e.g. `...tr-10 [Brand_Primary]`, not a raw hex/CMYK string.

### Test 9.4 — CMYK document conversion still correct
- Export an `_CMYK` file.
- **Expect:** all process swatches convert cleanly to CMYK values (this is literally what process
  swatches are for — should be at least as reliable as the old Spot-based conversion, not less).

---

## 10. Progress bar — real overall progress, not per-step reset

**What changed:** the bar previously reset its own 0..N scale every step that had a count (mainly
the merge loop), so it visibly hit 100% partway through and then sat "full" for the rest of the
script's other steps — looking finished when it wasn't. Now there is ONE fixed 0-100 scale for the
whole script; each step updates to a fixed overall percentage (Artboards 5%, Merge 5-55% mapped from
real per-group progress, Swatches/Styles 60%, Symbols 80%, Variable fonts 85%, CMYK 92%, Done 100%).

### Test 10.1 — Bar never appears "stuck full" early
- Run on a deck big enough to take a noticeable amount of time.
- **Expect:** the bar is nowhere near full until the script is actually near done — no long stretch
  of a full-looking bar with more work still happening after it.

### Test 10.2 — Merge step still shows real per-group counts
- **Expect:** during "Merging text frames… (45 / 210)", the bar's fill position corresponds to
  roughly 5% + (45/210)×50% of the total width, not restarting from empty for that step.

---

## 11. REAL duplicate-swatch root cause found & fixed (Section 9's fix was incomplete)

Confirmed from a real export (`Test_Export/1`, this session): switching Spot→Process alone did NOT
eliminate duplicates. The actual cause: `uniqueColors` dedupes in two separate namespaces,
`"STYLE:<name>"` vs `"VALUE:<hex/cmyk>"`. Plain, untagged text/shapes whose color happens to
numerically match a named swatch's value (e.g. body text colored `#124A45` without being bound to
the `Color 4` variable) got their own separate `"VALUE:Hex 124A45"` swatch — visually identical to
`Color 4` but a different, unnamed entry. This is also the actual explanation for the reported
"multi-color heading: middle run gets the named swatch, first/last don't" — the middle run's color
(`#F0C71C`) happened to coincidentally match an EXISTING named swatch (`Lemon Yellow`/`Color 5`) by
pure value-matching luck in Illustrator's panel UI; the first/last run's color (`#124A45`) also
matches `Color 4` by value but a duplicate `Hex 124A45` swatch was winning instead. **None of this
was ever about the multi-color text mechanism itself** — no text in this document is actually
tagged `__SWATCH_` (multi-run text never can be, since Figma reports `fillStyleId` as mixed at the
node level); it was 100% the duplicate-swatch bug applying inconsistently by chance.

**Fix:** build a value→named-id index from every `STYLE:`-prefixed entry first, then redirect any
`VALUE:`-prefixed entry whose color matches onto that named entry instead of creating a new swatch.

### Test 11.1 — The exact repro
- Re-run the "Creating Secure, / Ethical and Successful / Global Pathways" heading, plus any plain
  body text colored to match a named swatch's value.
- **Expect:** ALL of it — heading (all 3 lines) AND body text — now shows the correctly named
  swatch (`Color 4`, `Lemon Yellow`/`Color 5`) with NO separate `Hex ...` duplicate anywhere in the
  Swatches panel for those values.

### Test 11.2 — Genuinely distinct colors still get their own swatch
- A color that does NOT match any named swatch's value.
- **Expect:** still gets its own `Hex ...`/`C# M# Y# K#` swatch as before — this fix only merges
  when the VALUE genuinely matches an existing named one, it doesn't invent false matches.

---

## What to send back for verification

Rather than a pass/fail summary, the most useful thing to send back is:
1. A screenshot of the Illustrator Swatches panel after export.
2. The exported `.svg` file itself (or at least a `grep`-able snippet showing the `__SWATCH_`/
   `__STROKE_` tags landed on the right node ids) — I can read that directly and confirm the tagging
   worked even before you get to the Illustrator step.
