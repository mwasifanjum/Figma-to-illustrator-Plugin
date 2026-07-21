# Image Clipping Mask Export Learnings & Architecture

## Overview & Goal
The objective of this module is to convert Figma image mask groups (`<g mask="...">`) into Adobe Illustrator-compatible clipping masks (`<clipPath>`), preserving live vector mask geometry (circles, custom paths, polygons) and linked PNG images without position displacement, coordinate scaling bugs, or corrupted rendering in Illustrator.

---

## Key Technical Challenges

### 1. Illustrator SVG Importer Limitations
- Adobe Illustrator's SVG importer completely ignores standard SVG `<mask style="mask-type:alpha">` elements.
- Masked layers inside standard SVG `<mask` tags render completely unclipped or disappear entirely when opened in Illustrator.
- Illustrator requires manual conversion to standard SVG `<clipPath>` elements.

### 2. Coordinate Double-Offset Bug
- `<clipPath>` elements using `clipPathUnits="userSpaceOnUse"` (default) evaluate their geometry in the coordinate space of the referencing element.
- If a group has both `clip-path="url(#id)"` AND `transform="translate(x, y)"`, the clip shape coordinates are translated a second time by `(x, y)`.
- **Symptom:** The clipping shape shifts away from the image, creating narrow ~166px vertical strip clipping errors or hiding the image completely.

### 3. Mask Geometry Loss
- Figma exports mask vector definitions (e.g., `<circle cx="1488.92" cy="429.79" r="359.08">`) inside `<mask id="...">` tags in `<defs>`.
- Replacing these custom mask vectors with generic bounding box `<rect>` tags destroys circular/custom clipping paths in Illustrator.

### 4. Raw Image Bounding Box Mismatch
- Figma API's `node.absoluteBoundingBox` on an image layer inside a mask group returns the raw container bounds (e.g. `1007 x 1007` at `x=840`).
- The mask shape itself may be smaller (e.g. `718 x 718` circle at `x=1129`).
- Using raw bounding boxes directly causes top-right anchor scaling discrepancies and shifts the image relative to the mask.

### 5. `preserveAspectRatio="xMidYMid slice"` Zooming Bug
- Using `preserveAspectRatio="xMidYMid slice"` on exported linked `<image>` tags forces SVG renderers (browser & Illustrator) to zoom in and slice (crop) off image edges whenever pixel aspect ratios differ slightly from container boxes.

---

## Attempts & Failures Log

| Attempt | Approach | Result / Failure Cause |
| :--- | :--- | :--- |
| **Attempt 1** | Replace `<mask` with `<clipPath>` using generic `<rect>` bounds and apply `transform="translate(x,y)"` directly on the `<g clip-path="...">` group. | ❌ **FAILED**: Double coordinate translation offset. Clip rect shifted to `(x+x, y+y)`, producing a narrow 166px strip on the right edge of the canvas and losing the circle shape. |
| **Attempt 2** | Use absolute `x, y` directly on `<image x="841" y="71">` without any parent `<g transform="...">` group. | ❌ **FAILED**: Rendered correctly in web browsers, but Adobe Illustrator ignored `<image x/y>` inside clip groups, resetting the image to `(0,0)` relative to the mask. |
| **Attempt 3** | Snap image bounds using `rNode.absoluteBoundingBox` (`1007x1007` at `x=840`). | ❌ **FAILED**: Caused a top-right anchor scaling mismatch. The image was enlarged and offset left relative to the `718x718` circle mask at `x=1129`. |
| **Attempt 4** | Use `preserveAspectRatio="xMidYMid slice"`. | ❌ **FAILED**: Caused browsers and Illustrator to zoom in on the PNG and slice off the bottom/left edges of the building photo. |

---

## Current Working Implementation (v2.9.1 Checkpoint)

To solve all the above challenges simultaneously, the conversion loop in `code.js` implements the following structure:

```xml
<!-- 1. Preservation of exact vector geometry in <defs> -->
<defs>
  <clipPath id="maskclip_0">
    <circle cx="1488.92" cy="429.79" r="359.08" />
  </clipPath>
</defs>

<!-- 2. Untransformed outer group applies clip-path in absolute frame space -->
<g clip-path="url(#maskclip_0)">
  <!-- 3. Transformed inner group positions image (required by Illustrator) -->
  <g transform="translate(1129.84, 70.71)">
    <!-- 4. Image with preserveAspectRatio="none" fitted to mask bounds -->
    <image x="0" y="0" width="718.16" height="718.16" preserveAspectRatio="none" xlink:href="images/img_0.png" />
  </g>
</g>
```

### Key Logic Steps in `code.js`:
1. **Extract Native Mask Vector Geometry**: `maskDefMatch` retrieves the exact `<circle>`, `<path>`, or `<ellipse>` from the original `<mask id="...">` definition.
2. **`getMaskShapeBounds(shapeStr)`**: Computes the exact frame-relative bounding box `(x, y, w, h)` of the mask shape (`cx - r, cy - r, 2*r, 2*r`).
3. **Double-Group Architecture**:
   - **Outer `<g clip-path="...">`**: Contains **no transform**, preventing double-offset bugs.
   - **Inner `<g transform="translate(x, y)">`**: Positions the image for Illustrator compatibility.
4. **`preserveAspectRatio="none"`**: Prevents artificial zooming/slicing on linked PNGs.
5. **Orphan Cleanup**: Deletes original unused `<mask` tags from the final SVG output to avoid dead code.

---

## Known Limitations & Next Steps

### Current Trade-Off:
- **Visual Match:** 100% visual match between Figma canvas, Web Browser SVG, and Adobe Illustrator.
- **Image Bounds:** Snapping image bounds to `maskBounds` (`718x718`) crops off the invisible outer parts of an image layer that extend beyond the mask in Figma (e.g. if the image layer was `1007x1007` under a `718x718` circle).

### Future Roadmap:
- Investigate extracting local matrix transformations (`transform="matrix(...)"`) from Figma's original image fill nodes so that full uncropped image bounds (`1007x1007`) can be preserved inside Illustrator clipping groups without displacement.
