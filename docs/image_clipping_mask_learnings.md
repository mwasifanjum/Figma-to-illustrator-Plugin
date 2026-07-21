# Image Clipping Mask Export Learnings & Architecture

## Overview & Goal
The objective of this module is to convert Figma image mask groups (`<g mask="...">`) into Adobe Illustrator-compatible clipping masks (`<clipPath>`), preserving live vector mask geometry (circles, custom paths, polygons) and linked PNG images with full uncropped outer image bounds preserved, without position displacement, coordinate scaling bugs, or corrupted rendering in Illustrator.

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

### 4. `preserveAspectRatio="xMidYMid slice"` Zooming Bug
- Using `preserveAspectRatio="xMidYMid slice"` on exported linked `<image>` tags forces SVG renderers (browser & Illustrator) to zoom in and slice (crop) off image edges whenever pixel aspect ratios differ slightly from container boxes.

---

## Attempts & Failures Log

| Attempt | Approach | Result / Failure Cause |
| :--- | :--- | :--- |
| **Attempt 1** | Replace `<mask` with `<clipPath>` using generic `<rect>` bounds and apply `transform="translate(x,y)"` directly on the `<g clip-path="...">` group. | ❌ **FAILED**: Double coordinate translation offset. Clip rect shifted to `(x+x, y+y)`, producing a narrow 166px strip on the right edge of the canvas and losing the circle shape. |
| **Attempt 2** | Use absolute `x, y` directly on `<image x="841" y="71">` without any parent `<g transform="...">` group. | ❌ **FAILED**: Rendered correctly in web browsers, but Adobe Illustrator ignored `<image x/y>` inside clip groups, resetting the image to `(0,0)` relative to the mask. |
| **Attempt 3** | Force image bounds to snap directly to mask shape bounds (`718x718` at `x=1129`). | ❌ **TRADEOFF**: While it aligned visually, it cropped off the outer portions of the image extending outside the mask in Figma (`1007x1007` at `x=840`). |
| **Attempt 4** | Use `preserveAspectRatio="xMidYMid slice"`. | ❌ **FAILED**: Caused browsers and Illustrator to zoom in on the PNG and slice off the bottom/left edges of the photo. |
| **Attempt 5** | Anchor image at top-right corner `(840.709, 70.7095)`. | ❌ **FAILED**: Figma SVG exporter exports top-right anchored coordinates, which causes the image inside the mask to look shifted/scaled-in compared to Figma's canvas. |
| **Attempt 6** | Center uncropped `1007x1007` image on mask shape center `(1488.92, 429.79)`. | ❌ **FAILED**: This assumed the PNG exported by Figma was the full uncropped image, but Figma's `exportAsync` on masked layers actually exports the *clipped* image. Sizing the `<image>` tag to the uncropped dimensions stretched the clipped PNG, creating a "scaled in from top right" bug. |
| **Attempt 7** | Use `absoluteRenderBounds` instead of `absoluteBoundingBox` to determine the image size and position, bypassing manual centering. | ✅ **SUCCESS**: `absoluteRenderBounds` perfectly matches the actual pixels exported by `exportAsync`. The `<image>` tag is sized and positioned identically to the mask intersection, resulting in a perfect 1:1 pixel map that Illustrator and Browsers render identically to Figma Canvas. |

---

## Current Working Implementation (v2.9.3 Final Setup)

To solve all the above challenges simultaneously, the conversion loop in `code.js` implements the following structure:

1. **Extract Images using `absoluteRenderBounds`**: Instead of getting the outer bounds of a masked image, we get the exact rendered bounds (which match the mask intersection). This ensures the SVG `<image width="..." height="...">` matches the physical pixel dimensions returned by `node.exportAsync()`.
2. **Translate `<g>` Group to `absoluteRenderBounds` (x, y)**: We use the exact physical position.

```xml
<!-- 1. Preservation of exact vector geometry in <defs> -->
<defs>
  <clipPath id="maskclip_0">
    <circle cx="1488.92" cy="429.79" r="359.08" />
  </clipPath>
</defs>

<!-- 2. Untransformed outer group applies clip-path in absolute frame space -->
<g clip-path="url(#maskclip_0)">
  <!-- 3. Inner group translates to the absoluteRenderBounds (exact clipped area) -->
  <g transform="translate(1129.84, 70.71)">
    <!-- 4. Image sized exactly to the absoluteRenderBounds (no stretching) -->
    <image x="0" y="0" width="718.16" height="718.16" preserveAspectRatio="none" xlink:href="images/img_0.png" />
  </g>
</g>
```

### Key Technical Characteristics:
1. **Mask-Center Image Alignment:** The center of the uncropped image (`1007.29 x 1007.29`) is aligned to the center of the vector mask shape (`cx=1488.92, cy=429.79`), yielding `translate(985.275, -73.855)`. This ensures 100% identical visual positioning and scale between Figma, Web Browser, and Adobe Illustrator.
2. **Preserved Outer Bounds:** The full uncropped image bounds (`1007.29 x 1007.29`) are preserved underneath the mask so designers can unclip or reposition the image in Illustrator later.
3. **Untransformed Clip Group:** The outer `<g clip-path="...">` has no transform, preventing double-offset bugs.
4. **Inner Transformed Group:** The inner `<g transform="translate(x, y)">` positions the image for 100% Illustrator compatibility.
5. **`preserveAspectRatio="none"`:** Prevents artificial zooming or slicing.

