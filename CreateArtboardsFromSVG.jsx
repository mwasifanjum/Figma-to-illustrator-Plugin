// CreateArtboardsFromSVG.jsx
// Run this in Illustrator AFTER opening the exported SVG
// Automatically creates separate artboards for each Figma frame

#target illustrator

function main() {
    if (app.documents.length === 0) {
        alert("Please open the exported SVG file first.");
        return;
    }

    var doc = app.activeDocument;
    var layer = doc.layers[0];
    var frameGroups = [];
    var padding = 20; // Extra space around each artboard

    // Find all frame groups (they start with "f" followed by number and underscore)
    for (var i = 0; i < layer.pageItems.length; i++) {
        var item = layer.pageItems[i];
        
        if (item.typename === "GroupItem") {
            var itemName = item.name;
            // Match pattern: f0_FrameName, f1_AnotherFrame, etc.
            if (itemName && itemName.match(/^f\d+_/)) {
                frameGroups.push(item);
            }
        }
    }

    if (frameGroups.length === 0) {
        alert("No frame groups found.\n\nMake sure you're using the SVG exported from the Figma plugin.");
        return;
    }

    // Sort frames by position (top to bottom, left to right)
    frameGroups.sort(function(a, b) {
        var aBounds = a.geometricBounds;
        var bBounds = b.geometricBounds;
        
        var aTop = aBounds[1];
        var bTop = bBounds[1];
        var aLeft = aBounds[0];
        var bLeft = bBounds[0];
        
        // Sort by row (Y position) first, with 100px tolerance
        if (Math.abs(aTop - bTop) > 100) {
            return aTop - bTop;
        }
        // Then sort by column (X position)
        return aLeft - bLeft;
    });

    // Get current artboard and resize it for first frame
    var firstBounds = frameGroups[0].geometricBounds;
    doc.artboards[0].artboardRect = [
        firstBounds[0] - padding,
        firstBounds[1] + padding,
        firstBounds[2] + padding,
        firstBounds[3] - padding
    ];

    // Name first artboard
    var firstName = frameGroups[0].name.replace(/^f\d+_/, "").replace(/_/g, " ");
    doc.artboards[0].name = firstName;

    // Create artboards for remaining frames
    for (var i = 1; i < frameGroups.length; i++) {
        var frame = frameGroups[i];
        var bounds = frame.geometricBounds;
        
        // Create artboard matching frame bounds + padding
        var abRect = [
            bounds[0] - padding,
            bounds[1] + padding,
            bounds[2] + padding,
            bounds[3] - padding
        ];
        
        doc.artboards.add(abRect);
        
        // Name the artboard
        var frameName = frame.name.replace(/^f\d+_/, "").replace(/_/g, " ");
        doc.artboards[i].name = frameName;
    }

    app.redraw();
    
    alert("✓ Success!\n\nCreated " + frameGroups.length + " artboards from your frames.\n\nEach artboard is named after the original Figma frame.");
}

main();
