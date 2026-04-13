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
3. Click **Export as SVG**
4. Open the downloaded `.svg` file in Illustrator — text layers will be fully editable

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
