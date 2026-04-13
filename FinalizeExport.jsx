// FinalizeExport.jsx
// Run this in Illustrator after opening the SVG and creating artboards.
// Merges Text Frames and applies Alignment (Fixes text flow)

#target illustrator

function main() {
    if (app.documents.length < 1) {
        alert("No document open.");
        return;
    }

    var doc = app.activeDocument;
    app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;
    
    // ==========================================
    // MERGE TEXT & ALIGNMENT
    // ==========================================
    var allGroups = [];
    collectGroups(doc, allGroups);
    
    // Process groups in reverse order (deepest first)
    for (var j = allGroups.length - 1; j >= 0; j--) {
        processGroup(allGroups[j]);
    }

    app.redraw();
    alert("✓ Done!\n\nText frames merged and aligned.");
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
