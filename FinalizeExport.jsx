// FinalizeExport.jsx
// Run this in Illustrator after opening the SVG.
// 1. Creates Artboards from Clipping Paths (Perfect sizing)
// 2. Merges Text Frames and applies Alignment (Fixes text flow)

#target illustrator

function main() {
    if (app.documents.length < 1) {
        alert("No document open.");
        return;
    }

    var doc = app.activeDocument;
    app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;
    var layer = doc.layers[0];
    
    // ==========================================
    // STEP 1: CREATE ARTBOARDS
    // ==========================================
    var frameGroups = [];
    
    // Find all top-level groups (Frames)
    for (var i = 0; i < layer.pageItems.length; i++) {
        var item = layer.pageItems[i];
        if (item.typename === "GroupItem") {
            frameGroups.push(item);
        }
    }

    if (frameGroups.length > 0) {
        createArtboardsFromFrames(doc, frameGroups);
    }

    // ==========================================
    // STEP 2: MERGE TEXT & ALIGNMENT
    // ==========================================
    var allGroups = [];
    collectGroups(doc, allGroups);
    
    // Process groups in reverse order (deepest first)
    for (var j = allGroups.length - 1; j >= 0; j--) {
        processGroup(allGroups[j]);
    }

    app.redraw();
    alert("✓ Done!\n\n1. Created " + frameGroups.length + " artboards.\n2. Merged text frames.");
}

// --------------------------------------------------
// ARTBOARD FUNCTIONS
// --------------------------------------------------

function createArtboardsFromFrames(doc, frameGroups) {
    var framesData = [];

    // Extract bounds from Clipping Paths
    for (var i = 0; i < frameGroups.length; i++) {
        var item = frameGroups[i];
        var frameData = {
            item: item,
            width: 0, height: 0, x: 0, y: 0, found: false
        };

        // Navigate: Frame -> <Clip Group> -> <Clipping Path>
        if (item.pageItems.length > 0) {
            var clipGroup = item.pageItems[0]; 
            if (clipGroup.typename === "GroupItem" && clipGroup.pageItems.length > 0) {
                // The last item in <Clip Group> is usually the <Clipping Path>
                var clipPathItem = clipGroup.pageItems[clipGroup.pageItems.length - 1]; 
                
                if (clipPathItem.typename === "PathItem") {
                    var rawBounds = clipPathItem.geometricBounds;
                    
                    // In Illustrator: Y increases DOWNWARD
                    // So "top" is the SMALLER Y value, "bottom" is the LARGER Y value
                    var left = Math.min(rawBounds[0], rawBounds[2]);
                    var right = Math.max(rawBounds[0], rawBounds[2]);
                    var top = Math.min(rawBounds[1], rawBounds[3]);    // Smaller Y = higher up
                    var bottom = Math.max(rawBounds[1], rawBounds[3]); // Larger Y = lower down
                    
                    var width = right - left;
                    var height = bottom - top;
                    
                    frameData.rect = [left, top, right, bottom];
                    frameData.found = true;
                    frameData.x = left;
                    frameData.y = top;
                    frameData.width = width;
                    frameData.height = height;
                }
            }
        }

        // Fallback if clipping path not found
        if (!frameData.found) {
            var rawBounds = item.geometricBounds;
            
            var left = Math.min(rawBounds[0], rawBounds[2]);
            var right = Math.max(rawBounds[0], rawBounds[2]);
            var top = Math.min(rawBounds[1], rawBounds[3]);
            var bottom = Math.max(rawBounds[1], rawBounds[3]);
            
            var width = right - left;
            var height = bottom - top;
            
            frameData.rect = [left, top, right, bottom];
            frameData.x = left;
            frameData.y = top;
            frameData.width = width;
            frameData.height = height;
        }
        framesData.push(frameData);
    }

    // Sort frames: Bottom-to-Top, Left-to-Right
    framesData.sort(function(a, b) {
        var yDiff = Math.abs(a.y - b.y);
        if (yDiff > 100) return b.y - a.y;
        return a.x - b.x;
    });

    // DEBUG: Show what coordinates we're working with
    if (framesData.length > 0) {
        var f0 = framesData[0];
        // alert("DEBUG - First frame:\n" +
        //       "rect=[" + f0.rect.join(", ") + "]\n" +
        //       "x=" + f0.x + ", y=" + f0.y + "\n" +
        //       "w=" + f0.width + ", h=" + f0.height);
    }

    // Shift all frames to positive coordinates to avoid Illustrator errors
    var minX = 0, minY = 0;
    for (var i = 0; i < framesData.length; i++) {
        var r = framesData[i].rect;
        if (r[0] < minX) minX = r[0];
        if (r[3] < minY) minY = r[3];
    }
    var offsetX = Math.abs(minX);
    var offsetY = Math.abs(minY);

    // Resize/Create Artboards
    if (framesData.length > 0) {
        var first = framesData[0];
        var r = first.rect;
        var artboardRect = [
            Math.max(0, r[0] + offsetX),
            Math.max(0, r[1] + offsetY),
            Math.max(0, r[2] + offsetX),
            Math.max(0, r[3] + offsetY)
        ];
        doc.artboards[0].artboardRect = artboardRect;
        doc.artboards[0].name = "Frame 1";
    }

    for (var i = 1; i < framesData.length; i++) {
        var f = framesData[i];
        var r = f.rect;
        
        // Build clean rect array with all positive values
        var artRect = [
            Math.max(0, r[0] + offsetX),
            Math.max(0, r[1] + offsetY),
            Math.max(0, r[2] + offsetX),
            Math.max(0, r[3] + offsetY)
        ];
        
        doc.artboards.add(artRect);
        doc.artboards[i].name = "Frame " + (i + 1);
    }
}

// --------------------------------------------------
// TEXT MERGE FUNCTIONS
// --------------------------------------------------

function collectGroups(container, result) {
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        if (isValid(item)) {
            if (item.typename === "GroupItem") {
                result.push(item);
                collectGroups(item, result);
            }
        }
    }
}

function isValid(item) {
    try { return item.typename !== undefined; } catch (e) { return false; }
}

function getAlignFromName(name) {
    if (!name) return null;
    var up = name.toUpperCase();
    if (up.indexOf("__ALIGN_CENTER") !== -1) return "CENTER";
    if (up.indexOf("__ALIGN_RIGHT") !== -1) return "RIGHT";
    return null;
}

function processGroup(group) {
    if (!isValid(group)) return;

    var groupName = group.name || "";
    var align = getAlignFromName(groupName);

    // Calculate group center/right for alignment
    var groupCenterX = group.left + (group.width / 2);
    var groupRight = group.left + group.width;
    var groupBounds = { left: group.left, top: group.top, width: group.width, height: group.height };

    var items = [];
    for (var i = 0; i < group.pageItems.length; i++) {
        if (isValid(group.pageItems[i])) items.push(group.pageItems[i]);
    }

    // Check if group contains ONLY text frames
    var allText = items.length >= 2;
    for (var j = 0; j < items.length; j++) {
        if (items[j].typename !== "TextFrame") {
            allText = false;
            break;
        }
    }

    if (allText) {
        // Sort by Y position (Top to Bottom)
        items.sort(function (a, b) { return b.top - a.top; });
        var target = items[0];
        target.move(group, ElementPlacement.PLACEBEFORE);

        // Merge other text frames into target
        for (var k = 1; k < items.length; k++) {
            var src = items[k];
            if (!isValid(src)) continue;
            
            // FIX: Capture leading from source to preserve line height
            var srcLeading = src.textRange.leading; 

            src.textRange.contents = "\r" + src.textRange.contents;
            src.textRange.move(target, ElementPlacement.PLACEATEND);
            
            // FIX: Re-apply leading to the newly added paragraph
            try {
                var pIdx = target.textRange.paragraphs.length - 1;
                var newPara = target.textRange.paragraphs[pIdx];
                newPara.paragraphAttributes.leading = srcLeading;
            } catch(e) {}
            
            src.remove();
        }

        // Apply Alignment if marker exists
        if (align) {
            applyTextAlignment(target, align, groupCenterX, groupRight, groupBounds);
        }
        
        // Remove empty container if needed (optional, usually we keep the frame)
        // try { group.remove(); } catch(e) {} 

    } else if (align) {
        // Just align existing text frames if they aren't being merged
        var frames = [];
        collectTextFrames(group, frames);
        for (var fi = 0; fi < frames.length; fi++) {
            repositionPointText(frames[fi], align, groupCenterX, groupRight);
        }
    }
}

function applyTextAlignment(textFrame, align, groupCenterX, groupRight, bounds) {
    var isAreaText = textFrame.kind === TextType.AREATEXT;
    
    if (isAreaText) {
        // For Area Text, we use Paragraph Justification
        var just = (align === "CENTER") ? Justification.CENTER : Justification.RIGHT;
        textFrame.textRange.paragraphAttributes.justification = just;
    } else {
        // For Point Text, we adjust position
        repositionPointText(textFrame, align, groupCenterX, groupRight);
        
        // If multi-line point text, convert to Area Text for better control
        if (textFrame.contents.indexOf("\r") !== -1) {
            var areaFrame = rebuildAsAreaText(app.activeDocument, textFrame.parent, textFrame, bounds);
            var just = (align === "CENTER") ? Justification.CENTER : Justification.RIGHT;
            areaFrame.textRange.paragraphAttributes.justification = just;
        }
    }
}

function rebuildAsAreaText(doc, parent, pointFrame, bounds) {
    if (!isValid(pointFrame)) return pointFrame;

    var boxLeft = bounds.left;
    var boxTop = bounds.top;
    var boxWidth = Math.max(bounds.width, pointFrame.width) + 2;
    var boxHeight = Math.max(bounds.height, pointFrame.height) + 6;

    var textPath = doc.pathItems.rectangle(boxTop, boxLeft, boxWidth, boxHeight);
    textPath.stroked = false;
    textPath.filled = false;

    var areaFrame = doc.textFrames.areaText(textPath);
    areaFrame.move(parent, ElementPlacement.PLACEBEFORE);
    areaFrame.name = pointFrame.name;

    pointFrame.textRange.move(areaFrame, ElementPlacement.PLACEATEND);
    pointFrame.remove();
    return areaFrame;
}

function repositionPointText(textFrame, align, groupCenterX, groupRight) {
    if (!isValid(textFrame)) return;
    var w = textFrame.width;
    if (align === "CENTER") textFrame.left = groupCenterX - (w / 2);
    else if (align === "RIGHT") textFrame.left = groupRight - w;
}

function collectTextFrames(container, result) {
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        if (!isValid(item)) continue;
        if (item.typename === "TextFrame") result.push(item);
        else if (item.typename === "GroupItem") collectTextFrames(item, result);
    }
}

main();
