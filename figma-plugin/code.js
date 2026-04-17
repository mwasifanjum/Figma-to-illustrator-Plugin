figma.showUI(__html__, { width: 320, height: 580, title: "Export to Illustrator" });

var CHUNK = 8192;

function bytesToString(bytes) {
  try { return new TextDecoder('utf-8').decode(bytes); } catch(e) {}
  var str = "";
  for (var i = 0; i < bytes.length; i += CHUNK)
    str += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  return str;
}

function toBase64(bytes) {
  var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var result = "", len = bytes.length;
  for (var i = 0; i < len; i += 3) {
    var b0=bytes[i], b1=i+1<len?bytes[i+1]:0, b2=i+2<len?bytes[i+2]:0;
    result += chars[b0>>2] + chars[((b0&3)<<4)|(b1>>4)];
    result += i+1<len ? chars[((b1&15)<<2)|(b2>>6)] : "=";
    result += i+2<len ? chars[b2&63] : "=";
  }
  return result;
}

function hasImageFill(node) {
  return "fills" in node && Array.isArray(node.fills) &&
    node.fills.some(function(f) { return f.type === "IMAGE"; });
}
function hasComplexEffect(node) {
  if (!("effects" in node) || !Array.isArray(node.effects)) return false;
  return node.effects.some(function(e) {
    return e.visible !== false && (e.type === "LAYER_BLUR" || e.type === "BACKGROUND_BLUR");
  });
}
function hasBlendMode(node) {
  if (!("blendMode" in node)) return false;
  return ["NORMAL","PASS_THROUGH"].indexOf(node.blendMode) === -1;
}
function shouldRasterize(node) {
  return hasImageFill(node) || hasComplexEffect(node) || hasBlendMode(node);
}

// Original collectRasterNodes
function collectRasterNodes(node, config) {
  var results = [];
  if (config && config.stripHidden && node.visible === false) return results;
  if (node.type === "TEXT") return results;
  if (shouldRasterize(node)) { results.push(node); return results; }
  if ("children" in node) {
    for (var i = 0; i < node.children.length; i++) {
      var sub = collectRasterNodes(node.children[i], config);
      for (var j = 0; j < sub.length; j++) results.push(sub[j]);
    }
  }
  return results;
}

function collectTextNodes(node, results, config) {
  if (!results) results = [];
  if (config && config.stripHidden && node.visible === false) return results;
  if (node.type === "TEXT") { results.push(node); return results; }
  if ("children" in node)
    for (var i = 0; i < node.children.length; i++) collectTextNodes(node.children[i], results, config);
  return results;
}

function getStyleName(id) {
  if (!id) return "";
  try {
    var s = figma.getStyleById(id);
    return s ? s.name.replace(/[^a-zA-Z0-9_\-]/g,"_") : "";
  } catch(e) { return ""; }
}

function escapeRegex(s) { return s.replace(/[-\[\]{}()*+?.,\^$|#]/g, "\$&"); }

function findClosingG(str, startIdx) {
  var depth = 0, i = startIdx;
  while (i < str.length) {
    if (str[i] === "<") {
      if (str[i+1]==="g" && (str[i+2]===" "||str[i+2]==="\n"||str[i+2]===">")) { depth++; i+=2; }
      else if (str[i+1]==="/"&&str[i+2]==="g"&&str[i+3]===">") {
        depth--; if (depth===0) return i+4; i+=4;
      } else i++;
    } else i++;
  }
  return -1;
}

function applyAllTags(svgString, frameNode) {
  var tagMap = {};

  function addTag(nodeName, tagStr) {
    if (!tagMap[nodeName]) tagMap[nodeName] = "";
    if (tagMap[nodeName].indexOf(tagStr) === -1) tagMap[nodeName] += tagStr;
  }

  // 1. Text Alignment
  var textNodes = frameNode.findAll ? frameNode.findAll(function(n){return n.type==="TEXT";}) : [];
  for (var i = 0; i < textNodes.length; i++) {
    var tn = textNodes[i], align = "LEFT";
    try { if (tn.textAlignHorizontal) align = tn.textAlignHorizontal; } catch(e) {}
    if (align !== "LEFT") {
      var namesToTry = [tn.name], p = tn.parent, d = 0;
      while (p && d < 5) {
        if (p.type==="FRAME"||p.type==="PAGE"||p.type==="DOCUMENT") break;
        namesToTry.push(p.name); p = p.parent; d++;
      }
      for (var j = 0; j < namesToTry.length; j++) addTag(namesToTry[j], "__ALIGN_" + align);
    }
  }

  // 2. Style Metadata
  var styledNodes = frameNode.findAll ? frameNode.findAll(function(n) {
    return !!(n.fillStyleId || n.strokeStyleId || (n.type === "TEXT" && n.textStyleId));
  }) : [];
  for (var k = 0; k < styledNodes.length; k++) {
    var sn = styledNodes[k];
    var fillName = getStyleName(sn.fillStyleId);
    if (fillName) addTag(sn.name, "__SWATCH_" + fillName);
    var strokeName = getStyleName(sn.strokeStyleId);
    if (strokeName) addTag(sn.name, "__STROKE_" + strokeName);
    if (sn.type === "TEXT") {
      var styleName = getStyleName(sn.textStyleId);
      if (styleName) addTag(sn.name, "__STYLE_" + styleName);
    }
  }

  // 3. Apply Tags to SVG
  for (var svgId in tagMap) {
    var tag = tagMap[svgId];
    var needle = 'id="' + svgId + '"', rep = 'id="' + svgId + tag + '"';
    while (svgString.indexOf(needle) !== -1) svgString = svgString.replace(needle, rep);
    
    // Catch Figma's automatic increments like "LayerName_2"
    for (var s = 2; s <= 10; s++) {
      var n2 = 'id="' + svgId + '_' + s + '"', r2 = 'id="' + svgId + '_' + s + tag + '"';
      while (svgString.indexOf(n2) !== -1) svgString = svgString.replace(n2, r2);
    }
  }

  // 4. Symbols logic
  var symbolNodes = frameNode.findAll ? frameNode.findAll(function(n) {
    return n.type === "COMPONENT" || n.type === "INSTANCE";
  }) : [];
  if (frameNode.type === "COMPONENT" || frameNode.type === "INSTANCE") symbolNodes.push(frameNode);
  for (var s = 0; s < symbolNodes.length; s++) {
    var sname = symbolNodes[s].name.replace(/[^a-zA-Z0-9_\-]/g,"_");
    svgString = svgString.replace(new RegExp('id="(' + escapeRegex(sname) + '(?:__[A-Za-z0-9_]+)?)"'), 'id="$1__SYMBOL__"');
  }

  return svgString;
}

function fixTextBoxes(svgString, frameNode, frameAbs) {
  var textNodes = collectTextNodes(frameNode);
  for (var i = 0; i < textNodes.length; i++) {
    var tn = textNodes[i], abs = tn.absoluteBoundingBox;
    if (!abs || !frameAbs) continue;
    var x = Math.round(abs.x - frameAbs.x), y = Math.round(abs.y - frameAbs.y);
    var svgId = tn.name, eid = escapeRegex(svgId);
    var gOpenRe = new RegExp('<g\\b[^>]*\\bid="'+eid+'"[^>]*>');
    var gMatch = svgString.match(gOpenRe);
    if (!gMatch) continue;
    var gStart = svgString.indexOf(gMatch[0]), gEnd = findClosingG(svgString, gStart);
    if (gEnd <= gStart) continue;
    var gc = svgString.slice(gStart, gEnd);
    var allTspans = [], origTextAttrs = '', yFromFirst = y, sp = 0;
    var fti = gc.indexOf('<text');
    if (fti !== -1) {
      var fte = gc.indexOf('>', fti), ftTag = gc.slice(fti, fte+1);
      // Preserve ALL original <text> attributes (font-family, font-weight, font-size, fill, etc.)
      // Only strip the ones we'll re-supply ourselves to avoid duplicates
      origTextAttrs = ftTag
        .replace(/^<text\s*/, '')          // remove "<text "
        .replace(/\/?>$/, '')              // remove trailing > or />
        .replace(/\s*\bid="[^"]*"/, '')    // remove id (we set ours)
        .replace(/\s*\bx="[^"]*"/, '')     // remove x (we set ours)
        .replace(/\s*\by="[^"]*"/, '')     // remove y (we set ours)
        .replace(/\s*\btext-anchor="[^"]*"/, '') // remove text-anchor (we set ours)
        .trim();
      var ym = ftTag.match(/\by="([^"]*)"/); if (ym) yFromFirst = ym[1];
    }
    while (true) {
      var ts = gc.indexOf('<tspan', sp); if (ts===-1) break;
      var te = gc.indexOf('</tspan>', ts); if (te===-1) break;
      te += 8; allTspans.push(gc.slice(ts, te)); sp = te;
    }
    if (allTspans.length === 0) continue;
    var nodeAlign = "LEFT";
    try { if (tn.textAlignHorizontal) nodeAlign = tn.textAlignHorizontal; } catch(e) {}
    var textX = x, textAnchor = "", nodeW = Math.round(abs.width);
    if (nodeAlign === "CENTER") {
      textAnchor = "middle"; textX = Math.round(x + nodeW/2);
      allTspans = allTspans.map(function(ts){return ts.replace(/\bx="[^"]*"/g,'x="'+textX+'"');});
    } else if (nodeAlign === "RIGHT") {
      textAnchor = "end"; textX = Math.round(x + nodeW);
      allTspans = allTspans.map(function(ts){return ts.replace(/\bx="[^"]*"/g,'x="'+textX+'"');});
    }
    // Build attrs: our positional/id attrs first, then all preserved original attrs
    var attrs = 'id="'+svgId+'" x="'+textX+'" y="'+yFromFirst+'"';
    if (textAnchor) attrs += ' text-anchor="'+textAnchor+'"';
    if (origTextAttrs) attrs += ' ' + origTextAttrs;
    svgString = svgString.slice(0,gStart)+'<text '+attrs+'>'+allTspans.join('')+'</text>'+svgString.slice(gEnd);
  }
  return svgString;
}

function spliceLinkedImage(svgString, svgId, x, y, w, h, imgPath) {
  // Illustrator mispositions <image x/y> when sibling of clip-path groups.
  // Fix: use <g transform="translate(x,y)"> with <image x="0" y="0">.
  var imgTag = '<g id="'+svgId+'" transform="translate('+x+','+y+')">' +
    '<image x="0" y="0" width="'+w+'" height="'+h+
    '" preserveAspectRatio="xMidYMid slice" xlink:href="'+imgPath+'"/></g>';
  var eid = escapeRegex(svgId);
  var gOpenRe = new RegExp('<g\\b[^>]*\\bid="'+eid+'"[^>]*>');
  var gMatch = svgString.match(gOpenRe);
  if (gMatch) {
    var gStart = svgString.indexOf(gMatch[0]), gEnd = findClosingG(svgString, gStart);
    if (gEnd > gStart) return svgString.slice(0,gStart)+imgTag+svgString.slice(gEnd);
  }
  var result = svgString.replace(new RegExp('<image\\b[^>]*\\bid="'+eid+'"[^>]*?(?:\\/>|>[\\s\\S]*?<\\/image>)'), imgTag);
  if (result !== svgString) return result;
  result = svgString.replace(new RegExp('<(?:rect|path|circle|ellipse|use)\\b[^>]*\\bid="'+eid+'"[^>]*?\\/>'), imgTag);
  if (result !== svgString) return result;
  return null;
}

function extractSvgParts(svgString) {
  // Collect inner content of ALL <defs> blocks — Figma SVGs often have multiple
  var allDefsContent = [], dm, defsRe = /<defs[^>]*>([\s\S]*?)<\/defs>/g;
  while ((dm = defsRe.exec(svgString)) !== null) allDefsContent.push(dm[1]);
  var svgOpenEnd = svgString.indexOf('>');
  var svgCloseStart = svgString.lastIndexOf('</svg>');
  if (svgOpenEnd === -1 || svgCloseStart === -1) {
    var rawFallback = allDefsContent.join('\n').replace(/<image\b[^>]*xlink:href="data:image[^"]*"[^>]*\/>/g, '');
    return { defs: rawFallback ? '<defs>\n' + rawFallback + '\n</defs>' : '', content: svgString };
  }
  // Strip defs from content to avoid duplication
  var content = svgString.slice(svgOpenEnd+1, svgCloseStart).trim();
  content = content.replace(/<defs[^>]*>[\s\S]*?<\/defs>/g, '').trim();

  // Remove <use> tags that reference base64 images in defs
  // These are orphaned after our splice replaces the <g> group
  content = content.replace(/<use\b[^>]*xlink:href="#image[^"]*"[^>]*\/>/g, '');

  // Merge all defs content into ONE <defs> block to prevent broken XML when stripping wrappers later
  var rawDefsContent = allDefsContent.join('\n');
  rawDefsContent = rawDefsContent.replace(/<image\b[^>]*xlink:href="data:image[^"]*"[^>]*\/>/g, '');
  var cleanDefs = rawDefsContent.trim() ? '<defs>\n' + rawDefsContent + '\n</defs>' : '';

  return { defs: cleanDefs, content: content };
}

function safeFileName(name, index) {
  return "img_"+index+"_"+name.replace(/[^a-zA-Z0-9_\-]/g,"_").slice(0,40)+".png";
}

function fixMissingFillNone(svgStr) {
  // SVG spec: default fill is black. Figma sometimes omits fill="none" on stroke-only
  // shapes. Illustrator applies the black default literally, creating unwanted fills.
  // Fix: add fill="none" to any shape element that has a stroke but no fill attribute.
  var shapeRe = /(<(?:path|rect|circle|ellipse|polygon|polyline|line)\b)((?:[^>'"]*|'[^']*'|"[^"]*")*>)/g;
  return svgStr.replace(shapeRe, function(match, tag, rest) {
    if (rest.indexOf('fill=') !== -1) return match;
    if (rest.indexOf('stroke=') === -1) return match;
    if (rest.indexOf('stroke="none"') !== -1) return match;
    return tag + ' fill="none"' + rest;
  });
}

async function processNode(node, frameIndex, config) {
  var frameAbs = node.absoluteBoundingBox;
  var maskClipIdx = 0;

  var exportNode = node;
  var isCloned = false;

  if (config.outlineStrokes) {
    exportNode = node.clone();
    isCloned = true;

    function detachAndOutline(n) {
      if (n.type === "INSTANCE") {
        try { n = n.detachInstance(); } catch(e) {}
      }
      
      if ("children" in n) {
        var children = n.children.slice();
        for (var i = 0; i < children.length; i++) {
          detachAndOutline(children[i]);
        }
      }

      var outlineableTypes = ["RECTANGLE", "ELLIPSE", "POLYGON", "STAR", "VECTOR", "LINE", "BOOLEAN_OPERATION"];
      if (outlineableTypes.indexOf(n.type) !== -1) {
        if ("strokes" in n && n.strokes && n.strokes.length > 0) {
          try {
            if (typeof n.outlineStroke === "function") {
              var oldX = n.x;
              var oldY = n.y;
              var outlined = n.outlineStroke();
              
              if (outlined) {
                // Ensure it gets reparented if Figma orphaned it or placed it on currentPage
                if (n.parent && outlined.parent !== n.parent) {
                  n.parent.appendChild(outlined);
                  // Restore identical layout constraints for visual alignment
                  outlined.x = oldX;
                  outlined.y = oldY;
                }
                
                // Inherit name for SVG parsing algorithms
                outlined.name = n.name + "_stroke";

                // Neutralize the original stroke so it doesn't double-layer
                n.strokes = [];
                if (!n.fills || n.fills.length === 0) {
                  n.visible = false;
                }
              }
            }
          } catch(e) {}
        }
      }
      return n;
    }
    
    exportNode = detachAndOutline(exportNode);
  }

  var svgBytes = await exportNode.exportAsync({
    format: "SVG", 
    svgOutlineText: !!config.outlineText, 
    svgIdAttribute: true, 
    svgSimplifyStroke: false, 
  });
  
  var svgString = bytesToString(svgBytes);
  
  if (isCloned) {
    exportNode.remove();
  }

  svgString = fixTextBoxes(svgString, node, frameAbs);
  svgString = applyAllTags(svgString, node);
  svgString = fixMissingFillNone(svgString);

  var rasterNodes = collectRasterNodes(node, config);
  var imageFiles = [], rasterCount = 0;

  var maskNodes = []; // track {x,y,w,h,href} for mask conversion

  for (var ri = 0; ri < rasterNodes.length; ri++) {
    var rNode = rasterNodes[ri];
    var abs = rNode.absoluteBoundingBox;
    if (!abs || !frameAbs) continue;
    var x = Math.round(abs.x - frameAbs.x);
    var y = Math.round(abs.y - frameAbs.y);
    var w = Math.round(abs.width);
    var h = Math.round(abs.height);

    try {
      // Intelligent DPI Scaling based on requested output resolution
      var baseScale = (config.imageDpi || 300) / 72;
      var targetScale = baseScale * (config.frameScaleFactor || 1);
      
      var pngBytes = await rNode.exportAsync({format:"PNG",constraint:{type:"SCALE",value:targetScale}});
      var pngBase64 = toBase64(pngBytes);
      var fileName = safeFileName(rNode.name, frameIndex*100+ri);
      var imgPath = "images/"+fileName;

      var before = svgString;
      var result = spliceLinkedImage(svgString, rNode.name, x, y, w, h, imgPath);
      if (result !== null) {
        svgString = result;
        if (svgString !== before) {
          imageFiles.push({fileName:fileName,pngBase64:pngBase64});
          rasterCount++;
          // Record original coords for mask conversion
          maskNodes.push({x:x, y:y, w:w, h:h, href:imgPath});
        }
      } else if (rNode.parent && rNode.parent.name) {
        var imgTag = '<g id="'+rNode.name+'" transform="translate('+x+','+y+')">' +
          '<image x="0" y="0" width="'+w+'" height="'+h+
          '" preserveAspectRatio="xMidYMid slice" xlink:href="'+imgPath+'"/></g>';
        var epid = escapeRegex(rNode.parent.name);
        var pgRe = new RegExp('<g\\b[^>]*\\bid="'+epid+'"[^>]*>');
        var pgMatch = svgString.match(pgRe);
        if (pgMatch) {
          svgString = svgString.replace(pgRe, pgMatch[0]+"\n"+imgTag);
          imageFiles.push({fileName:fileName,pngBase64:pngBase64}); rasterCount++;
        }
      }
    } catch(e) {}

    await new Promise(function(r){setTimeout(r,50);});
  }

  // Fix: Illustrator ignores SVG <mask> — replace <g mask="..."> wrapping a linked
  // image with a clipPath + translate structure that Illustrator handles correctly.
  var searchFrom = 0;
  while (true) {
    var mIdx = svgString.indexOf('<g mask="url(#', searchFrom);
    if (mIdx === -1) break;
    var mEnd = findClosingG(svgString, mIdx);
    if (mEnd <= mIdx) { searchFrom = mIdx + 1; continue; }
    var maskContent = svgString.slice(mIdx, mEnd);

    // Must contain a linked image
    var imgHrefMatch = maskContent.match(/xlink:href="(images\/[^"]+)"/);
    if (!imgHrefMatch) { searchFrom = mEnd; continue; }
    var href = imgHrefMatch[1];

    // Get image dimensions
    var imgTagMatch = maskContent.match(/<image\b[^>]*\/>/);
    if (!imgTagMatch) { searchFrom = mEnd; continue; }
    var iw = parseFloat((imgTagMatch[0].match(/width="([^"]+)"/) || [0,0])[1]);
    var ih = parseFloat((imgTagMatch[0].match(/height="([^"]+)"/) || [0,0])[1]);

    // True node position from filter definition (filter x/y = node's position in frame)
    var beforeMask = svgString.slice(Math.max(0, mIdx - 4000), mIdx);
    var filterMatch = beforeMask.match(/<filter\b[^>]*\bx="([^"]+)"[^>]*\by="([^"]+)"/);
    // Also try from maskNodes lookup
    var ix = 0, iy = 0;
    for (var ni = 0; ni < maskNodes.length; ni++) {
      if (maskNodes[ni].href === href) { ix = maskNodes[ni].x; iy = maskNodes[ni].y; break; }
    }
    // Filter is more reliable — always prefer it
    if (filterMatch) { ix = parseFloat(filterMatch[1]); iy = parseFloat(filterMatch[2]); }
    if (ix === 0 && iy === 0) { searchFrom = mEnd; continue; } // no useful position found

    // Visible clip bounds: use the parent clip-path rect if available, else frame size
    var visX = Math.max(ix, 0), visY = Math.max(iy, 0);
    var fW = Math.round(node.width), fH = Math.round(node.height);
    // Find the parent clip-path applied to the group wrapping this mask
    var parentClipIdMatch = beforeMask.match(/clip-path="url\(#([^)]+)\)"\s*>[\s\S]{0,200}$/);
    var visW = fW, visH = fH;
    if (parentClipIdMatch) {
      var escapedId = parentClipIdMatch[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var clipRectMatch = svgString.match(
        new RegExp('<clipPath[^>]*id="' + escapedId + '"[^>]*>\\s*<rect[^>]*width="([^"]+)"[^>]*height="([^"]+)"')
      );
      if (clipRectMatch) { visW = parseFloat(clipRectMatch[1]); visH = parseFloat(clipRectMatch[2]); }
    }
    visW = Math.min(visW, fW - visX);
    visH = Math.min(visH, fH - visY);
    if (visW <= 0 || visH <= 0) { searchFrom = mEnd; continue; }

    var clipId = 'maskclip_' + maskClipIdx++;
    var replacement =
      '<defs><clipPath id="' + clipId + '"><rect x="' + visX + '" y="' + visY +
      '" width="' + visW + '" height="' + visH + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + clipId + ')" transform="translate(' + ix + ',' + iy + ')">' +
      '<image x="0" y="0" width="' + iw + '" height="' + ih +
      '" preserveAspectRatio="xMidYMid slice" xlink:href="' + href + '"/></g>';
    svgString = svgString.slice(0, mIdx) + replacement + svgString.slice(mEnd);
    searchFrom = mIdx + replacement.length;
  }

  return { svgString: svgString, imageFiles: imageFiles, rasterCount: rasterCount };
}

figma.ui.onmessage = async function(msg) {
  if (msg.type === "resize") {
    figma.ui.resize(msg.width, msg.height);
    return;
  }
  if (msg.type === "export-selected") {
    var nodes = figma.currentPage.selection.filter(function(n) {
      return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1;
    });
    if (nodes.length === 0) {
      figma.ui.postMessage({type:"error",message:"Select at least one Frame, Group, Component, or Instance."});
      return;
    }
    try {
      var validNodes = [];
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].absoluteBoundingBox) validNodes.push(nodes[i]);
      }
      nodes = validNodes;

      // Sort nodes top-down, left-to-right
      nodes.sort(function(a, b) {
        var aBox = a.absoluteBoundingBox, bBox = b.absoluteBoundingBox;
        if (Math.abs(aBox.y - bBox.y) < 10) return aBox.x - bBox.x;
        return aBox.y - bBox.y;
      });

      var targetWidthPoints = 11 * 72;
      if (msg.scaleMode === "fixed") {
          var widthVal = parseFloat(msg.widthVal) || 11;
          if (msg.widthUnit === "inch") targetWidthPoints = widthVal * 72;
          else if (msg.widthUnit === "cm") targetWidthPoints = widthVal * 28.34645;
          else if (msg.widthUnit === "mm") targetWidthPoints = widthVal * 2.83464;
      }
      var gap = parseFloat(msg.gapSpacing !== undefined ? msg.gapSpacing : 72); 
      var framesPerRow = parseInt(msg.framesPerRow) || 5;

      // Calculate grid coordinates for each node
      var gridCoords = [];
      var currentRowMaxH = 0;
      var currentY = 0;
      var currentX = 0;

      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        
        // Determination of scale factor
        var frameScaleFactor = (msg.scaleMode === "fixed") ? (targetWidthPoints / Math.round(node.width)) : 1.0;
        var scaledW = Math.round(node.width * frameScaleFactor);
        var scaledH = Math.round(node.height * frameScaleFactor);

        var col = i % framesPerRow;
        if (col === 0) {
          if (i > 0) currentY += currentRowMaxH + gap;
          currentX = 0;
          currentRowMaxH = 0;
        } else {
          currentX += Math.round(nodes[i-1].width * ((msg.scaleMode === "fixed") ? (targetWidthPoints / nodes[i-1].width) : 1.0)) + gap;
        }
        
        if (scaledH > currentRowMaxH) {
          currentRowMaxH = scaledH;
        }

        gridCoords.push({ x: currentX, y: currentY, scale: frameScaleFactor });
      }

      var totalW = 0; // Will be calculated dynamically based on row widths
      for (var k = 0; k < gridCoords.length; k++) {
        var rightEdge = gridCoords[k].x + (nodes[k].width * gridCoords[k].scale);
        if (rightEdge > totalW) totalW = rightEdge;
      }
      var totalH = currentY + currentRowMaxH;

      var pageName = figma.currentPage.name.replace(/[^a-zA-Z0-9_\-\s]/g,"").replace(/\s+/g,"_") || "export";
      // Encode color mode in filename — doc.name is readable from JSX, marker groups get stripped
      var modeSuffix = (msg.colorMode === "CMYK") ? "_CMYK" : "_RGB";
      pageName = pageName + modeSuffix;

      figma.ui.postMessage({
        type:"export-start", 
        total:nodes.length, 
        totalW:Math.round(totalW), 
        totalH:Math.round(totalH), 
        fileName:pageName+".svg", 
        targetWidthPoints:targetWidthPoints,
        colorMode: msg.colorMode
      });

      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i], ab = node.absoluteBoundingBox;
        figma.ui.postMessage({type:"status", message:(i+1)+"/"+nodes.length+" — "+node.name});
        
        var coords = gridCoords[i];
        var frameScaleFactor = coords.scale;

        var processed = await processNode(node, i, {
          outlineText: msg.outlineText,
          outlineStrokes: msg.outlineStrokes,
          stripHidden: msg.stripHidden,
          imageDpi: msg.imageDpi,
          frameScaleFactor: frameScaleFactor
        });
        var parts = extractSvgParts(processed.svgString);
        var safeId = "FRAME__" + node.name.replace(/[^a-zA-Z0-9_\-]/g,"_");

        figma.ui.postMessage({
          type:"frame-data", index:i,
          safeId:safeId,
          offsetX: Math.round(coords.x - totalW / 2),
          offsetY: Math.round(coords.y - totalH / 2),
          frameW:Math.round(node.width),
          frameH:Math.round(node.height),
          defs:parts.defs,
          content:parts.content,
          imageFiles:processed.imageFiles,
          scaleFactor:frameScaleFactor,
          frameWidth:Math.round(node.width),
          frameHeight:Math.round(node.height)
        });

        processed = null;
        await new Promise(function(r){setTimeout(r, 50);});
      }

      figma.ui.postMessage({type:"export-end", totalW:Math.round(totalW), totalH:Math.round(totalH), frameCount:nodes.length, fileName:pageName+".svg"});
    } catch(err) {
      figma.ui.postMessage({type:"error",message:"Export failed: "+err.message});
    }
  }
  if (msg.type==="close") figma.closePlugin();
};

function updateSelection() {
  var sel = figma.currentPage.selection;
  var validSel = sel.filter(function(n) {
    return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1;
  });
  figma.ui.postMessage({
    type: "selection",
    count: validSel.length,
    names: validSel.slice(0, 3).map(function(n) { return n.name; })
  });
}

// Listen for selection changes
figma.on("selectionchange", updateSelection);

// Initial call
updateSelection();

