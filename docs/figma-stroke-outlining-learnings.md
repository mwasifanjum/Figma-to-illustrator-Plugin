# Figma API: Resolving Stroke Outlining

During the development of the Figma-to-Illustrator plugin, we discovered several intricacies concerning how strokes are handled natively, exported natively, and modified programmatically via the Figma Plugin API.

### What Didn't Work
1.  **Figma's `svgSimplifyStroke: false` setting:**
    When utilizing `node.exportAsync({ format: "SVG", svgSimplifyStroke: false })`, we assumed Figma would natively collapse inside/outside or complex strokes into absolute path data (converting strokes to filled geometric paths). However, Figma still exports standard center-aligned strokes wrapped as raw `<path stroke="..." />` SVG elements to remain browser-compliant, failing to achieve high-fidelity visual translation (especially concerning how Illustrator calculates bounds for unexpanded strokes).
2.  **Using `figma.flatten()`:**
    Programmatically calling `figma.flatten([node])` behaves exactly like pressing `Ctrl+E` in Figma. It merges vector networks together but **retains the explicit stroke data**. An object with a fill and a stroke flattened onto itself remains an object with a fill and a stroke, meaning Illustrator continues receiving stroke thickness attributes instead of discrete shapes.
3.  **Assuming `outlineStroke` was unavailable:**
    Many AI libraries and unofficial documentations hallucinate `figma.outlineStroke()` not existing because of its obscure location inside `ComplexStrokesMixin`. This led to us trying to offload the duty entirely to Adobe Illustrator's JS engine (`app.executeMenuCommand('expand')`). Illustrator's expand action frequently fails silently if the exact selection environment isn't pristine, making it too brittle for automated production tasks.

### What Worked
The **only** reliable method for baking strokes into flat path geometries prior to export uses the specific `node.outlineStroke()` function, combined with rigid DOM reparenting.

**The Golden Pipeline:**
1.  **Clone First:** Always clone the active tree (`exportNode = node.clone()`) to prevent destructive actions on the user's actual Figma document.
2.  **Detach Instances:** The Figma API will throw runtime errors if you attempt to mutate geometry or outline strokes on nodes locked inside `InstanceNode` children. The tree must iterate bottom-up and execute `node.detachInstance()` first.
3.  **The Quirk with `outlineStroke()`:**
    ```javascript
    var outlined = node.outlineStroke();
    ```
    This method behaves identically to Figma's "Outline Stroke" (`Shift+Ctrl+O`) tool. The major quirk is that the method **returns a newly instantiated VectorNode containing the flattened stroke fill, but LEAVES THE ORIGINAL NODE INTACT.** 
    Additionally, Figma has a tendency to orphan this newly generated outlined node by dumping it straight onto the `figma.currentPage` root rather than alongside the original node inside our `exportNode` clone.
4.  **Re-parent and Re-align:**
    Since the newly generated `outlined` node might spawn outside of the export boundaries, we must forcibly snap it back into the sequence and match its dimensional origin.
    ```javascript
    if (node.parent && outlined.parent !== node.parent) {
      node.parent.appendChild(outlined);
      outlined.x = oldX;
      outlined.y = oldY;
    }
    ```
5.  **Strip and Hide Original:** Finally, we dynamically neutralize the original vector object (`node.strokes = []`) to prevent double-rendering in the SVG, ensuring a perfectly flat, stroke-free output for Illustrator to process.
