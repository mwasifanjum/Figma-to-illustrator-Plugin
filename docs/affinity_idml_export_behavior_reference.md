# Affinity / IDML Export Behavior Reference

A portable, standalone reference to everything this project learned, the hard way, about
generating `.idml` files that Affinity (and — since IDML is InDesign's own native exchange
format — very possibly InDesign too) will import correctly. Written to be handed to a *different*
Figma→InDesign/Affinity export project as a starting point, not a retelling of this project's own
architecture.

Every entry below was **confirmed live** — by writing a real (or minimal synthetic) `.idml`,
opening it in Affinity, and reading the imported result back via script (`getGlyphAtts`,
`curvesInterface`, `Document.dpi`, etc.), never by inference from documentation or by trusting a
render alone. That verification method is itself the most important lesson here — see
[Verification methodology](#verification-methodology) at the end.

**Caveat on scope:** everything under "Affinity importer behavior" was verified against **Affinity
3.2.x specifically**. InDesign is the format's origin and may well be more permissive/different in
places — nothing here should be assumed to hold for InDesign without its own live check.

---

## IDML format quirks (spec-level, likely apply to InDesign too)

### `Leading` must be a `<Properties>` child element, not an attribute
`Leading="14"` on `<CharacterStyleRange>` is **silently discarded** by Affinity's importer — no
error, no warning. It falls back to Affinity's own ~120% default instead of the real value, which
compounds badly on tall multi-line text blocks (visible as text feeling "cramped" or "loose"
against the source).

**Why:** in IDML's schema, `Leading` is a union-typed property — a number *or* the `Auto` enum
value — and IDML serializes every union-typed property as a `<Properties>` child element, never a
plain attribute. This matches the general IDML pattern: any property whose type isn't a single
scalar goes in `<Properties>`.

```xml
<!-- WRONG -- silently ignored -->
<CharacterStyleRange Leading="14" ...>

<!-- RIGHT -->
<CharacterStyleRange ...>
  <Properties>
    <Leading type="unit">14</Leading>
  </Properties>
</CharacterStyleRange>
```

Verified via a probe package with two otherwise-identical text frames, one per form: the attribute
form imported with `absoluteLeading = 0` / `leadingType = "RelativeToHeight"` (ignored); the
element form imported with `absoluteLeading = 210` / `leadingType = "ExactlyAbsolute"` (honored
exactly).

**Also:** never write `Leading` as the literal string `"auto"` — Affinity mis-parses that into an
enormous size. Omit the element entirely for auto-leading and let Affinity's own auto behavior be
the fallback.

### `LeftLineEnd` / `RightLineEnd` need the full PascalCase enum-member name
Same silent-discard failure mode as `Leading`. `Triangle` and `Simple` are **not** valid values —
Affinity needs the full enum member name: `TriangleArrowHead`, `SimpleArrowHead`,
`SimpleWideArrowHead`, `SquareSolidArrowHead`, `CircleSolidArrowHead`. A shortened guess doesn't
error, it just produces no arrowhead at all.

One more subtlety measured directly off a real arrow: Adobe's own spec defines `SimpleArrowHead`
as a 45° opening angle and `SimpleWideArrowHead` as 90°. A real Figma `ARROW_LINES` arrowhead
measures ~86° — matching `SimpleWideArrowHead`, not `SimpleArrowHead`, even though "Simple" sounds
like the more literal match. Also ruled out `SimpleTallArrowHead` (visually closest to Figma's own
style in Affinity's native tool) as an IDML value — it silently produces *no* arrowhead on import,
confirming it's an Affinity-internal-only style with no IDML equivalent.

### A compound path (shape with holes) needs multiple `<GeometryPathType>` under ONE `<PathGeometry>` — not multiple `<PathPointArray>` under one `<GeometryPathType>`
This is the single highest-value structural fact in this whole document. Get it wrong and the
natural conclusion is "Affinity can't represent compound shapes with holes at all" — which is
**false**, and cost this project a genuine regression (Outline Text/Outline Strokes disabled for a
full session) before being disproven live.

```xml
<!-- WRONG -- Affinity concatenates these into ONE self-intersecting path -->
<PathGeometry>
  <GeometryPathType PathOpen="false">
    <PathPointArray>...outer contour...</PathPointArray>
    <PathPointArray>...hole contour...</PathPointArray>
  </GeometryPathType>
</PathGeometry>

<!-- RIGHT -- each contour is its own GeometryPathType -->
<PathGeometry>
  <GeometryPathType PathOpen="false">
    <PathPointArray>...outer contour...</PathPointArray>
  </GeometryPathType>
  <GeometryPathType PathOpen="false">
    <PathPointArray>...hole contour, wound opposite...</PathPointArray>
  </GeometryPathType>
</PathGeometry>
```

With the correct structure, verified live: a reversed-winding donut, a "B"-style shape with two
counters, and a 3-level bullseye all rendered correctly. Two **open** contours inside one filled
item get bridged by a fill wedge (Affinity implicitly closes them for filling) — keep open
subpaths as separate items, not folded into a compound with closed ones, unless you want that
implicit-close behavior.

### Compound-fill winding rule: preserve NONZERO verbatim, only convert EVEN-ODD
Affinity fills compounds using the **NONZERO** rule. If your source format's winding rule for a
given contour is already NONZERO, its contour directions *as given* already render correctly —
**do not "normalize" or depth-correct them.** If the source is EVEN-ODD, its direction-blind
nesting must be converted to NONZERO-correct directions (even containment depth → one direction,
odd depth → the opposite) before emitting.

This distinction matters more than it looks: a real geometric font glyph (e.g. "H") is commonly
built from multiple **overlapping, same-direction** primitives (left stem + right stem +
crossbar) — not from a clean outer-contour-with-holes structure. A depth-based "if a contour's
anchor sits inside another contour, assume hole and flip its winding" heuristic sees the
crossbar's anchor sitting inside a stem, assumes hole, and flips it — turning an *additive*
overlap into a *subtractive* one. The result: thin, wrong slivers exactly where the crossbar meets
the stems, on every affected letter (E/A/B/R/G/H-shaped glyphs, confirmed on a real font).
Containment alone genuinely cannot distinguish "a nested counter" from "an overlapping sibling
primitive" — only the source format's own stated winding rule can, which is why the conversion
must be conditional on source winding rule, never blanket-applied.

### A rounded/pill `clip` needs a real polygon clip, not a bounding-box clip
Not an IDML-spec fact so much as an easy trap in *any* exporter: if your clip-region tracking only
ever stores `{x, y, w, h}`, a container with a large corner radius (a badge, pill, or fully-round
avatar frame that clips its children) will clip those children to its plain rectangle instead of
its real rounded shape — a common component pattern (a plain rectangle fill + a rounded
`clipsContent` container is exactly what makes something *look* like a pill) silently loses its
rounding, even though the container's own background fill (if it draws one) rounds correctly.

Fix: carry an optional corner-radius alongside the clip rect, and when present, flatten the
rounded rect into a many-segment straight-edge polygon and run a general Sutherland-Hodgman clip
against *that* polygon's own edges (looping over N edges) instead of the fixed 4 axis-aligned
edges. The plain unrounded case should stay on the fast fixed-4-edge path — same performance and
byte-identical output, this is purely additive. Live-verified: a badge's background changed from a
4-point sharp rectangle to a real ~70-point stadium shape after the fix.

---

## Affinity importer behavior (confirmed on Affinity 3.2.x — verify independently for InDesign)

### `BlendingSpace` controls the imported document's RGB/CMYK format — not swatch `Space=`, not any colour profile
Affinity reads the imported document's overall colour format from
`<TransparencyPreference BlendingSpace="RGB"|"CMYK">` in `Preferences.xml`. The `Space=` attribute
on individual `<Color>` swatches has **zero effect** on this, and neither does declaring any
colour-profile — both were tested directly and confirmed to do nothing. If your RGB/CMYK toggle
isn't reaching `TransparencyPreference`, the toggle does nothing regardless of how correct your
swatch definitions are.

### `Document.dpi` (read-only, importer-computed) gets pulled away from 72 by linked images — and even a zero-image document doesn't default to 72
This one has three separate, additive causes, found in this order over several rounds of live
testing — treat each as independently checkable, fixing one does not fix the others:

1. **Any linked `<Image>` not at native 1:1 scale** pulls `Document.dpi` proportional to its
   real-pixels-to-frame-points ratio: a "retina" 2x image → `dpi=144`; 4x → `dpi=192`. This is a
   **real, measurable, document-wide text-size inflation** (`glyphAtts.height = PointSize *
   dpi/72`, applied to *every* text run in the document, not just ones near the image), not merely
   a cosmetic display artifact.
2. **A very thin image placement frame** (roughly under ~15pt on its smaller axis) makes this
   worse independent of the image's own scale ratio — even a perfectly-1:1 image in a sub-15pt-tall
   frame pushed `dpi` to 600 in testing. A thin **non-image** shape of the same size did not
   trigger it — this is specific to `<Image>` content.
3. **A document with zero images at all still imports at `dpi=300`**, not 72 — this is Affinity's
   own IDML-import baseline for a text-only page, a genuinely separate root cause from the two
   above.

**Affinity reads the image's real decoded pixel dimensions**, not anything declared in the IDML
XML's `GraphicBounds`/native-size metadata — shipping a file whose real pixels are 800×800 while
the XML metadata claims 400×400 still measured as if 800×800. The fix has to act on the actual
file bytes, not just the declared metadata.

**The fix, in two parts, both needed together:**
- Resize every real linked image to true native 1:1 scale (image pixels == frame points) before
  writing it to the package — can be done entirely with an `OffscreenCanvas` resize.
- Additionally ship one tiny (1×1px), fully-transparent, exactly-1:1-scale linked image anywhere
  in the document. This alone pins `Document.dpi` to exactly 72 for the *whole* document (dpi is
  document-wide — one pin on the first spread fixed every other spread too in a multi-spread
  test). This closes the "zero real images" gap the per-image resize doesn't cover on its own —
  but the pin does **not** dominate a real image that's still off-scale elsewhere in the same
  document; both fixes are required, neither alone is sufficient.

Always verify a fix for this class of bug lands `Document.dpi` at **exactly** 72, not merely
"lower than before" — a value that improved but didn't reach 72 is still a real, live bug, just a
smaller one.

*(Correction found later, worth recording: the dpi inflation itself may be entirely cosmetic if
your text-rendering path also reads `TextFrameInterface.storyToDomainTransform`'s scale — that
scale is the exact reciprocal of the dpi inflation and the two cancel out, so text can render at
its correct real size regardless of `Document.dpi`'s reported value. Check both properties
together before concluding text is actually wrong-sized on screen; a `Document.dpi` inflation with
no accompanying scale-transform inflation is not a visible bug.)*

### A closed straight-edged contour imports with ~3x its real point count — but it's cosmetic, not corruption
A closed `<GeometryPathType>` contour whose points are all "sharp corners" (`LeftDirection` /
`RightDirection` both equal to `Anchor` — i.e. a plain polygon with no real bezier handles)
imports with roughly **3x** its true point count. Confirmed at wildly different scales: a
synthetic 10-point decagon imported as 31 points; a real 2410-point traced-illustration contour
imported as 7228 points — same ~3x ratio either way, so it's a general import behavior, not
something that only appears on huge/complex input.

**This is cosmetic, not a real defect.** Dumping every imported point's exact coordinates showed
each original vertex simply repeated 2–3 times at the *exact same location* — not shifted, not
reinterpolated elsewhere — and the curve's bounding box matched the true input polygon's bounding
box precisely. Duplicate coincident points on a straight edge cannot change a NONZERO/EVEN-ODD
fill result, area, or rendered shape.

**Practical implication:** don't treat an imported point-count mismatch alone as evidence of a
real geometry/fill corruption bug. It's tempting — it looks exactly like the smoking gun for a
"filled area that should be empty" symptom — but verify by comparing actual coordinates and
bounding boxes before spending further effort chasing it as the cause.

### A visually-wrong fill *inside* a large (800+ contour) NONZERO compound remains unexplained
Documented here as an open item rather than a solved lesson, specifically so it doesn't need
re-discovering blind: a single very large compound (in this project's case, an 844-subpath
Figma vector — a traced/vectorized illustration, ~560KB of raw path data) can paint solid fill
across small areas that the *source* renderer leaves transparent at the same spot, even after:

- Confirming the generated `.idml` XML is byte-for-byte correct against the source (same contour
  count, same total point count, same per-contour point counts, same order).
- Ruling out document/paint order as the cause.
- Ruling out the point-duplication behavior above as the cause (verified cosmetic).

Every smaller compound this project tested (a donut, a "B"-shaped double-counter, a 3-level
bullseye — a handful of contours each) rendered correctly. The remaining, untested hypothesis: an
Affinity-side limitation or approximation in its own NONZERO-fill/self-intersection resolution
specifically at a much larger contour count. If your export target includes large traced/vectorized
illustrations, budget time to test at this scale specifically — small hand-built test compounds
will not surface this.

---

## Figma-side source-data quirks worth knowing before you start exporting

These aren't about IDML or Affinity at all — they're about what Figma's Plugin API actually
returns, and are easy to get wrong regardless of your export target.

### A Figma `LineNode` exposes no `vectorPaths` at all
That property lives on `VectorNode` only. `LINE` only gets `GeometryMixin`
(`fills`/`strokes`/`strokeCap`/`fillGeometry`/`strokeGeometry`) — code that reads
`node.vectorPaths` for geometry will find nothing for every plain line and fall through to
whatever your raster/PNG fallback is, with zero editable geometry, silently.

A `LINE`'s geometry is fully determined *without* `vectorPaths`: `height` is always 0 and the
segment runs along the local x-axis from `(0,0)` to `(width,0)`, with any angle carried in
`absoluteTransform` rather than local coordinates. Synthesize `M 0 0 L <width> 0` and feed it
through your normal single-subpath parse/transform pipeline — do **not** use `strokeGeometry` as
the fallback; that's the *outlined* stroke (a closed filled band), which loses the real stroke
weight and any arrowhead caps a centerline representation keeps.

### `node.vectorPaths.length` is not a reliable subpath count
Figma can put **multiple disconnected `M` moves inside a single `vectorPaths[i].data` string** —
`vectorPaths.length === 1` does not mean the data is one real subpath. A real confirmed example: a
"branching" vector layer (several line segments sharing an endpoint) reported
`vectorPaths.length === 1` while its `.data` string contained three separate `M` moves. Always
split each entry's own `data` on internal `M`/`m` boundaries yourself (regardless of array length)
before treating "one entry = one subpath."

### `getStyledTextSegments` needs every font loaded first, or style reads can be wrong/incomplete
Call `node.getRangeAllFontNames(0, node.characters.length)` and `figma.loadFontAsync()` every
returned font **before** reading a mixed-style text node's segments/styles — reading before
loading is a documented source of incorrect style data for segments using an unloaded font.

### A bare CR (`U+000D`) is ordinary whitespace in Figma, never a line break
Only `\n` (and Figma's own soft-wrap points) are real breaks. Pasted copy commonly carries stray
CRs from other applications; treating a lone CR the same as LF invents extra line/paragraph breaks
that don't exist in Figma's own rendered layout — confirmed by comparing against Figma's own
generated code for an affected node. Normalize a surviving CR to a plain space at text-assembly
time rather than treating it as structural.

### Coordinate-system reads must stay consistent — `absoluteTransform`/`absoluteBoundingBox` are genuinely absolute; some *other* per-artboard properties are not
Figma's `absoluteTransform` and `absoluteBoundingBox` are real, document-wide absolute
coordinates and are safe to use for position math regardless of nesting depth (through groups,
component instances, etc.) — verified directly by reading them at every nesting depth in a
component. But this is not universally true of every "position-flavored" property on every
object: this project separately confirmed that under a coordinate-system-relative API mode,
comparing one side of a position check in one coordinate system against the other side in a
different one is a real, expensive-to-diagnose bug class (get identical coordinate systems on
*both* sides of every position comparison, every time — this was, by a wide margin, the single
most expensive lesson across this whole project, spanning both the IDML and the SVG/JSX export
paths).

### PostScriptName for a variable font: try "spaces removed" first, keep a small exception list
When writing an IDML `<Font PostScriptName="...">` declaration for a variable font instance (e.g.
mapping Figma's `fontName.family` "Reddit Sans Condensed" + `fontName.style` "Bold"), the dominant
real-world PostScript naming convention is **spaces removed**: `"Reddit Sans Condensed"` +
`"Bold"` → `"RedditSansCondensed-Bold"`. Confirmed correct and resolvable against a real installed
variable font's own named-instance list (`FontFamily.fonts[].postscriptName`, queried live via the
Affinity SDK). A minority of fonts hyphenate instead (`"Pramukh Rounded Variable"` →
`"Pramukh-Rounded-Variable-Bold"`) — keep those as a small, explicit exception list rather than
trying to derive the convention generically; there's no reliable signal in Figma's own API to
distinguish the two conventions ahead of time.

---

## Verification methodology

The single biggest force-multiplier across this whole project was **never trusting a render or a
code read alone** — every fact above was confirmed by one or both of:

1. **Live script introspection of an actually-opened document.** Affinity's own scripting API
   (`Story.getGlyphAtts()`/`getParagraphAtts()`, `Document.dpi`/`Document.format`,
   `curvesInterface.polyCurve`, `lineStyleInterface.lineStyleDescriptor`, and so on) reads the
   *true* imported state — several of the bugs above were completely invisible by eye until
   measured this way (the leading/DPI-inflation bugs in particular "looked right" at a glance).
2. **Minimal synthetic probe packages.** For any Affinity-import-specific question (does structure
   X work, does condition Y trigger behavior Z), building the smallest possible standalone `.idml`
   that isolates just that one question — rather than testing against a full real export — made
   answers unambiguous and fast to get. The compound-shape structure question, the DPI-inflation
   binary search, and the point-duplication check above were all settled this way.

Where a hypothesis looked promising from code-reading alone (twice, in the "mountain fill" bug
covered in this project's own CHANGELOG under "Investigated, not fixed") it did not survive this
kind of direct verification — treat a plausible-sounding code-level theory about Affinity/InDesign
import behavior as unconfirmed until checked this way, no matter how clean the code trace looks.
