const svg = `<svg>
<text id="TID_12_34__base">
  <tspan x="0" y="20">Radical Integrity</tspan>
  <tspan x="0" y="60">We choose truth</tspan>
  <tspan x="50" y="60"> over convenience</tspan>
</text>
</svg>`;

function preserveSvgNewlines(svgString) {
    return svgString.replace(/<text\b[^>]*>([\s\S]*?)<\/text>/gi, function(textMatch, textContent) {
        var lastY = null;
        var newContent = textContent.replace(/<tspan\b([^>]*)>([\s\S]*?)<\/tspan>/gi, function(tspanMatch, tspanAttrs, tspanText) {
            var yMatch = tspanAttrs.match(/y="([^"]+)"/);
            var y = yMatch ? parseFloat(yMatch[1]) : null;
            
            var tMatch = tspanMatch;
            if (lastY !== null && y !== null && Math.abs(y - lastY) > 2) {
                // Calculate how many newlines to inject
                // If it's a huge gap, it might be double enter
                // But honestly, Illustrator's SVG importer doesn't care about HOW MANY &#13; we inject for line heights. 
                // Illustrator natively collapses leading if we don't have enough lines, but wait...
                tMatch = tspanMatch.replace(/>/, '>&#13;');
            }
            if (y !== null) lastY = y;
            
            return tMatch;
        });
        return textMatch.replace(textContent, newContent);
    });
}

console.log(preserveSvgNewlines(svg));
