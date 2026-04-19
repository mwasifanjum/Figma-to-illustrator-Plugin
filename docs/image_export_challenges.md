# Image Export Challenges in Adobe Illustrator

This document chronicles our attempts to correctly export high-fidelity, linked raster images from Figma to Adobe Illustrator via SVG. Illustrator has a notoriously flawed SVG parser capable of destroying otherwise standard-compliant HTML/SVG files. 

## Approach 1: Spliced Linked Image (The 4ac0ec5 "Scaled & Mispositioned" State)
**Strategy**: Scan the native SVG output for nodes named `RID_X`, delete the shape element (e.g. `<path>`), and replace it entirely with a raw SVG `<image>` tag.
**The Problem**: 
* We multiplied the `width` and `height` properties in the SVG `<image>` tag by the 300-DPI scaling factor so the image wouldn't technically be squashed.
* We then tried to scale it back down with `<g transform="scale(...)">` (in some iterations) or ignored it completely.
* **Illustrator's Behavior**: Illustrator ignores mathematical bounding or scales up the asset significantly to match its physical raster pixels, completely ruining layout alignment and masking bounds. 
* **Side-Effect**: The vector shapes (strokes) were completely deleted since we replaced the geometry node entirely with the image tag.

## Approach 2: Atomic Transformer (The `<pattern>` Flattening State)
**Strategy**: Figma natively exports image fills as `<path fill="url(#pattern0)">` where the pattern contains a Base64 string. We ran a regex interceptor to extract the Base64, save it externally, and replace it inside the pattern with a linked `<image xlink:href="images/...">`.
**The Problem**: 
* The SVG rendered flawlessly in all major browsers.
* **Illustrator's Behavior**: Adobe Illustrator's importer has a hard-coded bug where it **cannot load external links inside of `<pattern>` tags**. It strips the linked asset entirely and renders the fill as a flat black block with no missing-link warning.

## Approach 3: Vector Underlay Injection
**Strategy**: Render the high-res PNG natively with Figma's `exportAsync`, strip the fills from the DOM, and insert the `<image>` tag manually *underneath* the native vector `<path>` with `fill="none"`. We set the `<image>` to exactly the 1x layout dimension, theoretically forcing Illustrator to shrink the high-res asset to fit.
**The Problem**: 
* While it solved the pattern blackout and retained vectors perfectly, the images were placed out of alignment.
* **Illustrator/Figma Discord**: Bounding box origins for heavily structured, rotated, or filtered vectors (`absoluteBoundingBox.x/y`) don't correspond globally 1:1 with Illustrator's imported compound SVG coordinate space hierarchy (especially after native `scale(0.4125)` matrix transformations on Frame wrappers). This pushed the injected pixel underlays wildly out of their expected SVG structural origin.

## Next Steps for Future Patches
* **Potential Strategy**: Utilize JSX Scripting (ExtendScript) post-processing instead of purely hacking the SVG. Since we're already generating the high-res `.png` files reliably, we can inject an empty "anchor rectangle" into the SVG that carries the `RID_x` id. The `.jsx` script can then automatically trigger `app.activeDocument.placedItems.add()`, importing the image directly inside Illustrator and snapping it dynamically bounding-box-to-bounding-box to the anchor rectangle. This bypasses Illustrator's horrible raw SVG importer entirely!
