# 🚀 Figma Community Launch Kit: Figma to Illustrator / Affinity

## 📌 Plugin Name
**Figma to Illustrator / Affinity — Editable Text, Images & Color Styles**

## 🏷️ Tagline
**Editable Text Boxes. Linked Images. Native Artboards. Print-Ready — DPI Checked.**

## 📖 Description (Copy-Paste to Community Page)
**The high-fidelity bridge for Print and Brand Designers.**

You export from Figma. You open the file in Illustrator. And everything is wrong. Text boxes are
shattered into individual lines. The "Illustrator export" another plugin promised is just an EPS in
disguise. Half your images are missing — or quietly too low-res to print. Colors land as one-off
RGB values instead of a real swatch library. Artboards are gone. And the plugin that somewhat works?
Locked behind a monthly subscription just to let you export your own work.

This is the reality of Figma-to-Illustrator handoff for most designers. It has been for years.

**Figma to Illustrator / Affinity** was built to fix exactly that — by someone who got tired of the same broken
workflow and decided to build the bridge that should have always existed. It's fully free, built for
the creative community, and it actually works.

Export your Figma frames into Adobe Illustrator with fully editable text boxes, preserved line
breaks and exact font weights, linked high-resolution images with a built-in DPI preflight check,
native artboards, and professional CMYK/Hex color swatches. No subscription. No watermark. No
paywall.

---

### 🔥 What makes this different

**📝 Editable Text Boxes — Line Breaks, Alignment & Weight Intact**
Most exporters flatten text or break multi-line boxes into separate lines. This plugin keeps every
text frame as a single editable box in Illustrator, with font properties, CENTER/RIGHT alignment,
and near pixel-perfect positioning for most cases — including Auto Layout frames, which now land
exactly where Figma placed them.

**🔤 Variable Fonts & Mixed Font Sizes — Preserved Exactly**
Variable fonts (Bold, SemiBold, etc.) now import at their exact weight instead of defaulting to
Black. Text boxes with multiple font sizes mixed in one box — a heading and body copy in the same
frame, for example — keep every run at its correct size instead of one size overriding the rest.

**📐 Vertical Align Precision**
Center- and Bottom-aligned text boxes now match Figma's own spacing exactly, using Illustrator's
real font metrics instead of an approximation.

**🖼 Linked High-Resolution Images — With a Built-In DPI Preflight**
Images are extracted and linked as hi-res PNGs at up to 300 DPI. Before you export, hit **Scan Image
DPI** to see exactly which placed images will print sharp and which won't — with the precise source
resolution needed to fix any that fall short. No more finding out at the print shop.

**🎨 Native Illustrator Artboards**
Your Figma frames become proper Illustrator artboards automatically. No manual setup. No missing
frames. Works across 50-page brand books and multi-frame social media grids.

**🎨 CMYK and Hex Color Swatches**
Every color in your design is added to the Illustrator swatches panel with standardized Hex or CMYK
naming. Hundreds of swatches handled without a problem.

**✍️ Character Styles Mapped**
Every text style from Figma is converted into a named Character Style in Illustrator. Your
typography system survives the export.

**⚡️ Multipart Chunking for Large Files**
Handles massive projects without memory crashes. Whether you have 10 frames or 150, the plugin
processes them in optimized chunks.

---

### 🛠 The Handoff

1. **Select** — Choose any number of frames in Figma.
2. **Scan (optional)** — Click **Scan Image DPI** to catch any images that won't print sharp before
   you export.
3. **Export** — Download the bundled ZIP from the plugin.
4. **Process** — Open the SVG in Illustrator, then run **`01-create-artboards-and-merge-text.jsx`**
   via `File > Scripts > Other Script`.
5. **Finish (if prompted)** — Some decks need one extra manual step for text vertical alignment.
   If the script's summary alert asks for it, run the matching companion script
   (`02-select-center-align.jsx` and/or `03-select-bottom-align.jsx`) the same way — each one selects
   and zooms to exactly the frames that need it. Most decks don't need this step at all.

That's it. Your file is ready for print or client delivery.

---

### 🏷️ Tags
#Illustrator #Export #Handoff #Print #Artboards #Vector #SVG #Adobe #DPI

---

## 📷 Screenshot Suggestions (Use your Storybook for these!)
1. **The Sidebar:** A clear shot of the plugin UI with "141 frames" selected.
2. **The result:** A split screen showing Figma on the left and the perfectly reconstructed Artboards
   in Illustrator on the right.
3. **The Swatches:** A close-up of the Illustrator Swatches panel showing the clean `C M Y K` naming.
4. **The DPI Preflight:** The Scan Image DPI results modal, showing a mix of pass/warn/fail rows —
   this is the feature screenshot that sells "Print-Ready" as more than a slogan.

---

## 📝 Release Notes — v2.10.0 (short, for the Figma Community "What's New" field)

✨ **Variable font support** — text now imports at its exact weight (Bold, SemiBold, etc.) instead
of defaulting to Black.

🎯 **Near pixel-perfect text positioning** for most cases — including Auto Layout frames, which now
land at the correct position instead of drifting.

📐 **Vertical align precision** — Center/Bottom-aligned text boxes now match Figma's spacing exactly.

🔤 **Multiple font sizes in one text box** now supported — mixed-size runs keep their correct sizes
instead of one overriding the rest.

🆕 **Image DPI Scanner** — checks every placed image's real resolution before export and flags
anything that won't print sharp.

---

## 📝 Release Notes — Full Detail (for CHANGELOG.md / GitHub, not Figma)

**New**
- **Image DPI Preflight.** A new "Scan Image DPI" button checks every placed image's *true* print
  resolution against your target DPI before you export — catching low-res images before they go to
  print instead of after. Each flagged image tells you exactly how many source pixels you'd need to
  fix it, or the largest size it can safely print at as-is.
- Export now warns you if a DPI scan found problem images, with one click to proceed anyway if
  you've already accounted for it.

**Fixed**
- Text boxes with three or more different font sizes mixed in one box could apply the wrong size to
  the wrong characters — fixed.
- Text could occasionally land on the wrong artboard in multi-row, multi-column layouts — fixed.
- The gap above the first line of a text box now matches Figma's own spacing exactly, across every
  font and size.
- Centered text with letter-spacing could sit slightly off-center — fixed.
- The vertical-alignment helper scripts (for the rare deck that needs one) now reliably zoom to and
  highlight the exact frames that need attention, and report an accurate count.

**Improved**
- The whole Illustrator processing script now runs roughly 6x faster on large decks.
- The vertical-alignment helper scripts are now clearly numbered (`02-`, `03-`) so it's obvious
  they're optional follow-ups to the main script, not separate exports.
- The "How to Use" guide now walks through the full current workflow, including when (and why) the
  optional helper scripts are needed.
- The plugin window is wider by default so instructions and the new DPI report are easier to read.
