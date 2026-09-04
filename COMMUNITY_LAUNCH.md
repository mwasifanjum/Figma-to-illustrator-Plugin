# 🚀 Figma Community Launch Kit: Figma to Illustrator / Affinity (v3.1.0)

> **Status:** the live Community listing (as of this rewrite) is still the pre-Affinity v2.10.0
> copy — title, description, tags, and version history all predate the rename and the native
> `.idml`/Affinity export path. Everything below is the replacement copy, written to cover both
> export targets equally instead of Affinity being an afterthought.
>
> **One thing I did NOT claim:** InDesign compatibility. IDML is InDesign's own native format, so
> the exported `.idml` may well open cleanly there too — but every fidelity fix in this project's
> CHANGELOG was verified live against *Affinity* specifically, never InDesign. Given your own hook
> is "other plugins lie about what they export," claiming InDesign support without having verified
> it would be the exact thing you're calling out. Left it out; say the word if you've tested it
> yourself and want it added back in.

## 📌 Plugin Title (Community listing title field)
**Figma to Illustrator / Affinity — Editable Text, Images, Color Styles**

*(Matches the plugin's actual name everywhere else — manifest.json, the panel header, README.
Current live title: "Figma to Illustrator - Editable Text, Images & Color Styles" — 61 characters.
New one is 72, comfortably under Figma's ~100-char cap, keeps "Figma to Illustrator" intact for
anyone still searching that, and surfaces "Affinity" as its own token for the newer search intent.)*

## 🏷️ Tagline
**Editable Text. Linked Images. Native Artboards & Pages. For Illustrator AND Affinity — DPI Checked.**

## 📖 Description (Copy-Paste to Community Page)
**The high-fidelity bridge for Print and Brand Designers — now for two apps, not one.**

You export from Figma. You open the file in Illustrator, or Affinity. And everything is wrong.
Text boxes are shattered into individual lines. The "Illustrator export" another plugin promised is
just an EPS in disguise. Half your images are missing — or quietly too low-res to print. Colors
land as one-off RGB values instead of a real swatch library. Artboards are gone. And the plugin
that somewhat works? Locked behind a monthly subscription just to let you export your own work.

This is the reality of Figma handoff for most designers. It has been for years.

**Figma to Illustrator / Affinity** was built to fix exactly that — by someone who got tired of the
same broken workflow and decided to build the bridge that should have always existed. It's fully
free, built for the creative community, and it actually works — with **two genuinely independent
export paths**, not one format awkwardly repurposed as the other:

- **→ Illustrator:** an SVG + a bundled ExtendScript (`.jsx`) that rebuilds real artboards, merges
  shattered text back into single editable boxes, and reconstructs named Character Styles and
  Global Swatches — run once from `File → Scripts → Other Script`.
- **→ Affinity:** a native **`.idml`** document — genuinely editable text, real named colour
  swatches, real character styles, and linked images, opened directly with `File → Open`. No
  Illustrator step. No manual Place. No SVG round-trip at all.

No subscription. No watermark. No paywall, on either path.

---

### 🔥 What makes this different

**📝 Editable Text Boxes — Line Breaks, Alignment & Weight Intact**
Most exporters flatten text or break multi-line boxes into separate lines. This plugin keeps every
text frame as a single editable box — in both Illustrator and Affinity — with font properties,
CENTER/RIGHT alignment, mixed colors and sizes *within the same box*, and exact variable-font
weights preserved. No more Bold text silently importing as Black.

**🔤 Variable Fonts & Mixed Font Sizes — Preserved Exactly**
Variable fonts (Bold, SemiBold, etc.) import at their exact weight instead of defaulting to Black.
Text boxes with multiple font sizes mixed in one box — a heading and body copy in the same frame,
for example — keep every run at its correct size instead of one size overriding the rest.

**📐 Vertical Align Precision**
Center- and Bottom-aligned text boxes match Figma's own spacing exactly, using each app's real font
metrics instead of an approximation.

**🖼 Linked High-Resolution Images — With a Built-In DPI Preflight**
Images are extracted and linked as hi-res PNGs at up to 300 DPI, on both export paths. Before you
export, hit **Scan Image DPI** to see exactly which placed images will print sharp and which won't
— with the precise source resolution needed to fix any that fall short. No more finding out at the
print shop.

**🎨 Native Artboards (Illustrator) & Pages (Affinity)**
Your Figma frames become proper Illustrator artboards, or a proper multi-page Affinity layout
document — automatically, either way. No manual setup. No missing frames. Works across 50-page
brand books and multi-frame social media grids.

**🎨 Real Named Color Swatches, Not One-Off Values**
Every color in your design becomes a real, named swatch — a Global Swatch in Illustrator, a named
colour in Affinity — with standardized Hex or CMYK naming. Hundreds of swatches handled without a
problem.

**✍️ Character Styles Mapped**
Every text style from Figma is converted into a named Character Style — in Illustrator's Character
Styles panel, or Affinity's own — so your typography system survives the export, not just the raw
formatting.

**🌗 Live Editable Effects (Affinity)**
Drop shadows and inner shadows import as real, live, editable Affinity effects — not baked into a
flat image. (Blurs, glass, noise, and texture effects still rasterize, since neither app's engine
can reproduce Figma's math for those exactly — see the app's own README for the honest list.)

**⚡️ Multipart Chunking for Large Files**
Handles massive projects without memory crashes. Whether you have 10 frames or 150, the plugin
processes them in optimized chunks.

---

### 🛠 The Handoff

1. **Select** — Choose any number of frames in Figma.
2. **Choose your target** — Pick the **Illustrator** or **Affinity** tab in the plugin panel.
3. **Scan (optional)** — Click **Scan Image DPI** to catch any images that won't print sharp before
   you export.
4. **Export** — Download the bundled ZIP from the plugin.
5. **Open it:**
   - **Illustrator:** open the `.svg`, then run **`01-create-artboards-and-merge-text.jsx`** via
     `File → Scripts → Other Script`. If the summary alert asks for one more step on a few frames
     (rare — Illustrator can't set vertical text alignment via script), run the matching companion
     script (`02-select-center-align.jsx` and/or `03-select-bottom-align.jsx`) the same way.
   - **Affinity:** open **`Figma-Export.idml`** directly — `File → Open`. That's it; nothing else to
     run.

That's it either way. Your file is ready for print or client delivery.

---

### 🏷️ Tags
#Illustrator #Affinity #AffinityPublisher #IDML #Export #Handoff #Print #Artboards #Vector #SVG
#Adobe #Serif #DPI #ColorSwatches

*(Kept every tag from the live listing that's still accurate, and added the Affinity-specific
search terms people actually type: `affinity`, `affinitypublisher`, `idml`. Dropped nothing.)*

---

## 📷 Screenshot Suggestions
1. **The Sidebar, both tabs:** side-by-side of the plugin panel on the Illustrator tab and the
   Affinity tab — you already have clean high-res captures of both
   (`plugin-ui-illustrator-tab.png` / `plugin-ui-affinity-tab.png`) sitting in the project root.
2. **The Illustrator result:** split screen, Figma on the left, the reconstructed Artboards +
   Swatches panel in Illustrator on the right.
3. **The Affinity result:** split screen, Figma on the left, the opened `.idml` in Affinity on the
   right — Pages panel and Colour panel visible, so it reads as "a real document," not a picture.
4. **The DPI Preflight:** the Scan Image DPI results modal, showing a mix of pass/warn/fail rows —
   this is the feature screenshot that sells "Print-Ready" as more than a slogan, on either path.

---

## 📝 Release Notes — v3.1.0 (short, for the Figma Community "What's New" field)

🆕 **Affinity export, no Illustrator required** — a second, independent export path builds a native
`.idml` document with genuinely editable text, real named colour swatches, real character styles,
and linked images. Open it straight in Affinity (`File → Open`) — no SVG round-trip, no manual
Place.

🌗 **Live editable shadows in Affinity** — drop and inner shadows import as real, editable effects,
not flattened images.

🔷 **Real compound shapes** — outlined text, outlined strokes, and boolean results now import as
genuine editable vectors with real holes, instead of rasterizing to PNG.

✏️ **Editable straight lines** — plain line/rule shapes now import as real editable strokes instead
of raster images.

🎨 **Rebrand** — "Figma to Illustrator" is now **"Figma to Illustrator / Affinity"**, with a new
icon, reflecting the plugin's real scope.

---

## 📝 Release Notes — Full Detail (for CHANGELOG.md / GitHub, not Figma)

See [CHANGELOG.md](CHANGELOG.md)'s `[Unreleased]` and `[3.1.0]` sections for the complete,
root-caused writeup of every fix in this release — DPI inflation causes, IDML `Leading`/winding/
clip-mask quirks, and the rest. Far too detailed for the Community "What's New" field, but it's the
receipts behind every claim above.
