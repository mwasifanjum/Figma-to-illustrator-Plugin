# Export to Illustrator — Figma Plugin

Exports a selected Figma frame as an SVG file with **editable text** and all other layers as-is.

**Current Version:** 2.5.0

## How to Install

1. In Figma desktop app: **Main Menu → Plugins → Development → Import plugin from manifest…**
2. Navigate to this folder and select `manifest.json`
3. Plugin will appear under **Plugins → Development → Export to Illustrator**

## How to Use

1. Select a Frame, Group, Component, or Instance in Figma
2. Run the plugin
3. Enter your desired **export width in inches** (default: 11)
4. Click **Export Selected as SVG**
5. Open the downloaded `.svg` file in Illustrator
6. **To create separate artboards:** Run the included script (see below)

### Creating Separate Artboards in Illustrator

After opening the SVG in Illustrator:

1. Go to **File → Scripts → Other Script...**
2. Select `CreateArtboardsFromSVG.jsx` from this plugin folder
3. The script will automatically create an artboard for each Figma frame
4. Each artboard will be named after your original Figma frame

**Note:** Text layers remain fully editable throughout this process!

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
