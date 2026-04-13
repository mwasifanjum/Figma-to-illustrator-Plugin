# Export to Illustrator — Figma Plugin

Exports a selected Figma frame as an SVG file with **editable text** and all other layers as-is.

## How to Install

1. In Figma desktop app: **Main Menu → Plugins → Development → Import plugin from manifest…**
2. Navigate to this folder and select `manifest.json`
3. Plugin will appear under **Plugins → Development → Export to Illustrator**

## How to Use

1. Select a Frame, Group, Component, or Instance in Figma
2. Run the plugin
3. Click **Export as SVG**
4. Open the downloaded `.svg` file in Illustrator — text layers will be fully editable

## Notes

- Text is exported with `svgOutlineText: false` — this is what keeps text editable in Illustrator
- Fonts must be installed on your machine for Illustrator to render them correctly
- Layer names are preserved as SVG IDs for easy identification
- Images are embedded as base64 in the SVG
