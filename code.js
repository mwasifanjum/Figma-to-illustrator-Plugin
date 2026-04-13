figma.showUI(__html__, { width: 320, height: 260, title: "Export to Illustrator" });

var CHUNK = 8192;

function bytesToString(bytes) {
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

// Original collectRasterNodes — no modifications
function collectRasterNodes(node) {
  var results = [];
  if (node.type === "TEXT") return results;
  if (shouldRasterize(node)) { results.push(node); return results; }
  if ("children" in node) {
    for (var i = 0; i < node.children.length; i++) {
      var sub = collectRasterNodes(node.children[i]);
      for (var j = 0; j < sub.length; j++) results.push(sub[j]);
    }
  }
  return results;
}

function collectTextNodes(node, results) {
  if (!results) results = [];
  if (node.type === "TEXT") { results.push(node); return results; }
  if ("children" in node)
    for (var i = 0; i < node.children.length; i++) collectTextNodes(node.children[i], results);
  return results;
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

function fixTextAlignment(svgString, frameNode) {
  var textNodes = frameNode.findAll ? frameNode.findAll(function(n){return n.type==="TEXT";}) : [];
  var alignById = {};
  for (var i = 0; i < textNodes.length; i++) {
    var tn = textNodes[i], align = "LEFT";
    try { if (tn.textAlignHorizontal) align = tn.textAlignHorizontal; } catch(e) {}
    if (align === "LEFT") continue;
    var namesToTry = [tn.name], p = tn.parent, d = 0;
    while (p && d < 5) {
      if (p.type==="FRAME"||p.type==="PAGE"||p.type==="DOCUMENT") break;
      namesToTry.push(p.name); p = p.parent; d++;
    }
    for (var j = 0; j < namesToTry.length; j++) alignById[namesToTry[j]] = align;
  }
  for (var svgId in alignById) {
    var al = alignById[svgId];
    var needle = 'id="'+svgId+'"', rep = 'id="'+svgId+'__ALIGN_'+al+'"';
    while (svgString.indexOf(needle) !== -1) svgString = svgString.replace(needle, rep);
    for (var s = 2; s <= 10; s++) {
      var n2 = 'id="'+svgId+'_'+s+'"', r2 = 'id="'+svgId+'_'+s+'__ALIGN_'+al+'"';
      while (svgString.indexOf(n2) !== -1) svgString = svgString.replace(n2, r2);
    }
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
    var gOpenRe = new RegExp('<g\b[^>]*\bid="'+eid+'"[^>]*>');
    var gMatch = svgString.match(gOpenRe);
    if (!gMatch) continue;
    var gStart = svgString.indexOf(gMatch[0]), gEnd = findClosingG(svgString, gStart);
    if (gEnd <= gStart) continue;
    var gc = svgString.slice(gStart, gEnd);
    var allTspans = [], styleFromFirst = '', fillFromFirst = '', yFromFirst = y, sp = 0;
    var fti = gc.indexOf('<text');
    if (fti !== -1) {
      var fte = gc.indexOf('>', fti), ftTag = gc.slice(fti, fte+1);
      var sm = ftTag.match(/style="([^"]*)"/); if (sm) styleFromFirst = sm[1];
      var fm = ftTag.match(/\bfill="([^"]*)"/); if (fm) fillFromFirst = fm[1];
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
    var attrs = 'id="'+svgId+'" x="'+textX+'" y="'+yFromFirst+'"';
    if (textAnchor) attrs += ' text-anchor="'+textAnchor+'"';
    if (styleFromFirst) attrs += ' style="'+styleFromFirst+'"';
    else if (fillFromFirst) attrs += ' fill="'+fillFromFirst+'"';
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
  // Collect ALL <defs> blocks — Figma SVGs often have multiple
  var allDefs = [], dm, defsRe = /<defs[^>]*>[\s\S]*?<\/defs>/g;
  while ((dm = defsRe.exec(svgString)) !== null) allDefs.push(dm[0]);
  var svgOpenEnd = svgString.indexOf('>');
  var svgCloseStart = svgString.lastIndexOf('</svg>');
  if (svgOpenEnd === -1 || svgCloseStart === -1) return { defs: allDefs.join('\n'), content: svgString };
  // Strip defs from content to avoid duplication
  var content = svgString.slice(svgOpenEnd+1, svgCloseStart).trim();
  content = content.replace(/<defs[^>]*>[\s\S]*?<\/defs>/g, '').trim();

  // Remove <use> tags that reference base64 images in defs
  // These are orphaned after our splice replaces the <g> group
  content = content.replace(/<use\b[^>]*xlink:href="#image[^"]*"[^>]*\/>/g, '');

  // Remove base64 <image> definitions from defs (they've been replaced by linked files)
  var cleanDefs = allDefs.join('\n').replace(/<image\b[^>]*xlink:href="data:image[^"]*"[^>]*\/>/g, '');

  return { defs: cleanDefs, content: content };
}

function safeFileName(name, index) {
  return "img_"+index+"_"+name.replace(/[^a-zA-Z0-9_\-]/g,"_").slice(0,40)+".png";
}

async function processNode(node, frameIndex) {
  var frameAbs = node.absoluteBoundingBox;
  var maskClipIdx = 0;
  var svgBytes = await node.exportAsync({
    format: "SVG", svgOutlineText: false, svgIdAttribute: true, svgSimplifyStroke: true,
  });
  var svgString = bytesToString(svgBytes);
  svgString = fixTextBoxes(svgString, node, frameAbs);
  svgString = fixTextAlignment(svgString, node);

  var rasterNodes = collectRasterNodes(node);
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
      var pngBytes = await rNode.exportAsync({format:"PNG",constraint:{type:"SCALE",value:2}});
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
  if (msg.type === "export-selected") {
    var widthInches = msg.widthInches || 11; // Default: 11 inches (letter landscape)
    var nodes = figma.currentPage.selection.filter(function(n) {
      return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1;
    });
    if (nodes.length === 0) {
      figma.ui.postMessage({type:"error",message:"Select at least one Frame, Group, Component, or Instance."});
      return;
    }
    try {
      // Calculate total bounding box for layout only (not scaling)
      var minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
      for (var i=0;i<nodes.length;i++) {
        var ab=nodes[i].absoluteBoundingBox; if (!ab) continue;
        if(ab.x<minX)minX=ab.x; if(ab.y<minY)minY=ab.y;
        if(ab.x+ab.width>maxX)maxX=ab.x+ab.width;
        if(ab.y+ab.height>maxY)maxY=ab.y+ab.height;
      }
      var totalW=Math.round(maxX-minX), totalH=Math.round(maxY-minY);
      
      // 1 inch = 72 points (standard for Illustrator)
      var targetWidthPoints = widthInches * 72;
      
      var pageName=figma.currentPage.name.replace(/[^a-zA-Z0-9_\-\s]/g,"").replace(/\s+/g,"_")||"export";

      figma.ui.postMessage({type:"export-start",total:nodes.length,totalW:totalW,totalH:totalH,fileName:pageName+".svg",targetWidthPoints:targetWidthPoints});

      for (var i=0;i<nodes.length;i++) {
        var node=nodes[i], ab=node.absoluteBoundingBox; if (!ab) continue;
        figma.ui.postMessage({type:"status",message:(i+1)+"/"+nodes.length+" — "+node.name});

        var processed = await processNode(node, i);
        var parts = extractSvgParts(processed.svgString);
        var safeId = node.name.replace(/[^a-zA-Z0-9_\-]/g,"_");
        
        // Calculate per-frame scale factor: each frame scales to target width
        var frameScaleFactor = targetWidthPoints / Math.round(node.width);

        figma.ui.postMessage({
          type:"frame-data", index:i,
          safeId:safeId,
          offsetX:Math.round(ab.x-minX),
          offsetY:Math.round(ab.y-minY),
          frameW:Math.round(node.width),
          frameH:Math.round(node.height),
          defs:parts.defs,
          content:parts.content,
          imageFiles:processed.imageFiles,
          scaleFactor:frameScaleFactor,
          frameWidth:Math.round(node.width),
          frameHeight:Math.round(node.height)
        });

        processed=null;
        await new Promise(function(r){setTimeout(r,50);});
      }

      figma.ui.postMessage({type:"export-end",totalW:totalW,totalH:totalH,frameCount:nodes.length,fileName:pageName+".svg"});
    } catch(err) {
      figma.ui.postMessage({type:"error",message:"Export failed: "+err.message});
    }
  }
  if (msg.type==="close") figma.closePlugin();
};

var sel=figma.currentPage.selection;
var validSel=sel.filter(function(n){return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type)!==-1;});
figma.ui.postMessage({type:"selection",count:validSel.length,names:validSel.slice(0,3).map(function(n){return n.name;})});
