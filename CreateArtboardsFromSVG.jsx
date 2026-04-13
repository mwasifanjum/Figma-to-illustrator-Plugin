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

    // Find all frame groups and extract their dimensions
    for (var i = 0; i < layer.pageItems.length; i++) {
        var item = layer.pageItems[i];
        
        if (item.typename === "GroupItem") {
            var frameData = {
                item: item,
                width: 0,
                height: 0,
                x: 0,
                y: 0
            };
            
            // Try to read dimensions from XML attributes (data-width, data-height)
            try {
                var xml = item.toXML();
                var widthMatch = xml.match(/data-width="(\d+)"/);
                var heightMatch = xml.match(/data-height="(\d+)"/);
                var transformMatch = xml.match(/transform="translate\(([^)]+)\)/);
                
                if (widthMatch && heightMatch) {
                    frameData.width = parseFloat(widthMatch[1]);
                    frameData.height = parseFloat(heightMatch[1]);
                }
                
                if (transformMatch) {
                    var coords = transformMatch[1].split(',');
                    frameData.x = parseFloat(coords[0]);
                    frameData.y = parseFloat(coords[1]);
                }
            } catch(e) {
                // Fallback to geometric bounds if XML parsing fails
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
