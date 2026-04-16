# Feature Ideas & Roadmap Backlog

This document compiles potential advanced features and improvements to elevate the Figma-to-Illustrator plugin from a basic export utility into a professional production pipeline tool.

---

## 🟢 1. UI & Pro Export Controls (Figma Plugin)
*Give the user deep customization capabilities before they click export.*

*   **Custom Grid Settings:** Expose inputs in the UI for **"Frames per Row"** and **"Gap Spacing"** (currently hardcoded 72pt).
*   **Frame Sizing Options:** 
    *   **Actual Size (1x):** Export frames at their native Figma pixel dimensions.
    *   **Custom Size:** Input fields to set a specific export width in **Inches, Centimeters, or Millimeters**.
*   **Intelligent Image DPI:** Set image resolution based on final frame size and intended use:
    *   **Web (72 PPI):** Optimized for screens.
    *   **Print (300 DPI):** High-fidelity for physical production.
    *   *Note: All images remain as linked files to keep file weight manageable.*
*   **Color Mode Selection:** Choice between **RGB** or **CMYK** mode (utilizing Illustrator's default CMYK color profile settings).
*   **Convert Strokes to Outlines:** Flatten "Inside" and "Outside" strokes into vector fills to ensure 100% visual parity in Illustrator.
*   **Outline Text Toggle:** Checkbox to convert all typography to flattened shapes for reliable cross-system file sharing.
*   **Strip Hidden Layers:** Toggle to exclude hidden layers from the export packet to reduce clutter.

---

## 🔵 2. Illustrator Processing Architecture (`.jsx` Script)
*Bridge the gap between pure SVG structures and Adobe's proprietary systems.*

*   **Figma Components ➔ Illustrator Symbols:** Convert Figma Component layers into **native Illustrator Symbols** to keep instances linked globally.
*   **Smart Artboard Naming:** Pass original Figma frame names to Illustrator Artboard titles.
*   **Automated Color Mode Setup:** Ensure the Illustrator document profile matches the selected RGB or default CMYK setting from the plugin.
*   **Layer Organization:** Distribute grouped artwork onto dedicated, named Illustrator Layers relative to their Artboards.

---

## 🟡 3. Workflow, Maintenance, & Quality of Life
*Ensure smooth hand-offs and stable UX performance.*

*   **Font Manifest Generator (`fonts.txt`):** The plugin could scan all text layers on export and dynamically bundle a `fonts.txt` inside the ZIP file. This serves as a checklist declaring exactly which font families/weights must be installed prior to opening the SVG to prevent "Missing Font" bugs in Illustrator.
*   **Live Export Progress Bar:** Currently, the UI updates with the frame's name (e.g., "3/10 — Home Screen"). Implement a true visual loading bar protecting the user experience during large 40+ frame batch jobs.
*   **Font Risk Warning System:** Implement a pre-export scanner verifying `node.characters` and throwing warnings explicitly highlighting specific proprietary fonts flagged during the audit.
*   **Version Auto-Updater Trigger:** Build a minimal ping function retrieving version variables from the root repository notifying users immediately if they are running a deprecated version of the plugin.
