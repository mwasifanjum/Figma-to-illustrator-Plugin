// create-artboards-and-merge-text.jsx
// Step 1: Document CMYK configuration & Import Setup
// Step 2: Creates artboards & layer organization from Figma frame groups
// Step 3: Merges split text frames and applies alignment
// Step 4: Reconstructs named styles, swatches, and Symbol Masters

#target illustrator

function main() {
    if (app.documents.length === 0) {
        alert("Please open the exported SVG file first.");
        return;
    }
    
    var doc = app.activeDocument;

    // ─── STEP 1: Detect CMYK Config via Filename ───
    // Color mode encoded in filename (_CMYK / _RGB suffix). Conversion deferred to
    // end of script so a menu-command failure can't corrupt earlier processing state.
    var docName = ""; try { docName = doc.name || ""; } catch(e) {}
    var isCmyk = docName.toUpperCase().indexOf("CMYK") !== -1;
    var isOutlineStrokes = docName.toUpperCase().indexOf("_OL") !== -1;

    // Strip any legacy config marker groups (from older exports) as a safety net
    removeConfigMarkers(doc);

    // ─── STEP 2: Create Artboards & Sort Layers ───
    var frameGroups = [];
    centerArtwork(doc.layers[0]);
    
    // First pass: look for groups with FRAME__ prefix (new export format)
    var hasPrefixedFrames = false;
    for (var i = 0; i < doc.layers[0].pageItems.length; i++) {
        var item = doc.layers[0].pageItems[i];
        if (item.typename === "GroupItem" && item.name.indexOf("FRAME__") === 0) {
            hasPrefixedFrames = true;
            break;
        }
    }

    // Build frame list — use prefix detection if available, else fall back to ALL GroupItems
    for (var i = 0; i < doc.layers[0].pageItems.length; i++) {
        var item = doc.layers[0].pageItems[i];
        // Skip config marker groups
        if (item.name && item.name.indexOf("__CONFIG_") === 0) continue;
        
        var isFrame = hasPrefixedFrames
            ? (item.typename === "GroupItem" && item.name.indexOf("FRAME__") === 0)
            : (item.typename === "GroupItem");

        if (isFrame) {
            var rawName = item.name.replace(/^FRAME__/, "").replace(/__SYMBOL__$/, "");
            var frameData = { item: item, width: 0, height: 0, x: 0, y: 0, found: false, name: rawName };
            
            if (item.pageItems.length > 0) {
                var clipGroup = item.pageItems[0];
                if (clipGroup.typename === "GroupItem" && clipGroup.pageItems.length > 0) {
                    var clipPathItem = clipGroup.pageItems[clipGroup.pageItems.length - 1];
                    if (clipPathItem.typename === "PathItem") {
                        var bounds = clipPathItem.geometricBounds;
                        frameData.x = bounds[0]; frameData.y = bounds[3];
                        frameData.width = bounds[2] - bounds[0]; frameData.height = bounds[1] - bounds[3];
                        frameData.found = true;
                    }
                }
            }
            if (!frameData.found) {
                var bounds = item.geometricBounds;
                frameData.width = bounds[2] - bounds[0]; frameData.height = bounds[1] - bounds[3];
                frameData.x = bounds[0]; frameData.y = bounds[3];
            }
            // Only add frames with real dimensions
            if (frameData.width > 0 && frameData.height > 0) {
                frameGroups.push(frameData);
            }
        }
    }

    if (frameGroups.length === 0) return alert("No Figma frames detected.\n\nMake sure you're using the SVG exported from the Figma plugin.");

    frameGroups.sort(function (a, b) {
        var yDiff = Math.abs(a.y - b.y);
        if (yDiff > 100) return b.y - a.y;
        return a.x - b.x;
    });

    var firstFrame = frameGroups[0];
    
    // Illustrator canvas limit is ±16383pt — clamp artboard rects to prevent 'AOoC' Error 1200
    var CANVAS_MAX = 16383;
    function clampRect(left, top, right, bottom) {
        return [
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, left)),
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, top)),
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, right)),
            Math.max(-CANVAS_MAX, Math.min(CANVAS_MAX, bottom))
        ];
    }
    
    try {
        doc.artboards[0].artboardRect = clampRect(firstFrame.x, firstFrame.y + firstFrame.height, firstFrame.x + firstFrame.width, firstFrame.y);
    } catch(e) {
        // Fallback: reset artboard to a safe default size at origin
        doc.artboards[0].artboardRect = clampRect(0, firstFrame.height, firstFrame.width, 0);
    }
    doc.artboards[0].name = firstFrame.name;
    
    // Distribute into dedicated Layers intelligently
    var bgLayer = doc.layers[0];
    bgLayer.name = firstFrame.name + " Content";
    firstFrame.item.move(bgLayer, ElementPlacement.PLACEATEND);
    try { firstFrame.item.name = firstFrame.name; } catch(e) {} // strip FRAME__ prefix

    for (var i = 1; i < frameGroups.length; i++) {
        var frame = frameGroups[i];
        try {
            doc.artboards.add(clampRect(frame.x, frame.y + frame.height, frame.x + frame.width, frame.y));
        } catch(e) {
            // If artboard creation fails, try at origin offset
            try { doc.artboards.add(clampRect(0, (i + 1) * frame.height, frame.width, i * frame.height)); } catch(e2) {}
        }
        try { doc.artboards[i].name = frame.name; } catch(e) {}

        var newLayer = doc.layers.add();
        newLayer.name = frame.name + " Content";
        frame.item.move(newLayer, ElementPlacement.PLACEATEND);
        try { frame.item.name = frame.name; } catch(e) {} // strip FRAME__ prefix
    }
    app.redraw();

    // ─── STEP 3: Merge Text Frames ───
    mergeTextFrames(doc);
    
    // ─── STEP 4: Reconstruction ───
    cleanupUnwantedSwatches(doc);
    applyNamedStylesToAll(doc);
    convertFigmaSymbols(doc);

    // ─── STEP 4b: Outline Strokes ───
    // Handled natively in Figma before export via outlineStroke() API

    // ─── STEP 5: Convert Document to CMYK (deferred so earlier failures don't cascade) ───
    var cmykError = "";
    var docValid = false;
    try { docValid = (app.documents.length > 0 && doc && doc.documentColorSpace !== null); } catch(e) {}

    if (isCmyk && docValid && doc.documentColorSpace !== DocumentColorSpace.CMYK) {
        try {
            app.activeDocument = doc;
            app.executeMenuCommand('doc-color-cmyk');
        } catch(e) { cmykError = String(e); }
        // Re-acquire doc reference only if documents still exist
        docValid = false;
        try { if (app.documents.length > 0) { doc = app.activeDocument; docValid = true; } } catch(e) {}
    }

    var modeStr = "?";
    var styleCount = 0;
    if (docValid) {
        try { modeStr = (doc.documentColorSpace === DocumentColorSpace.CMYK) ? "CMYK" : "RGB"; } catch(e) {}
        try { styleCount = doc.characterStyles.length; } catch(e) {}
    }

    alert("Done!\n\nArtboards: " + frameGroups.length +
          "\nCMYK detected: " + (isCmyk ? "YES" : "NO") +
          "\nDoc color mode: " + modeStr +
          "\nCharacter styles: " + styleCount +
          "\nSpot swatches: " + (function(){try{if(docValid)return doc.spots.length; return "?";}catch(e){return "?";}})() +
          (cmykError ? "\nCMYK conv error: " + cmykError : ""));
}

function detectColorModeConfig(container, mode) {
    var marker = "__CONFIG_COLOR_MODE_" + mode + "__";
    if (container.typename === "Document") {
        for (var l = 0; l < container.layers.length; l++) {
            if (detectColorModeConfig(container.layers[l], mode)) return true;
        }
        return false;
    }
    try {
        for (var i = 0; i < container.pageItems.length; i++) {
            var item = container.pageItems[i];
            try { if ((item.name || "") === marker) return true; } catch(e) {}
            if (item.typename === "GroupItem") {
                if (detectColorModeConfig(item, mode)) return true;
            }
        }
    } catch(e) {}
    return false;
}

function removeConfigMarkers(container) {
    if (container.typename === "Document") {
        for (var l = 0; l < container.layers.length; l++) removeConfigMarkers(container.layers[l]);
        return;
    }
    try {
        for (var i = container.pageItems.length - 1; i >= 0; i--) {
            var item = container.pageItems[i];
            var nm = ""; try { nm = item.name || ""; } catch(e) {}
            if (nm.indexOf("__CONFIG_COLOR_MODE_") !== -1) {
                try { item.remove(); } catch(e) {}
                continue;
            }
            if (item.typename === "GroupItem") removeConfigMarkers(item);
        }
    } catch(e) {}
}

// ─── FIGMA METADATA EXTRACTOR ───
var FIGMA_META_MAP = {};

function extractFigmaMeta(doc) {
    try {
        for (var i = doc.textFrames.length - 1; i >= 0; i--) {
            var tf = doc.textFrames[i];
            if (tf.name === "__FIGMA_META__" || tf.contents.indexOf('%5B%7B%22n%22') > -1) {
                try {
                    // ExtendScript eval for decoding JSON
                    var decoded = decodeURIComponent(tf.contents);
                    var dataList = eval("(" + decoded + ")");
                    for (var k = 0; k < dataList.length; k++) {
                        var d = dataList[k];
                        FIGMA_META_MAP[d.n] = d; 
                    }
                } catch(e) {}
                tf.remove();
            }
        }
    } catch(e) {}
}

function mergeTextFrames(doc) {
    app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;
    extractFigmaMeta(doc);
    var allGroups = [];
    collectGroups(doc, allGroups);
    for (var i = allGroups.length - 1; i >= 0; i--) processGroup(allGroups[i], doc);
}

function convertFigmaSymbols(doc) {
    var allGroups = [];
    collectGroups(doc, allGroups);
    var symbolMap = {}; 
    for(var i=allGroups.length-1; i>=0; i--) {
        var g = allGroups[i];
        if (g.name && g.name.indexOf("__SYMBOL__") !== -1) {
            var sname = g.name.replace("__SYMBOL__", "");
            try {
                if (!symbolMap[sname]) {
                    var newSym = doc.symbols.add(g);
                    newSym.name = sname;
                    symbolMap[sname] = newSym;
                    var instance = doc.symbolItems.add(newSym);
                    instance.position = [g.left, g.top];
                    instance.move(g.parent, ElementPlacement.PLACEBEFORE);
                    g.remove();
                } else {
                    var instance = doc.symbolItems.add(symbolMap[sname]);
                    instance.position = [g.left, g.top];
                    instance.move(g.parent, ElementPlacement.PLACEBEFORE);
                    g.remove();
                }
            } catch(e) {}
        }
    }
}

// ─── UTILITIES & LOGIC ───

function isValid(item) {
    try { var t = item.typename; return true; } catch (e) { return false; }
}

function collectGroups(container, result) {
    try {
        for (var i = 0; i < container.pageItems.length; i++) {
            var item = container.pageItems[i];
            if (!isValid(item)) continue;
            if (item.typename === "GroupItem") { result.push(item); collectGroups(item, result); }
        }
    } catch(e) {}
    try {
        if (container.typename === "Document") {
            for(var l=0; l < container.layers.length; l++){
                collectGroups(container.layers[l], result);
            }
        }
    } catch(e) {}
}

function getAlignFromName(name) {
    if (!name) return null;
    var up = name.toUpperCase();
    if (up.indexOf("__ALIGN_CENTER") !== -1) return "CENTER";
    if (up.indexOf("__ALIGN_RIGHT") !== -1) return "RIGHT";
    return null;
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
        if (items[j].typename !== "TextFrame") { allText = false; break; }
    }

    if (allText) {
        // Collect __STYLE__ tag from any item before merge — topmost may not carry it
        var inheritedStyle = "";
        for (var jj = 0; jj < items.length; jj++) {
            try {
                var sm = (items[jj].name || "").match(/__STYLE_[A-Za-z0-9_]+/);
                if (sm && !inheritedStyle) { inheritedStyle = sm[0]; break; }
            } catch(e) {}
        }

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

        // Inject inherited __STYLE__ into target name if it's missing
        try {
            if (inheritedStyle && (target.name || "").indexOf("__STYLE_") === -1) {
                target.name = target.name + inheritedStyle;
            }
        } catch(e) {}

        if (align) {
            try {
                var areaFrame = rebuildAsAreaText(doc, group, target, groupBounds);
                applyParagraphJustification(areaFrame, align);
                fitAreaTextToAlignment(areaFrame, align, groupCenterX, groupRight);
                var tag = (align === "CENTER") ? "__ALIGN_CENTER" : "__ALIGN_RIGHT";
                if (areaFrame.name.toUpperCase().indexOf(tag) === -1) areaFrame.name += tag;
            } catch (e) { }
        }
        if (isValid(group)) { try { group.remove(); } catch (e) { } }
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
                var tag = (align === "CENTER") ? "__ALIGN_CENTER" : "__ALIGN_RIGHT";
                if (areaFrame.name.toUpperCase().indexOf(tag) === -1) areaFrame.name += tag;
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
    
    // ----- META DATA OVERRIDE -----
    var meta = null;
    try {
        var nm = pointFrame.name || "";
        var baseName = nm.replace(/__ALIGN_RIGHT|__ALIGN_CENTER|__STYLE_[A-Za-z0-9_]+/g, "");
        meta = FIGMA_META_MAP[nm] || FIGMA_META_MAP[baseName];
    } catch(e) {}
    
    if (meta) {
        boxWidth = meta.w + 2; // small epsilon for rendering differences
        boxHeight = meta.h + 8;
        if (meta.a === "RIGHT") boxLeft = pointFrame.left - boxWidth;
        else if (meta.a === "CENTER") boxLeft = pointFrame.left - (boxWidth / 2);
    }
    // ------------------------------

    var areaFrame = null;
    var textPath = null;
    try {
        textPath = doc.pathItems.rectangle(boxTop, boxLeft, boxWidth, boxHeight);
        textPath.stroked = false; textPath.filled = false;
        areaFrame = doc.textFrames.areaText(textPath);
        try { areaFrame.move(group, ElementPlacement.PLACEBEFORE); } catch (e) { }
        try { areaFrame.name = pointFrame.name; } catch (e) { }
        pointFrame.textRange.move(areaFrame, ElementPlacement.PLACEATEND);
        pointFrame.remove();
        return areaFrame;
    } catch (e) {
        if (isValid(areaFrame)) try { areaFrame.remove(); } catch (e) { }
        if (isValid(textPath)) try { textPath.remove(); } catch (e) { }
    }
    areaFrame = pointFrame;
    try { areaFrame = pointFrame.convertPointObjectToAreaObject(); } catch (e) { }
    try { areaFrame.left = boxLeft; areaFrame.top = boxTop; } catch (e) { }
    return areaFrame;
}

function applyParagraphJustification(textFrame, align) {
    if (!isValid(textFrame)) return;
    var just = (align === "CENTER") ? Justification.CENTER : Justification.RIGHT;
    try { textFrame.textRange.paragraphAttributes.justification = just; } catch (e) { }
    try { for (var i = 0; i < textFrame.paragraphs.length; i++) textFrame.paragraphs[i].paragraphAttributes.justification = just; } catch (e) { }
}

function fitAreaTextToAlignment(textFrame, align, groupCenterX, groupRight) {
    if (!isValid(textFrame)) return;
    try {
        if (align === "CENTER") textFrame.left = groupCenterX - (textFrame.width / 2);
        else if (align === "RIGHT") textFrame.left = groupRight - textFrame.width;
    } catch (e) { }
}

function safeNumber(value) { return (typeof value !== "number" || isNaN(value)) ? 0 : value; }

function centerArtwork(layer) {
    if (layer.pageItems.length === 0) return;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var i = 0; i < layer.pageItems.length; i++) {
        var bounds = layer.pageItems[i].geometricBounds;
        if (bounds[0] < minX) minX = bounds[0]; if (bounds[2] > maxX) maxX = bounds[2];
        if (bounds[3] < minY) minY = bounds[3]; if (bounds[1] > maxY) maxY = bounds[1];
    }
    var currentCX = (minX + maxX) / 2;
    var currentCY = (minY + maxY) / 2;
    for (var j = 0; j < layer.pageItems.length; j++) {
        try { layer.pageItems[j].translate(-currentCX, -currentCY); } catch (e) { }
    }
}

function cleanupUnwantedSwatches(doc) {
    for (var i = doc.swatches.length - 1; i >= 0; i--) {
        try {
            var swName = doc.swatches[i].name.toLowerCase();
            if (swName.indexOf("pattern") !== -1 || swName.indexOf("image") !== -1 || swName === "rgb red") {
                doc.swatches[i].remove();
            }
        } catch(e) {}
    }
}

function getColorIdentifier(color) {
    if (!color) return null;
    if (color.typename === "RGBColor") {
        return rgbToHex(color);
    } else if (color.typename === "CMYKColor") {
        return cmykToString(color);
    } else if (color.typename === "SpotColor") {
        return color.spot.name;
    }
    return null;
}

function applyNamedStylesToAll(doc) {
    var docName = ""; try { docName = doc.name || ""; } catch(e) {}
    var isTargetCmyk = docName.toUpperCase().indexOf("CMYK") !== -1;

    var allItems = [];
    collectAllItems(doc, allItems);
    var uniqueColors = {};
    var colorAssignments = [];
    var textItems = [];

    // Pass 1: Parse Colors & Build Assignments without mutating objects
    function recordColorMapping(obj, prop) {
        try {
            var rawCol = obj[prop];
            if (!rawCol || rawCol.typename === "NoColor") return;

            var virtualCol = rawCol;
            // Only covert if the target file is supposed to be CMYK
            if (isTargetCmyk && virtualCol.typename === "RGBColor") {
                virtualCol = rgbToCmykColor(virtualCol);
            }
            if (isTargetCmyk && virtualCol.typename === "CMYKColor") {
                virtualCol.cyan = Math.round(virtualCol.cyan);
                virtualCol.magenta = Math.round(virtualCol.magenta);
                virtualCol.yellow = Math.round(virtualCol.yellow);
                virtualCol.black = Math.round(virtualCol.black);
            }
            
            var id = getColorIdentifier(virtualCol);
            if (!id) return;

            if (!uniqueColors[id]) {
                uniqueColors[id] = cloneProperColor(virtualCol);
            }
            
            colorAssignments.push({ obj: obj, prop: prop, id: id });
        } catch(e) {}
    }

    // Traverse items and record mappings securely
    for (var i = 0; i < allItems.length; i++) {
        var item = allItems[i];
        if (!isValid(item)) continue;
        var tn = ""; try { tn = item.typename; } catch(e) { continue; }
        
        if (tn === "PathItem" || tn === "CompoundPathItem") {
            try { if (item.filled) recordColorMapping(item, "fillColor"); } catch(e) {}
            try { if (item.stroked) recordColorMapping(item, "strokeColor"); } catch(e) {}
        } else if (tn === "TextFrame") {
            textItems.push(item);
            var isMulti = false;
            try { if ((item.name || "").indexOf("__MULTICOLOR__") !== -1) isMulti = true; } catch(e) {}
            
            if (isMulti) {
                // If text frame is multi-color, record colors per character so we don't homogenize
                try {
                    for (var c = 0; c < item.textRange.characters.length; c++) {
                        var charAttr = item.textRange.characters[c].characterAttributes;
                        if (charAttr.fillColor) recordColorMapping(charAttr, "fillColor");
                        if (charAttr.strokeColor) recordColorMapping(charAttr, "strokeColor");
                    }
                } catch(e) {}
            } else {
                try {
                    var attr = item.textRange.characterAttributes;
                    if (attr.fillColor) recordColorMapping(attr, "fillColor");
                    if (attr.strokeColor) recordColorMapping(attr, "strokeColor");
                } catch(e) {}
            }
        }
    }

    // Pass 2: Generate Spot Swatches
    var swatchMap = {};
    for (var id in uniqueColors) {
        try {
            var safeId = id;
            var existingSpot = null;
            try { existingSpot = doc.spots.getByName(safeId); } catch(e) {}
            
            if (!existingSpot) {
                var newSpot = doc.spots.add();
                newSpot.name = safeId;
                newSpot.color = uniqueColors[id];
                existingSpot = newSpot;
            }
            var sc = new SpotColor(); sc.spot = existingSpot; sc.tint = 100;
            swatchMap[id] = sc;
        } catch(e) {}
    }

    // Pass 3: Apply Swatches directly using the assignments (O(1) lookup!)
    for (var a = 0; a < colorAssignments.length; a++) {
        try {
            var assignment = colorAssignments[a];
            var swatch = swatchMap[assignment.id];
            if (swatch) {
                 assignment.obj[assignment.prop] = swatch;
            }
        } catch(e) {}
    }

    // Pass 4: Typography and Text Formatting
    for (var ti2 = 0; ti2 < textItems.length; ti2++) {
        var item = textItems[ti2];
        if (!isValid(item)) continue;
        try {
            var itemName = ""; try { itemName = item.name || ""; } catch(e) {}
            var isMulti = itemName.indexOf("__MULTICOLOR__") !== -1;
            
            var styleName = extractName(itemName, "__STYLE_");
            if (!styleName) {
                // Walk ancestor chain — Illustrator nests text inside several
                // wrapper <g>s (clip groups, style groups). The __STYLE_ tag may be
                // anywhere up the tree, not just on the immediate parent.
                var p = item.parent, depth = 0;
                while (p && depth < 12) {
                    try {
                        var pname = p.name || "";
                        if (pname.indexOf("__STYLE_") !== -1) {
                            styleName = extractName(pname, "__STYLE_");
                            if (styleName) break;
                        }
                        p = p.parent;
                    } catch(e) { break; }
                    depth++;
                }
            }
            if (!styleName) {
                var attr = item.textRange.characterAttributes;
                var fontName = "Font"; try { fontName = attr.textFont.name; } catch (e) { }
                var size = Math.round((attr.size || 12) * 10) / 10;
                var colorStr = "";
                // Because Pass 3 is already complete, attr.fillColor IS the swatched SpotColor now!
                try { if (attr.fillColor && !isMulti) { var cid = getColorIdentifier(attr.fillColor); if (cid) colorStr = " " + cid; } } catch(e) {}
                styleName = fontName + " " + size + "pt" + colorStr;
            }
            
            // If it's a MULTICOLOR frame, applying a CharacterStyle will instantly overwrite 
            // all local character colors with the style's homogenization filler!
            // We only apply paragraph alignment for these frames. 
            if (!isMulti) {
                var charStyle = getOrCreateCharacterStyle(doc, styleName, item);
                if (charStyle) charStyle.applyTo(item.textRange);
            }
            
            var align = getAlignFromName(itemName);
            if (align) applyParagraphJustification(item, align);
        } catch(e) {}
    }
}

function collectAllItems(container, result) {
    if (container.typename === "Document") {
        for(var l=0; l < container.layers.length; l++) {
            collectAllItems(container.layers[l], result);
        }
        return;
    }
    for (var i = 0; i < container.pageItems.length; i++) {
        var item = container.pageItems[i];
        result.push(item);
        if (item.typename === "GroupItem") collectAllItems(item, result);
    }
}

function cloneProperColor(color) {
    if (color.typename === "RGBColor") {
        var r = new RGBColor(); r.red = Math.round(color.red); r.green = Math.round(color.green); r.blue = Math.round(color.blue); return r;
    } else if (color.typename === "CMYKColor") {
        var c = new CMYKColor(); c.cyan = Math.round(color.cyan); c.magenta = Math.round(color.magenta); c.yellow = Math.round(color.yellow); c.black = Math.round(color.black); return c;
    }
    return color;
}

function rgbToHex(rgbColor) {
    function toHex(n) { var h = Math.round(n).toString(16); return h.length === 1 ? "0" + h : h; }
    return "Hex " + (toHex(rgbColor.red) + toHex(rgbColor.green) + toHex(rgbColor.blue)).toUpperCase();
}

function cmykToString(cmykColor) {
    return "C" + Math.round(cmykColor.cyan) + " M" + Math.round(cmykColor.magenta) + " Y" + Math.round(cmykColor.yellow) + " K" + Math.round(cmykColor.black);
}

function rgbToCmykColor(rgb) {
    try {
        // Attempt native high-fidelity ICC color profile conversion
        var rgbArray = [rgb.red, rgb.green, rgb.blue];
        var cmykArray = app.convertSampleColor(ImageColorSpace.RGB, rgbArray, ImageColorSpace.CMYK, ColorConvertPurpose.defaultpurpose);
        var c = new CMYKColor();
        c.cyan = Math.round(cmykArray[0]);
        c.magenta = Math.round(cmykArray[1]);
        c.yellow = Math.round(cmykArray[2]);
        c.black = Math.round(cmykArray[3]);
        return c;
    } catch(e) {
        // Fallback backward-compatible linear math if native API isn't supported
        var r = rgb.red / 255, g = rgb.green / 255, b = rgb.blue / 255;
        var k = 1 - Math.max(r, g, b);
        var c = new CMYKColor();
        if (k >= 1) { c.cyan = 0; c.magenta = 0; c.yellow = 0; c.black = 100; return c; }
        c.cyan    = Math.round(((1 - r - k) / (1 - k)) * 100);
        c.magenta = Math.round(((1 - g - k) / (1 - k)) * 100);
        c.yellow  = Math.round(((1 - b - k) / (1 - k)) * 100);
        c.black   = Math.round(k * 100);
        return c;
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

function outlineAllStrokes(doc) {
    // Illustrator's Object > Expand converts stroke attributes to filled path shapes.
    // svgSimplifyStroke:false only affects complex strokes in Figma; simple strokes
    // must be expanded inside Illustrator itself.
    try {
        app.selection = null;
        var allItems = [];
        collectAllItems(doc, allItems);
        for (var i = 0; i < allItems.length; i++) {
            var item = allItems[i];
            if (!isValid(item)) continue;
            try {
                if (item.stroked && item.strokeColor && item.strokeWeight > 0) {
                    item.selected = true;
                }
            } catch(e) {}
        }
        var sel = null; try { sel = app.activeDocument.selection; } catch(e) {}
        if (sel && sel.length > 0) {
            app.executeMenuCommand('expand'); // Object > Expand — strokes become filled paths
        }
        app.selection = null;
    } catch(e) {}
}

function getOrCreateCharacterStyle(doc, name, sampleFrame) {
    try { return doc.characterStyles.getByName(name); } catch (e) { }
    var newStyle = null;
    try { newStyle = doc.characterStyles.add(name); } catch (e) { return null; }
    if (!newStyle) return null;
    // Copy attrs in independent try blocks so any one failure doesn't void the style
    try {
        var attr = newStyle.characterAttributes;
        var sampleAttr = sampleFrame.textRange.characterAttributes;
        try { attr.size = sampleAttr.size; } catch(e) {}
        try { attr.textFont = sampleAttr.textFont; } catch (e) { }
        try { attr.fillColor = sampleAttr.fillColor; } catch (e) { }
    } catch(e) {}
    return newStyle;
}

main();
