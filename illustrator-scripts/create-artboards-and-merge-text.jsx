// CreateArtboardsAndMergeText.jsx
// Step 1: Creates artboards from Figma frame groups in the exported SVG
// Step 2: Merges split text frames and applies alignment
// Run this in Illustrator AFTER opening the exported SVG

#target illustrator

function main() {
    if (app.documents.length === 0) {
        alert("Please open the exported SVG file first.");
        return;
    }

    var artboardCount = createArtboards();
    if (artboardCount === 0) return;

    mergeTextFrames();
    
    // Step 3: Reconstruction of named styles and swatches from Figma metadata
    cleanupUnwantedSwatches();
    applyNamedStylesToAll();

    alert("Done!\n\nCreated " + artboardCount + " artboards, merged text, and reconstructed named styles/swatches.");
}

// ─── STEP 1: Create Artboards ────────────────────────────────────────────────

function createArtboards() {
    var doc = app.activeDocument;
    var layer = doc.layers[0];
    
    // Redundancy: Ensure artwork is visible on the pasteboard
    centerArtwork(layer);

    var frameGroups = [];
    for (var i = 0; i < layer.pageItems.length; i++) {
        var item = layer.pageItems[i];

        if (item.typename === "GroupItem") {
            var frameData = {
                item: item,
                width: 0,
                height: 0,
                x: 0,
                y: 0,
                found: false
            };

            // Navigate: Frame → first <Clip Group> → last item (<Clipping Path>)
            if (item.pageItems.length > 0) {
                var clipGroup = item.pageItems[0];

                if (clipGroup.typename === "GroupItem" && clipGroup.pageItems.length > 0) {
                    var clipPathItem = clipGroup.pageItems[clipGroup.pageItems.length - 1];

                    if (clipPathItem.typename === "PathItem") {
                        var bounds = clipPathItem.geometricBounds;
                        frameData.x = bounds[0];
                        frameData.y = bounds[3];
                        frameData.width = bounds[2] - bounds[0];
                        frameData.height = bounds[1] - bounds[3];
                        frameData.found = true;
                    }
                }
            }

            // Fallback: use group's geometric bounds
            if (!frameData.found) {
                var bounds = item.geometricBounds;
                frameData.width = bounds[2] - bounds[0];
                frameData.height = bounds[1] - bounds[3];
                frameData.x = bounds[0];
                frameData.y = bounds[3];
            }

            frameGroups.push(frameData);
        }
    }

    if (frameGroups.length === 0) {
        alert("No frame groups found.\n\nMake sure you're using the SVG exported from the Figma plugin.");
        return 0;
    }

    // Sort frames: bottom-to-top rows, left-to-right columns
    frameGroups.sort(function (a, b) {
        var yDiff = Math.abs(a.y - b.y);
        if (yDiff > 100) return b.y - a.y;
        return a.x - b.x;
    });

    // Resize the first artboard to match the first frame
    var firstFrame = frameGroups[0];
    doc.artboards[0].artboardRect = [
        firstFrame.x,
        firstFrame.y + firstFrame.height,
        firstFrame.x + firstFrame.width,
        firstFrame.y
    ];
    doc.artboards[0].name = "Frame 1";

    // Create artboards for remaining frames
    for (var i = 1; i < frameGroups.length; i++) {
        var frame = frameGroups[i];
        var abRect = [
            frame.x,
            frame.y + frame.height,
            frame.x + frame.width,
            frame.y
        ];
        doc.artboards.add(abRect);
        doc.artboards[i].name = "Frame " + (i + 1);
    }

    app.redraw();
    return frameGroups.length;
}

// ─── STEP 2: Merge Text Frames ───────────────────────────────────────────────

function mergeTextFrames() {
    var doc = app.activeDocument;
    app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;

    var allGroups = [];
    collectGroups(doc, allGroups);
    for (var i = allGroups.length - 1; i >= 0; i--) {
        processGroup(allGroups[i], doc);
    }
}

function isValid(item) {
    try { var t = item.typename; return true; } catch (e) { return false; }
}

function getAlignFromName(name) {
    if (!name) return null;
    var up = name.toUpperCase();
    if (up.indexOf("__ALIGN_CENTER") !== -1) return "CENTER";
    if (up.indexOf("__ALIGN_RIGHT") !== -1) return "RIGHT";
    return null;
}

function collectGroups(container, result) {
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        if (!isValid(item)) continue;
        if (item.typename === "GroupItem") {
            result.push(item);
            collectGroups(item, result);
        }
    }
}

function processGroup(group, doc) {
    if (!isValid(group)) return;

    var groupName = "";
    try { groupName = group.name || ""; } catch (e) { }
    var align = getAlignFromName(groupName);

    var groupCenterX = 0;
    try { groupCenterX = group.left + (group.width / 2); } catch (e) { }
    var groupRight = 0;
    try { groupRight = group.left + group.width; } catch (e) { }

    var groupBounds = { left: 0, top: 0, width: 0, height: 0 };
    try { groupBounds.left = group.left; } catch (e) { }
    try { groupBounds.top = group.top; } catch (e) { }
    try { groupBounds.width = group.width; } catch (e) { }
    try { groupBounds.height = group.height; } catch (e) { }

    var items = [];
    for (var i = 0; i < group.pageItems.length; i++) {
        if (isValid(group.pageItems[i])) items.push(group.pageItems[i]);
    }

    var allText = items.length >= 2;
    for (var j = 0; j < items.length; j++) {
        if (items[j].typename !== "TextFrame") {
            allText = false;
            break;
        }
    }

    if (allText) {
        items.sort(function (a, b) { return b.top - a.top; });
        var target = items[0];
        try { target.move(group, ElementPlacement.PLACEBEFORE); } catch (e) { return; }

        for (var k = 1; k < items.length; k++) {
            var src = items[k];
            if (!isValid(src)) continue;
            try {
                src.textRange.contents = "\r" + src.textRange.contents;
                src.textRange.move(target, ElementPlacement.PLACEATEND);
                src.remove();
            } catch (e) { }
        }

        if (align) {
            try {
                var areaFrame = rebuildAsAreaText(doc, group, target, groupBounds);
                applyParagraphJustification(areaFrame, align);
                fitAreaTextToAlignment(areaFrame, align, groupCenterX, groupRight);
                // Stamp alignment tag onto the text frame so Pass 4 can find it later
                try {
                    var tag = (align === "CENTER") ? "__ALIGN_CENTER" : "__ALIGN_RIGHT";
                    if (areaFrame.name.toUpperCase().indexOf(tag) === -1) {
                        areaFrame.name = areaFrame.name + tag;
                    }
                } catch(e) {}
            } catch (e) { }
        } else {
            // No alignment — just keep target as-is outside the group
        }

        if (isValid(group)) {
            try { group.remove(); } catch (e) { }
        }

    } else if (align) {
        var frames = [];
        collectTextFrames(group, frames);
        for (var fi = 0; fi < frames.length; fi++) {
            var tf = frames[fi];
            try {
                var tfBounds = { left: tf.left, top: tf.top, width: tf.width, height: tf.height };
                var areaFrame = rebuildAsAreaText(doc, group, tf, tfBounds);
                applyParagraphJustification(areaFrame, align);
                fitAreaTextToAlignment(areaFrame, align, groupCenterX, groupRight);
                // Stamp alignment tag onto text frame for pass 4
                try {
                    var tag = (align === "CENTER") ? "__ALIGN_CENTER" : "__ALIGN_RIGHT";
                    if (areaFrame.name.toUpperCase().indexOf(tag) === -1) {
                        areaFrame.name = areaFrame.name + tag;
                    }
                } catch(e) {}
            } catch (e) {
                repositionPointText(tf, align, groupCenterX, groupRight);
            }
        }
    }
}

function collectTextFrames(container, result) {
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        if (!isValid(item)) continue;
        if (item.typename === "TextFrame") result.push(item);
        else if (item.typename === "GroupItem") collectTextFrames(item, result);
    }
}

function repositionPointText(textFrame, align, groupCenterX, groupRight) {
    if (!isValid(textFrame)) return;
    
    // We strictly avoid setting paragraphAttributes.justification on Point text here 
    // because it causes the Adobe text anchor to jump uncontrollably. Use area text conversion instead.

    try {
        var w = textFrame.width;
        if (align === "CENTER") textFrame.left = groupCenterX - (w / 2);
        else if (align === "RIGHT") textFrame.left = groupRight - w;
    } catch (e) { }
}

function rebuildAsAreaText(doc, group, pointFrame, bounds) {
    if (!isValid(pointFrame)) return pointFrame;

    var boxLeft = bounds.left;
    var boxTop = bounds.top;
    var boxWidth = Math.max(bounds.width, safeNumber(pointFrame.width)) + 2;
    var boxHeight = Math.max(bounds.height, safeNumber(pointFrame.height)) + 6;

    var areaFrame = null;
    var textPath = null;

    try {
        textPath = doc.pathItems.rectangle(boxTop, boxLeft, boxWidth, boxHeight);
        textPath.stroked = false;
        textPath.filled = false;

        areaFrame = doc.textFrames.areaText(textPath);
        try { areaFrame.move(group, ElementPlacement.PLACEBEFORE); } catch (moveErr) { }
        try { areaFrame.name = pointFrame.name; } catch (nameErr) { }
        try { areaFrame.note = pointFrame.note; } catch (noteErr) { }

        pointFrame.textRange.move(areaFrame, ElementPlacement.PLACEATEND);
        pointFrame.remove();
        return areaFrame;
    } catch (buildErr) {
        if (isValid(areaFrame)) {
            try { areaFrame.remove(); } catch (removeAreaErr) { }
        }
        if (isValid(textPath)) {
            try { textPath.remove(); } catch (removePathErr) { }
        }
    }

    areaFrame = pointFrame;
    try { areaFrame = pointFrame.convertPointObjectToAreaObject(); } catch (convertErr) { }
    try {
        areaFrame.left = boxLeft;
        areaFrame.top = boxTop;
    } catch (positionErr) { }
    return areaFrame;
}

function applyParagraphJustification(textFrame, align) {
    if (!isValid(textFrame)) return;

    var just = (align === "CENTER") ? Justification.CENTER : Justification.RIGHT;

    try {
        textFrame.textRange.paragraphAttributes.justification = just;
    } catch (rangeErr) { }

    try {
        for (var i = 0; i < textFrame.paragraphs.length; i++) {
            textFrame.paragraphs[i].paragraphAttributes.justification = just;
        }
    } catch (paragraphErr) { }

    try {
        for (var j = 0; j < textFrame.textRange.paragraphs.length; j++) {
            textFrame.textRange.paragraphs[j].paragraphAttributes.justification = just;
        }
    } catch (textRangeParagraphErr) { }
}

function fitAreaTextToAlignment(textFrame, align, groupCenterX, groupRight) {
    if (!isValid(textFrame)) return;

    try {
        if (align === "CENTER") textFrame.left = groupCenterX - (textFrame.width / 2);
        else if (align === "RIGHT") textFrame.left = groupRight - textFrame.width;
    } catch (e) { }
}

function safeNumber(value) {
    if (typeof value !== "number" || isNaN(value)) return 0;
    return value;
}

// ─── STEP 3: Style & Swatch Reconstruction ──────────────────────────────────

function centerArtwork(layer) {
    if (layer.pageItems.length === 0) return;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var i = 0; i < layer.pageItems.length; i++) {
        var bounds = layer.pageItems[i].geometricBounds;
        if (bounds[0] < minX) minX = bounds[0];
        if (bounds[2] > maxX) maxX = bounds[2];
        if (bounds[3] < minY) minY = bounds[3];
        if (bounds[1] > maxY) maxY = bounds[1];
    }
    var currentCX = (minX + maxX) / 2;
    var currentCY = (minY + maxY) / 2;
    for (var j = 0; j < layer.pageItems.length; j++) {
        try { layer.pageItems[j].translate(-currentCX, -currentCY); } catch (e) { }
    }
}

function cleanupUnwantedSwatches() {
    var doc = app.activeDocument;
    for (var i = doc.swatches.length - 1; i >= 0; i--) {
        try {
            var swName = doc.swatches[i].name.toLowerCase();
            // In SVG import, Figma often creates empty pattern definitions for nested paths or image masks.
            if (swName.indexOf("pattern") !== -1 || swName.indexOf("image") !== -1) {
                doc.swatches[i].remove();
            }
        } catch(e) {}
    }
}

function applyNamedStylesToAll() {
    var doc = app.activeDocument;
    var allItems = [];
    collectAllItems(doc, allItems);

    // ─── PASS 1: Collect unique colors ───
    var uniqueColors = {};  // hex -> RGBColor
    var pathItems = [];
    
    for (var i = 0; i < allItems.length; i++) {
        var item = allItems[i];
        if (!isValid(item)) continue;
        var tn = "";
        try { tn = item.typename; } catch(e) { continue; }
        
        if (tn === "PathItem" || tn === "CompoundPathItem") {
            pathItems.push(item);
            try {
                if (item.filled && item.fillColor && item.fillColor.typename === "RGBColor") {
                    var hex = rgbToHex(item.fillColor);
                    if (!uniqueColors[hex]) {
                        var cloned = new RGBColor();
                        cloned.red = item.fillColor.red;
                        cloned.green = item.fillColor.green;
                        cloned.blue = item.fillColor.blue;
                        uniqueColors[hex] = cloned;
                    }
                }
            } catch(e) {}
            try {
                if (item.stroked && item.strokeColor && item.strokeColor.typename === "RGBColor") {
                    var hex = rgbToHex(item.strokeColor);
                    if (!uniqueColors[hex]) {
                        var cloned = new RGBColor();
                        cloned.red = item.strokeColor.red;
                        cloned.green = item.strokeColor.green;
                        cloned.blue = item.strokeColor.blue;
                        uniqueColors[hex] = cloned;
                    }
                }
            } catch(e) {}
        }
    }

    // ─── PASS 2: Batch-create all swatches upfront ───
    var swatchMap = {};  // hex -> SpotColor
    var createdCount = 0;
    var errorLog = "";
    
    for (var hex in uniqueColors) {
        try {
            // Check if spot already exists
            var existingSpot = null;
            try { existingSpot = doc.spots.getByName(hex); } catch(e) {}
            
            if (existingSpot) {
                var sc = new SpotColor();
                sc.spot = existingSpot;
                sc.tint = 100;
                swatchMap[hex] = sc;
                createdCount++;
            } else {
                var newSpot = doc.spots.add();
                newSpot.name = hex;
                newSpot.color = uniqueColors[hex];
                
                var sc = new SpotColor();
                sc.spot = newSpot;
                sc.tint = 100;
                swatchMap[hex] = sc;
                createdCount++;
            }
        } catch(e) {
            errorLog += hex + ": " + e.message + "\n";
        }
    }

    // Count unique
    var uniqueCount = 0;
    for (var k in uniqueColors) uniqueCount++;

    // ─── PASS 3: Assign swatches to items ───
    for (var pi = 0; pi < pathItems.length; pi++) {
        var item = pathItems[pi];
        if (!isValid(item)) continue;
        try {
            if (item.filled && item.fillColor && item.fillColor.typename === "RGBColor") {
                var hex = rgbToHex(item.fillColor);
                if (swatchMap[hex]) item.fillColor = swatchMap[hex];
            }
        } catch(e) {}
        try {
            if (item.stroked && item.strokeColor && item.strokeColor.typename === "RGBColor") {
                var hex = rgbToHex(item.strokeColor);
                if (swatchMap[hex]) item.strokeColor = swatchMap[hex];
            }
        } catch(e) {}
    }

    // ─── PASS 4: Character Styles ───
    for (var ti = 0; ti < allItems.length; ti++) {
        var item = allItems[ti];
        if (!isValid(item)) continue;
        try {
            if (item.typename !== "TextFrame") continue;
            var itemName = "";
            try { itemName = item.name || ""; } catch(e) {}
            
            var styleName = extractName(itemName, "__STYLE_");
            if (!styleName) {
                var attr = item.textRange.characterAttributes;
                var fontName = "Font";
                try { fontName = attr.textFont.name; } catch (e) { }
                var size = Math.round((attr.size || 12) * 10) / 10;
                var colorHex = "";
                try {
                    if (attr.fillColor && attr.fillColor.typename === "RGBColor") {
                        colorHex = " " + rgbToHex(attr.fillColor);
                    }
                } catch(e) {}
                styleName = fontName + " " + size + "pt" + colorHex;
            }
            var charStyle = getOrCreateCharacterStyle(doc, styleName, item);
            if (charStyle) charStyle.applyTo(item.textRange);

            // RE-APPLY ALIGNMENT: Character Styles can reset paragraph justification
            var align = getAlignFromName(itemName);
            if (align) applyParagraphJustification(item, align);
        } catch(e) {}
    }
}

function collectAllItems(container, result) {
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        result.push(item);
        if (item.typename === "GroupItem") collectAllItems(item, result);
    }
}

function extractName(fullName, prefix) {
    if (!fullName || fullName.indexOf(prefix) === -1) return null;
    var parts = fullName.split(prefix);
    if (parts.length > 1) {
        var stylePart = parts[1].split("__")[0];
        return stylePart.replace(/_/g, " ");
    }
    return null;
}

function rgbToHex(rgbColor) {
    function toHex(n) {
        var h = Math.round(n).toString(16);
        return h.length === 1 ? "0" + h : h;
    }
    return "#" + (toHex(rgbColor.red) + toHex(rgbColor.green) + toHex(rgbColor.blue)).toUpperCase();
}

function getOrCreateGlobalColor(doc, name, sourceColor) {
    name = String(name).trim();
    if (!name) name = "Color";

    // 1. Try to fetch existing Spot Color
    try {
        var existingSpot = doc.spots.getByName(name);
        var sc = new SpotColor();
        sc.spot = existingSpot;
        sc.tint = 100;
        return sc;
    } catch (e) { }

    // 2. Prevent Name Conflicts with Non-Global Swatches
    var safeName = name;
    try {
        var normalSwatch = doc.swatches.getByName(name);
        if (normalSwatch && normalSwatch.color.typename !== "SpotColor") {
            safeName = name + " Global";
        }
    } catch (e) { }

    // 3. Create True Global Spot Color
    try {
        var newSpot = doc.spots.add();
        try { newSpot.name = safeName; } catch(err) { newSpot.name = safeName + " Spot"; }
        
        if (sourceColor && sourceColor.typename === "RGBColor") {
            var newRGB = new RGBColor();
            newRGB.red = sourceColor.red;
            newRGB.green = sourceColor.green;
            newRGB.blue = sourceColor.blue;
            newSpot.color = newRGB;
        } else if (sourceColor) {
            newSpot.color = sourceColor;
        }

        var newSpotColor = new SpotColor();
        newSpotColor.spot = newSpot;
        newSpotColor.tint = 100;
        return newSpotColor;
    } catch (e) { 
        // 4. FALLBACK: Normal Swatch
        try {
            var fallbackSwatch = doc.swatches.add();
            try { fallbackSwatch.name = safeName; } catch (err) { fallbackSwatch.name = safeName + " Swatch"; }
            
            if (sourceColor && sourceColor.typename === "RGBColor") {
                var fbRGB = new RGBColor();
                fbRGB.red = sourceColor.red;
                fbRGB.green = sourceColor.green;
                fbRGB.blue = sourceColor.blue;
                fallbackSwatch.color = fbRGB;
            } else if (sourceColor) {
                fallbackSwatch.color = sourceColor;
            }
            
            // Return the raw color to continue the script without crashing
            return sourceColor;
        } catch (fallbackErr) {
            return sourceColor; 
        }
    }
}

function getOrCreateCharacterStyle(doc, name, sampleFrame) {
    try { return doc.characterStyles.getByName(name); } catch (e) { }
    try {
        // Illustrator strictly REQUIRES the name passed as an argument to add()
        var newStyle = doc.characterStyles.add(name);
        var attr = newStyle.characterAttributes;
        var sampleAttr = sampleFrame.textRange.characterAttributes;
        
        try { attr.size = sampleAttr.size; } catch(e) {}
        try { attr.textFont = sampleAttr.textFont; } catch (e) { }
        try { attr.fillColor = sampleAttr.fillColor; } catch (e) { }
        return newStyle;
    } catch (e) { return null; }
}

main();
