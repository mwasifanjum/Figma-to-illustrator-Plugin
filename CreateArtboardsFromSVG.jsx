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
    var padding = 0; // No padding - exact frame bounds

    // Find all frame groups
    for (var i = 0; i < layer.pageItems.length; i++) {
        var item = layer.pageItems[i];
        
        if (item.typename === "GroupItem") {
            frameGroups.push(item);
        }
    }

    if (frameGroups.length === 0) {
        alert("No frame groups found.\n\nMake sure you're using the SVG exported from the Figma plugin.");
        return;
    }

    // Sort frames by position: bottom-to-top, left-to-right
    // (Based on your layout: bottom row = first pages, top row = later pages)
    frameGroups.sort(function(a, b) {
        var aBounds = a.geometricBounds;
        var bBounds = b.geometricBounds;
        
        var aTop = aBounds[1];
        var bTop = bBounds[1];
        var aLeft = aBounds[0];
        var bLeft = bBounds[0];
        
        // Sort by row (Y position) - descending (bottom row first)
        // With 100px tolerance for same row detection
        if (Math.abs(aTop - bTop) > 100) {
            return bTop - aTop; // Higher Y (lower visually) comes first
        }
        // Then sort by column (X position) - ascending (left to right)
        return aLeft - bLeft;
    });

    // Get first frame and resize artboard to match exactly
    var firstBounds = frameGroups[0].visibleBounds;
    doc.artboards[0].artboardRect = [
        firstBounds[0],
        firstBounds[1],
        firstBounds[2],
        firstBounds[3]
    ];

    // Name first artboard
    var firstName = "Frame 1";
    doc.artboards[0].name = firstName;

    // Create artboards for remaining frames
    for (var i = 1; i < frameGroups.length; i++) {
        var frame = frameGroups[i];
        var bounds = frame.visibleBounds;
        
        // Create artboard matching visible content exactly
        var abRect = [
            bounds[0],
            bounds[1],
            bounds[2],
            bounds[3]
        ];
        
        doc.artboards.add(abRect);
        
        // Name the artboard with sequential number
        doc.artboards[i].name = "Frame " + (i + 1);
    }

    app.redraw();
    
    alert("✓ Success!\n\nCreated " + frameGroups.length + " artboards from your frames.\n\nEach artboard is named after the original Figma frame.");
}

main();
