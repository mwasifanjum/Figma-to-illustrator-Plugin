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

    // Find all frame groups and their bounds rectangles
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
            
            // Look for the __frame_bounds__ rectangle inside this group
            for (var j = 0; j < item.pageItems.length; j++) {
                var child = item.pageItems[j];
                
                // Check if this is our bounds rectangle
                if (child.typename === "PathItem" && child.name.indexOf("__frame_bounds__") !== -1) {
                    var bounds = child.geometricBounds;
                    frameData.x = bounds[0];
                    frameData.y = bounds[3]; // Bottom edge (negative Y)
                    frameData.width = bounds[2] - bounds[0];
                    frameData.height = bounds[1] - bounds[3];
                    frameData.found = true;
                    
                    // Delete the bounds rectangle (it's just a marker)
                    child.remove();
                    break;
                }
            }
            
            // Fallback: if bounds rect not found, use geometric bounds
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
        return;
    }

    // Sort frames by position: bottom-to-top, left-to-right
    frameGroups.sort(function(a, b) {
        var yDiff = Math.abs(a.y - b.y);
        
        // Sort by row (Y position) - descending (bottom row first)
        if (yDiff > 100) {
            return b.y - a.y; // Higher Y (lower visually) comes first
        }
        // Then sort by column (X position) - ascending (left to right)
        return a.x - b.x;
    });

    // Get first frame and resize artboard to exact embedded dimensions
    var firstFrame = frameGroups[0];
    doc.artboards[0].artboardRect = [
        firstFrame.x,
        firstFrame.y + firstFrame.height,
        firstFrame.x + firstFrame.width,
        firstFrame.y
    ];

    // Name first artboard
    doc.artboards[0].name = "Frame 1";

    // Create artboards for remaining frames using embedded dimensions
    for (var i = 1; i < frameGroups.length; i++) {
        var frame = frameGroups[i];
        
        // Create artboard using exact embedded dimensions
        var abRect = [
            frame.x,
            frame.y + frame.height,
            frame.x + frame.width,
            frame.y
        ];
        
        doc.artboards.add(abRect);
        
        // Name the artboard with sequential number
        doc.artboards[i].name = "Frame " + (i + 1);
    }

    app.redraw();
    
    alert("✓ Success!\n\nCreated " + frameGroups.length + " artboards from your frames.\n\nEach artboard is named after the original Figma frame.");
}

main();
