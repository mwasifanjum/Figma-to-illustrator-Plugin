====================================================
  EXPORT TO ILLUSTRATOR - WELCOME!
====================================================

Thank you for Using Export to Illustrator. This tool is designed to provide the highest fidelity handoff between Figma and Adobe Illustrator, perfect for professional print, branding, and vector workflow.

--- WHAT'S IN THE BOX? ---

1. figma-plugin/: The source files for the Figma plugin.
2. (Built-in) One JSX script is automatically included in every ZIP export -- see
   step 3 below for what it does.
3. Instructional Documentation: This guide.

--- QUICK START GUIDE ---

1. INSTALL THE FIGMA PLUGIN
   - In Figma, click right button on the canvas and go to Plugins > development.
   - Click "Import plugin from manifest..."
   - Select the manifest.json file inside the figma-plugin/ folder.

2. EXPORT YOUR DESIGN
   - Open the plugin in Figma.
   - Select your frames.
   - Configure your settings (DPI, Mode, Alignment).
   - (Optional) Click "Scan Image DPI" to check that every placed image will actually print sharp
     at your chosen DPI BEFORE you export -- it flags anything too low-res and tells you exactly
     what to fix.
   - Click "Export Selected as SVG" and unzip the result.

3. FINALIZE IN ILLUSTRATOR
   - Open the .svg file in Adobe Illustrator.
   - Go to File > Scripts > Other Script...
   - Select '01-finish-in-illustrator.jsx' found INSIDE your unzipped export folder.
   - Wait for the script to reconstruct your artboards and fix text alignment! Read its "Done!"
     alert carefully.
   - Center and Bottom vertical text alignment are applied by the same script. If Illustrator
     refuses one, the alert says so and leaves those frames selected: set Type > Area Type
     Options > Align on them.

3b. OR: OPEN DIRECTLY IN AFFINITY (NO ILLUSTRATOR STEP)
   - Every export ZIP also bundles a 'Figma-Export.idml' with the same editable text, named color
     swatches, character styles, and linked images -- just open it directly in Affinity
     (File > Open) and keep it next to its 'Links/' folder.
   - Read 'AFFINITY_README.txt' inside your export folder first -- it covers what's fully supported,
     the two known gaps (line arrowheads; occasional font-substitution wrap differences), and how to
     convert the multi-page document it creates into floating per-frame artboards if you want those
     instead.

--- PRO TIPS FOR HIGH FIDELITY ---

* IMAGE DPI: Always run "Scan Image DPI" before a print export. It catches low-resolution images
  before you find out at the print shop, and tells you exactly what source resolution to swap in.
* TEXT ALIGNMENT: The JSX script applies horizontal and vertical (Center/Bottom) alignment
  automatically.
* CMYK: For print, set the plugin to CMYK mode. Swatches will be named with professional signatures.
* LARGE FILES: The plugin uses "Smart Chunking", so don't be afraid to export 100+ artboards at once.

--- SUPPORT ---

If you have any questions or need help, please contact through my linkedIn profile @mwasifanjum or discord https://discord.gg/BR7r8bfuST

Happy Designing!
====================================================
