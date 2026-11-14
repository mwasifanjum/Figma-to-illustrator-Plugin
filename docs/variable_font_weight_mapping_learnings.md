# Variable Font Weight Mapping Learnings & Solution Architecture

## 1. Problem Overview
When importing SVGs containing **Variable Fonts** (e.g., *Pramukh Rounded Variable*) into Adobe Illustrator, text elements consistently defaulted to **Black (900 weight)** instead of preserving the original weight specified in Figma (e.g., **Bold / 700 weight**).

---

## 2. Technical Root Cause Analysis

### A. Illustrator's Native SVG Importer Bug
When Adobe Illustrator opens an SVG file that directly references a Variable Font in `font-family`, Illustrator's SVG parser creates an internal, hidden **Variable Font Axis Binding Lock** on the text object. During import, the SVG parser fails to map weight parameters correctly and locks the weight slider axis (`wght`) to maximum (**900 / Black**).

### B. Read-Only ExtendScript Axis API
Adobe Illustrator's ExtendScript DOM has a read-only `axisVector` property for `TextFont`. As a result:
- No script can programmatically set or modify variable font axis values.
- Re-assigning `textFont = PramukhRoundedVariable-Bold` on an SVG-imported text frame updates the font reference name, but **keeps the hidden Variable Font Axis Vector locked at 900 (Black)**.
- Duplicating the text frame or clearing character styles still leaves the axis vector override attached to the text range.

---

## 3. The Breakthrough Solution Architecture

### Step 1: SVG Arial Placeholder (Bypassing the Import Lock)
During SVG generation in `ui.html`:
- Any text element referencing a variable font (font family containing `"Variable"`) has its SVG `font-family` attribute replaced with **`Arial`**, and any `font-weight` attributes/styles stripped.
- **Why this works:** When Illustrator opens the SVG file natively, it imports the text frame as a standard static font (`Arial`). Because Illustrator never sees the variable font name during SVG import, **it NEVER creates the broken variable font axis binding lock!**

### Step 2: JSX Script Variable Font Pass (Step 4c)
When the `.jsx` script runs in Illustrator:
1. It scans all text frames in the document for those using the `Arial` placeholder.
2. It matches each text frame against `BAKED_FIGMA_META` (using `findMeta` name matching, position coordinate distance matching, or fallback index matching).
3. For each matched text frame, it resolves the exact PostScript font name (e.g., `PramukhRoundedVariable-Bold`) using fuzzy scoring in `getExactFont()`.
4. It iterates over the characters of the text frame (`textRange.characters[i].characterAttributes.textFont = targetVarFont`) and assigns the target font instance per character.

Because the text frame is clean and free of SVG variable axis locks, Illustrator accepts `PramukhRoundedVariable-Bold` natively and displays the exact **Bold** weight!

---

## 4. Verification Results
- **Text Frame Count**: 18 frames in test document.
- **Variable Font Frames Detected**: 7 frames (`Pramukh Rounded Variable` Bold).
- **Result**: All 7 text frames successfully converted from Arial placeholder to **PramukhRoundedVariable-Bold**, rendering in **Bold weight**, with 100% editable live text and character styles attached.

---

## 4b. Update 2026-11-14 — what the SVG importer does with static vs variable fonts
Live-tested through the Illustrator MCP (full table in [illustrator_svg_import_findings.md](illustrator_svg_import_findings.md) §1):
a **static** family + weight (e.g. `SUSE` 500) imports correctly, but **variable** families never reach the
requested instance from the SVG (default instance, wrong weight, or the generic-fallback font). Sending real
names to the importer to "save" the JSX font pass was built and removed for that reason — the Arial
placeholder above is still the right design.

## 5. Summary of Modified Files
- `Export_to_Illustrator_Figma_Plugin/figma-plugin/ui.html`: Added SVG `fixSvgFontFamilies` Arial placeholder transformation and JSX Step 4c variable font replacement pass.
- `CHANGELOG.md`: Updated with v2.9.10 Variable Font resolution details.
