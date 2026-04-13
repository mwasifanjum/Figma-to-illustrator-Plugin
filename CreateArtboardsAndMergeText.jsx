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

    alert("Done!\n\nCreated " + artboardCount + " artboards and merged text frames.");
}

// ─── STEP 1: Create Artboards ────────────────────────────────────────────────

function createArtboards() {
    var doc = app.activeDocument;
    var layer = doc.layers[0];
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
    frameGroups.sort(function(a, b) {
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
        processGroup(allGroups[i]);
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

function processGroup(group) {
    if (!isValid(group)) return;

    var groupName = "";
    try { groupName = group.name || ""; } catch (e) {}
    var align = getAlignFromName(groupName);

    var groupCenterX = 0;
    try { groupCenterX = group.left + (group.width / 2); } catch (e) {}
    var groupRight = 0;
    try { groupRight = group.left + group.width; } catch (e) {}

    var groupBounds = { left: 0, top: 0, width: 0, height: 0 };
    try { groupBounds.left = group.left; } catch (e) {}
    try { groupBounds.top = group.top; } catch (e) {}
    try { groupBounds.width = group.width; } catch (e) {}
    try { groupBounds.height = group.height; } catch (e) {}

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
        items.sort(function(a, b) { return b.top - a.top; });
        var target = items[0];
        try { target.move(group, ElementPlacement.PLACEBEFORE); } catch (e) { return; }

        for (var k = 1; k < items.length; k++) {
            var src = items[k];
            if (!isValid(src)) continue;
            try {
                src.textRange.contents = "\r" + src.textRange.contents;
                src.textRange.move(target, ElementPlacement.PLACEATEND);
                src.remove();
            } catch (e) {}
        }

        if (align) {
            try {
                var contents = "";
                try { contents = target.textRange.contents; } catch (innerErr) {}
                var isMultiLine = contents.indexOf("\r") !== -1;

                if (isMultiLine) {
                    var areaFrame = rebuildAsAreaText(doc, group, target, groupBounds);
                    applyParagraphJustification(areaFrame, align);
                    fitAreaTextToAlignment(areaFrame, align, groupCenterX, groupRight);
                } else {
                    repositionPointText(target, align, groupCenterX, groupRight);
                }
            } catch (e) {}
        }

        if (isValid(group)) {
            try { group.remove(); } catch (e) {}
        }

    } else if (align) {
        var frames = [];
        collectTextFrames(group, frames);
        for (var fi = 0; fi < frames.length; fi++) {
            repositionPointText(frames[fi], align, groupCenterX, groupRight);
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
    } catch (e) {}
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
        try { areaFrame.move(group, ElementPlacement.PLACEBEFORE); } catch (moveErr) {}
        try { areaFrame.name = pointFrame.name; } catch (nameErr) {}
        try { areaFrame.note = pointFrame.note; } catch (noteErr) {}

        pointFrame.textRange.move(areaFrame, ElementPlacement.PLACEATEND);
        pointFrame.remove();
        return areaFrame;
    } catch (buildErr) {
        if (isValid(areaFrame)) {
            try { areaFrame.remove(); } catch (removeAreaErr) {}
        }
        if (isValid(textPath)) {
            try { textPath.remove(); } catch (removePathErr) {}
        }
    }

    areaFrame = pointFrame;
    try { areaFrame = pointFrame.convertPointObjectToAreaObject(); } catch (convertErr) {}
    try {
        areaFrame.left = boxLeft;
        areaFrame.top = boxTop;
    } catch (positionErr) {}
    return areaFrame;
}

function applyParagraphJustification(textFrame, align) {
    if (!isValid(textFrame)) return;

    var just = (align === "CENTER") ? Justification.CENTER : Justification.RIGHT;

    try {
        textFrame.textRange.paragraphAttributes.justification = just;
    } catch (rangeErr) {}

    try {
        for (var i = 0; i < textFrame.paragraphs.length; i++) {
            textFrame.paragraphs[i].paragraphAttributes.justification = just;
        }
    } catch (paragraphErr) {}

    try {
        for (var j = 0; j < textFrame.textRange.paragraphs.length; j++) {
            textFrame.textRange.paragraphs[j].paragraphAttributes.justification = just;
        }
    } catch (textRangeParagraphErr) {}
}

function fitAreaTextToAlignment(textFrame, align, groupCenterX, groupRight) {
    if (!isValid(textFrame)) return;

    try {
        if (align === "CENTER") textFrame.left = groupCenterX - (textFrame.width / 2);
        else if (align === "RIGHT") textFrame.left = groupRight - textFrame.width;
    } catch (e) {}
}

function safeNumber(value) {
    if (typeof value !== "number" || isNaN(value)) return 0;
    return value;
}

main();
