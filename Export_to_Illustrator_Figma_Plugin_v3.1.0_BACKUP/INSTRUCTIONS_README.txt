====================================================
  FIGMA TO ILLUSTRATOR / AFFINITY - WELCOME!
====================================================

Thank you for using Figma to Illustrator / Affinity (v3.1.0). This tool is designed to provide the
highest fidelity handoff between Figma and Adobe Illustrator / Affinity Publisher, perfect for
professional print, branding, and vector workflow.

NOTE: This backup folder snapshots the plugin source as of v3.1.0. If you are reading this inside a
bundled EXPORT ZIP, the instructions below still apply.

--- WHAT'S IN THE BOX? ---

1. figma-plugin/: The source files for the Figma plugin.
2. (Built-in) Specialized JSX scripts for Illustrator and an Affinity .idml path are automatically
   included in every export -- see step 3 below.
3. Instructional Documentation: This guide.

--- QUICK START GUIDE ---

1. INSTALL THE FIGMA PLUGIN
   - In Figma, right-click the canvas and go to Plugins > development.
   - Click "Import plugin from manifest..."
   - Select the manifest.json file inside the figma-plugin/ folder.

2. EXPORT YOUR DESIGN
   - Open the plugin in Figma.
   - Select your frames.
   - Choose your target tab: "Illustrator" (SVG + JSX) or "Affinity" (native .idml).
   - Configure your settings (DPI, Mode, Alignment).
   - (Optional) Click "Scan Image DPI" to check that every placed image will actually print sharp
     at your chosen DPI BEFORE you export -- it flags anything too low-res and tells you exactly
     what to fix.
   - Click "Export Selected as SVG" (Illustrator) or "Export Selected for Affinity" and unzip.

3a. FINALIZE IN ILLUSTRATOR (SVG + JSX path)
   - Open the .svg file in Adobe Illustrator.
   - Go to File > Scripts > Other Script...
   - Select '01-create-artboards-and-merge-text.jsx' found INSIDE your unzipped export folder.
   - Wait for the script to reconstruct your artboards and fix text alignment! Read its "Done!"
     alert carefully.
   - IF THE ALERT ASKS FOR IT: some decks need one more manual step per frame for vertical text
     alignment (Illustrator doesn't allow this to be set by script alone). Run
     '02-select-center-align.jsx' and/or '03-select-bottom-align.jsx' the same way -- only the ones
     the alert actually lists -- each one selects and zooms to exactly the frames that need it, then
     you apply Type > Area Type Options > Align as shown. Most decks don't need this step at all.

3b. FINALIZE IN AFFINITY (native .idml path)
   - Open "Figma-Export.idml" directly in Affinity Publisher (File > Open). No Illustrator step.
   - Named colour swatches, character styles, and linked images come across live and editable.
   - Read AFFINITY_README.txt inside the export folder for the Affinity-specific notes.

--- PRO TIPS FOR HIGH FIDELITY ---

* IMAGE DPI: Always run "Scan Image DPI" before a print export. It catches low-resolution images
  before you find out at the print shop, and tells you exactly what source resolution to swap in.
* TEXT ALIGNMENT (Illustrator): The main JSX script fixes center/right alignment automatically.
  Vertical alignment (Center/Bottom inside a text box) is the one setting Illustrator won't let a
  script apply directly -- that's what the numbered 02/03 companion scripts are for, and only when
  the main script's alert says you need them.
* CMYK: For print, set the plugin to CMYK mode. Swatches will be named with professional signatures.
* LARGE FILES: The plugin uses "Smart Chunking", so don't be afraid to export 100+ artboards at once.

--- SUPPORT ---

If you have any questions or need help, please contact through my linkedIn profile @mwasifanjum or discord https://discord.gg/BR7r8bfuST

Happy Designing!
====================================================
