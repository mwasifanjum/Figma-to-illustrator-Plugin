# Export to Illustrator — Figma Plugin

Exports a selected Figma frame as an SVG file with **editable text** and all other layers as-is.

**Current Version:** 4.0

## How to Install

1. In Figma desktop app: **Main Menu → Plugins → Development → Import plugin from manifest…**
2. Navigate to the `Export_to_Illustrator_Figma_Plugin/figma-plugin/` folder and select `manifest.json`
3. Plugin will appear under **Plugins → Development → Figma to Illustrator / Affinity**

## How to Use

1. Select one or more Frames, Groups, Components, or Instances in Figma
2. Run the plugin
3. *(Optional)* Click **Scan Image DPI** first to catch any placed images that won't print sharp at
   your target resolution — see [Image DPI Preflight](docs/image_dpi_preflight.md)
4. Click **Export Selected as SVG** to download a ZIP
5. Extract the ZIP and open the `.svg` file in Illustrator

### Post-Export Processing in Illustrator

The exported ZIP bundles everything needed, no separate scripts folder required:

1. Go to **File → Scripts → Other Script...**
2. Select **`01-create-artboards-and-merge-text.jsx`**. Wait for the "Done!" alert. It will:
   - Create a separate artboard for each Figma frame (exact size, no white edges)
   - Merge split text frames and apply proper alignment, fonts, and colors
   - Name each artboard after the original Figma frame
3. **If the alert asks for it** — Illustrator's Area Type vertical-alignment setting can't be applied
   via scripting, so some decks need one more manual step per frame. Run
   **`02-select-center-align.jsx`** and/or **`03-select-bottom-align.jsx`** the same way (only the
   ones the alert actually lists) — each selects and zooms to its frames, then you set
   **Type → Area Type Options... → Align** as shown. Skip this step if the alert didn't mention it.
   See [vertical_align_workflow.md](docs/vertical_align_workflow.md) for why this is a manual step.
4. **Done!** Verify your artboards.

## Key Features

- **Editable effects (Illustrator, optional, off by default)**: drop shadow, inner shadow and layer blur stay editable in
  Illustrator instead of becoming images. Effects Illustrator cannot reproduce (noise, texture, glass, shaders, background
  blur and a few geometry cases) are still exported as images. See
  [pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) Part 13.
- **Image DPI Preflight**: "Scan Image DPI" reports each placed image's *true* effective resolution
  against your target DPI — before you find out the hard way at print time. Full detail:
  [image_dpi_preflight.md](docs/image_dpi_preflight.md).
- **Smart Chunking**: Automatically splits giant selections into multiple safe SVG files to prevent
  Illustrator canvas overflow.
- **Editable Text**: Retains full editability with Character Styles in Illustrator, including
  multi-color/multi-size runs within one text box and exact variable-font weights.
- **Native Symbols**: Figma components are reconstructed as true Illustrator Symbol Masters.
- **CMYK/RGB Support**: Color-accurate export with automatic document profile handling.
- **High DPI**: Selectable resolution (72/150/300) for linked images.
- **Pixel-align text (always on)**: lines multi-line text boxes up with Figma's first baseline in Illustrator, and sets
  each line's leading to Figma's exact line pitch (verified within 1 px on a 37-frame test file and real decks; there is no
  option to turn it off). See [pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) Parts 11.9 and 12.
- **Affinity Export**: Every export also bundles a `Figma-Export.idml` — open it directly in Affinity
  (File → Open, no Illustrator step) for the same editable text, named swatches, character styles,
  and linked images, as a multi-page Layout document. See the `AFFINITY_README.txt` inside your
  export ZIP for the full picture, including known limitations (line arrowheads, occasional
  font-substitution wrap differences) and how to convert to floating per-frame artboards.

## Documentation

- [CHANGELOG.md](CHANGELOG.md) — full version history.
- [docs/pipeline_fidelity_reference.md](docs/pipeline_fidelity_reference.md) — master reference for
  *why* the pipeline reproduces Figma exactly (artboard placement, variable fonts, multi-color text,
  alignment persistence, performance, DPI preflight, nested-frame/swatch/mask fixes). Start here before
  touching the JSX. The script's final "Done!" alert also prints a per-stage timing breakdown — include a
  screenshot of it when reporting a slow run.
- [docs/illustrator_svg_import_findings.md](docs/illustrator_svg_import_findings.md) — live-tested facts
  about how Illustrator's SVG importer treats fonts, blend modes, opacity, clip paths and text boxes.
- `docs/*.md` — deep-dive investigation logs for specific problems, referenced from the master
  reference above.

## Version History

See [CHANGELOG.md](CHANGELOG.md) for a complete list of changes.

## Version Management

This project uses **Git** for version control. Here are common commands:

### View Version History
```bash
git log --oneline
```

### See What Changed
```bash
git show
```

### Revert to Previous Version
```bash
# View commit history
git log --oneline

# Revert to a specific commit (replace COMMIT_HASH)
git checkout COMMIT_HASH

# Or revert specific file
git checkout COMMIT_HASH -- code.js
```

### Create New Version
```bash
# After making changes
git add .
git commit -m "Description of changes"
```

### Tag a Release
```bash
git tag -a v2.6.0 -m "Release version 2.6.0"
```

## Notes

- Text is exported with `svgOutlineText: false` — this is what keeps text editable in Illustrator
- Fonts must be installed on your machine for Illustrator to render them correctly
- Layer names are preserved as SVG IDs for easy identification
- Images are saved as linked files in an `images/` folder alongside the SVG
