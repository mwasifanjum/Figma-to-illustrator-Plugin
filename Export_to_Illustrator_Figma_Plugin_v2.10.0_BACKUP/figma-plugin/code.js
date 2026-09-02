figma.showUI(__html__, { width: 450, height: 650, title: "Figma to Illustrator" });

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
  // Catch-All Approach: Rasterize if ANY visible effect exists (drop shadows, inner shadows, blurs, etc.)
  return node.effects.some(function(e) {
    return e.visible !== false;
  });
}
function hasBlendMode(node) {
  if (!("blendMode" in node)) return false;
  return ["NORMAL","PASS_THROUGH"].indexOf(node.blendMode) === -1;
}
function shouldRasterize(node) {
  return hasImageFill(node) || hasComplexEffect(node) || hasBlendMode(node);
}

// Physical output width, in points, that a frame is scaled to.
// Shared by the export path and the DPI scan so the two can never disagree
// about how big an image actually prints.
function computeTargetWidthPoints(msg, nodes) {
  var targetWidthPoints = 11 * 72;
  if (msg.scaleMode === "fixed") {
    var widthVal = parseFloat(msg.widthVal) || 11;
    if (msg.widthUnit === "inch") targetWidthPoints = widthVal * 72;
    else if (msg.widthUnit === "cm") targetWidthPoints = widthVal * 28.34645;
    else if (msg.widthUnit === "mm") targetWidthPoints = widthVal * 2.83464;
    else if (msg.widthUnit === "scale") {
      // "Multiplier" mode: the multiplier is applied to the first node's width
      // to establish the baseline the whole grid is measured against.
      targetWidthPoints = (nodes[0] ? nodes[0].width : 1) * widthVal;
    }
  }
  return targetWidthPoints;
}

// Figma px -> points scale factor for one frame.
function computeFrameScale(node, msg, targetWidthPoints) {
  return (msg.scaleMode === "fixed") ? (targetWidthPoints / Math.round(node.width)) : 1.0;
}

/* ---------------------------------------------------------------------------
   Image DPI preflight

   The export renders every raster through exportAsync at imageDpi/72, so the
   PNG in the ZIP is always exactly the requested DPI -- even when the source
   bitmap had a fraction of that many pixels. Figma upsamples silently and
   nothing downstream can tell. These helpers read the source's TRUE size and
   work out what resolution the placement actually resolves to.
--------------------------------------------------------------------------- */

var SCAN_MAX_PLACEMENTS = 400;
var SCAN_MAX_DEPTH = 60;
var SCAN_MAX_THUMBS = 150;

// Source pixels consumed per Figma px, for one IMAGE fill on one node.
// This is the single quantity every DPI figure derives from.
function srcPxPerFigmaPx(fill, srcW, srcH, nodeW, nodeH) {
  if (!srcW || !srcH || !nodeW || !nodeH) return null;
  var mode = fill.scaleMode || "FILL";
  if (mode === "FIT") return Math.max(srcW / nodeW, srcH / nodeH);   // contain
  if (mode === "TILE") {
    var sf = fill.scalingFactor || 1;
    return sf > 0 ? (1 / sf) : null;
  }
  if (mode === "CROP") {
    var m = fill.imageTransform;
    if (m && m[0]) {
      // m[0][0] is the visible slice of the source as a fraction of its width.
      var frac = Math.abs(m[0][0]);
      if (frac > 0) return (srcW * frac) / nodeW;
    }
  }
  return Math.min(srcW / nodeW, srcH / nodeH);                        // FILL / cover
}

// True when the fill's geometry makes the figure above an estimate rather than
// exact -- rotated/sheared crops and tiles can't be reduced to one axis.
function isApproxFill(fill) {
  if (!fill) return false;
  if (fill.scaleMode === "TILE") return true;
  var m = fill.imageTransform;
  if (fill.scaleMode === "CROP" && m && m[0] && m[1]) {
    if (Math.abs(m[0][1]) > 0.0001 || Math.abs(m[1][0]) > 0.0001) return true;
  }
  return false;
}

// Read-only walk collecting every placed IMAGE fill.
//
// Deliberately NOT prepareNamesSync: that one clones and renames nodes, and it
// stops descending at the first rasterizable ancestor, so an image inside a
// blend-mode group is never seen. It also fires on drop shadows and blend modes
// with no bitmap involved at all -- those must not get a DPI verdict.
function collectImagePlacements(node, frameNode, config, out, depth) {
  if (out.length >= SCAN_MAX_PLACEMENTS) return;
  if (depth > SCAN_MAX_DEPTH) return;
  if (config.stripHidden && node.visible === false) return;
  try {
    // fills can be figma.mixed, hence the Array check (same guard as hasImageFill).
    if ("fills" in node && Array.isArray(node.fills)) {
      var box = node.absoluteBoundingBox;
      // Local dims drive fill scaling; bbox is the axis-aligned fallback.
      var nodeW = (typeof node.width === "number" && node.width > 0) ? node.width : (box ? box.width : 0);
      var nodeH = (typeof node.height === "number" && node.height > 0) ? node.height : (box ? box.height : 0);
      if (nodeW > 0 && nodeH > 0) {
        for (var i = 0; i < node.fills.length; i++) {
          var f = node.fills[i];
          if (!f || f.type !== "IMAGE" || f.visible === false || !f.imageHash) continue;
          out.push({
            node: node,
            fill: f,
            frameName: frameNode.name,
            nodeW: nodeW,
            nodeH: nodeH
          });
          if (out.length >= SCAN_MAX_PLACEMENTS) return;
        }
      }
    }
  } catch (e) {}
  try {
    if ("children" in node) {
      for (var c = 0; c < node.children.length; c++) {
        collectImagePlacements(node.children[c], frameNode, config, out, depth + 1);
        if (out.length >= SCAN_MAX_PLACEMENTS) return;
      }
    }
  } catch (e) {}
}

async function runDpiScan(msg) {
  var targetDpi = parseInt(msg.targetDpi) || 300;
  var warnFloor = targetDpi * 0.85;

  var nodes = figma.currentPage.selection.filter(function(n) {
    return ["FRAME","GROUP","COMPONENT","INSTANCE"].indexOf(n.type) !== -1;
  });
  var validNodes = [];
  for (var i = 0; i < nodes.length; i++) {
    if (nodes[i].absoluteBoundingBox) validNodes.push(nodes[i]);
  }
  nodes = validNodes;
  if (nodes.length === 0) {
    figma.ui.postMessage({type:"scan-error", message:"Select at least one Frame, Group, Component, or Instance."});
    return;
  }

  // Same sort the export uses, so "Multiplier" mode resolves nodes[0] identically.
  nodes.sort(function(a, b) {
    var aBox = a.absoluteBoundingBox, bBox = b.absoluteBoundingBox;
    if (Math.abs(aBox.y - bBox.y) < 10) return aBox.x - bBox.x;
    return aBox.y - bBox.y;
  });

  var targetWidthPoints = computeTargetWidthPoints(msg, nodes);
  var config = { stripHidden: msg.stripHidden !== false };

  var placements = [];
  var truncated = false;
  for (var f = 0; f < nodes.length && !truncated; f++) {
    var frameScale = computeFrameScale(nodes[f], msg, targetWidthPoints);
    var found = [];
    collectImagePlacements(nodes[f], nodes[f], config, found, 0);
    for (var p = 0; p < found.length; p++) {
      found[p].frameScale = frameScale;
      placements.push(found[p]);
      if (placements.length >= SCAN_MAX_PLACEMENTS) { truncated = true; break; }
    }
  }

  if (placements.length === 0) {
    figma.ui.postMessage({type:"scan-result", targetDpi:targetDpi, items:[], truncated:false, frameCount:nodes.length});
    return;
  }

  var sizeCache = {};    // imageHash -> {width,height} | null
  var thumbCache = {};   // imageHash -> base64 | null
  var thumbCount = 0;
  var items = [];

  for (var k = 0; k < placements.length; k++) {
    var pl = placements[k];
    var hash = pl.fill.imageHash;

    // One source-size lookup per unique image, however many times it's placed.
    var size = sizeCache[hash];
    if (size === undefined) {
      size = null;
      try {
        var img = figma.getImageByHash(hash);
        if (img) size = await img.getSizeAsync();
      } catch (e) { size = null; }
      sizeCache[hash] = size;
    }

    var srcW = size ? size.width : 0;
    var srcH = size ? size.height : 0;
    var ratio = size ? srcPxPerFigmaPx(pl.fill, srcW, srcH, pl.nodeW, pl.nodeH) : null;

    var placedInW = (pl.nodeW * pl.frameScale) / 72;
    var placedInH = (pl.nodeH * pl.frameScale) / 72;

    var effDpi = null, verdict = "unknown";
    var neededSrcW = 0, neededSrcH = 0, maxInW = 0, maxInH = 0;
    if (ratio && ratio > 0 && pl.frameScale > 0) {
      effDpi = ratio * 72 / pl.frameScale;
      verdict = (effDpi >= targetDpi) ? "pass" : (effDpi >= warnFloor ? "warn" : "fail");
      var deficit = targetDpi / effDpi;
      neededSrcW = Math.ceil(srcW * deficit);
      neededSrcH = Math.ceil(srcH * deficit);
      maxInW = (ratio * pl.nodeW) / targetDpi;
      maxInH = (ratio * pl.nodeH) / targetDpi;
    }

    // Thumbnail cached per unique image: a deck reusing one photo 40 times
    // pays for a single export, not forty.
    var thumb = thumbCache[hash];
    if (thumb === undefined) {
      thumb = null;
      if (thumbCount < SCAN_MAX_THUMBS) {
        try {
          var tb = await pl.node.exportAsync({format:"PNG", constraint:{type:"WIDTH", value:72}});
          thumb = toBase64(tb);
          thumbCount++;
        } catch (e) { thumb = null; }
        await new Promise(function(r){ setTimeout(r, 20); });
      }
      thumbCache[hash] = thumb;
    }

    items.push({
      nodeId: pl.node.id,
      nodeName: pl.node.name || "(unnamed)",
      frameName: pl.frameName,
      srcW: srcW, srcH: srcH,
      placedInW: placedInW, placedInH: placedInH,
      effDpi: effDpi,
      verdict: verdict,
      fillScaleMode: pl.fill.scaleMode || "FILL",
      approx: isApproxFill(pl.fill),
      neededSrcW: neededSrcW, neededSrcH: neededSrcH,
      maxInW: maxInW, maxInH: maxInH,
      thumbB64: thumb
    });

    if (k % 5 === 0 || k === placements.length - 1) {
      figma.ui.postMessage({type:"scan-progress", done:k + 1, total:placements.length});
    }
  }

  // Worst first. Unknowns sink to the bottom -- they need a look, but they
  // aren't a verdict and shouldn't crowd out real failures.
  items.sort(function(a, b) {
    if (a.effDpi === null && b.effDpi === null) return 0;
    if (a.effDpi === null) return 1;
    if (b.effDpi === null) return -1;
    return a.effDpi - b.effDpi;
  });

  figma.ui.postMessage({
    type: "scan-result",
    targetDpi: targetDpi,
    items: items,
    truncated: truncated,
    frameCount: nodes.length
  });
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
    return s ? s.name.replace(/[^a-zA-Z0-9_-]/g,"_") : "";
  } catch(e) { return ""; }
}

function escapeRegex(s) { return s.replace(/[.*+?^${}()|\[\]\\-]/g, "\\$&"); }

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
    var sname = symbolNodes[s].name.replace(/[^a-zA-Z0-9_-]/g,"_");
    svgString = svgString.replace(new RegExp('id="(' + escapeRegex(sname) + '(?:__[A-Za-z0-9_]+)?)"'), 'id="$1__SYMBOL__"');
  }

  return svgString;
}

// We no longer attempt to hack the SVG text nodes with fragile regex.
// Figma's SVG exporter natively outputs text beautifully with proper inline styles.
// We allow Illustrator to import it natively, and then use ExtendScript to reconstruct 
// Area Text perfectly using the exact Figma bounding box data injected below.
// Loads every font actually used across a text node's range (handles mixed-font text, where
// tn.fontName === figma.mixed and a single loadFontAsync wouldn't cover every run) so a
// subsequent write to a text-layout property (e.g. leadingTrim) doesn't throw for lack of a
// loaded font.
async function loadAllFontsForNode(tn) {
  try {
    if (tn.fontName === figma.mixed) {
      var allFonts = tn.getRangeAllFontNames ? tn.getRangeAllFontNames(0, tn.characters.length) : [];
      for (var fi = 0; fi < allFonts.length; fi++) {
        try { await figma.loadFontAsync(allFonts[fi]); } catch(eLoad) {}
      }
    } else if (tn.fontName) {
      await figma.loadFontAsync(tn.fontName);
    }
  } catch(e) {}
}

async function injectTextMetadata(svgString, frameNode, frameAbs, frameIndex) {
  var textNodes = collectTextNodes(frameNode);
  var prefix = (frameIndex !== undefined) ? ('f' + frameIndex + '_') : '';
  
  // Build Metadata for JSX to rebuild Area Boxes perfectly
  var metaList = [];
  for (var i = 0; i < textNodes.length; i++) {
    var tn = textNodes[i], abs = tn.absoluteBoundingBox;
    if (!abs || !frameAbs) continue;
    var align = "LEFT";
    try { if (tn.textAlignHorizontal) align = tn.textAlignHorizontal; } catch(e) {}
    // Key must match the SVG id= that prepareTextNames created.
    // tn.id can change after detachAndOutline(), but tn.name is stable.
    // Name format: "TID_<id>__<readableText>" — extract the TID portion before "__"
    var tnName = tn.name || "";
    var tidPart = tnName.split("__")[0]; // e.g. "TID_I296_7771;2_874"
    var key = prefix + tidPart.replace(/[:;]/g, "_"); // normalize semicolons
    
    var fontSize = 12;
    try { 
      var fsVal = (tn.fontSize === figma.mixed) ? tn.getRangeFontSize(0, 1) : tn.fontSize;
      if (typeof fsVal === "number") fontSize = fsVal;
    } catch(e) {}

    var lineHeight = 0;
    try {
      if (tn.lineHeight === figma.mixed) {
        lineHeight = -1; // Let Illustrator use Auto leading for mixed blocks
      } else {
        var lhData = tn.lineHeight;
        if (lhData) {
          if (lhData.unit === "PIXELS") {
            lineHeight = lhData.value;
          } else if (lhData.unit === "PERCENT") {
            lineHeight = (fontSize * lhData.value) / 100;
          }
        }
      }
    } catch(e) {}

    var paragraphSpacing = 0;
    try {
      var psVal = (tn.paragraphSpacing === figma.mixed) ? tn.getRangeParagraphSpacing(0, 1) : tn.paragraphSpacing;
      if (typeof psVal === "number") paragraphSpacing = psVal;
    } catch(e) {}

    var letterSpacing = 0;
    try {
      var lsData = (tn.letterSpacing === figma.mixed) ? tn.getRangeLetterSpacing(0, 1) : tn.letterSpacing;
      if (lsData) {
        if (lsData.unit === "PERCENT") {
          letterSpacing = lsData.value * 10;
        } else if (lsData.unit === "PIXELS") {
          if (fontSize > 0) letterSpacing = (lsData.value / fontSize) * 1000;
        }
      }
    } catch(e) {}

    var alignV = "TOP";
    try { if (tn.textAlignVertical) alignV = tn.textAlignVertical; } catch(e) {}

    // "Vertical trim" (Basics panel): "Standard" (default, tn.leadingTrim === "NONE") reserves
    // the font's normal leading space above the first line / below the last line, same as a
    // browser's line box. "Cap height to baseline" (tn.leadingTrim === "CAP_HEIGHT") removes that
    // reserved space so the glyphs sit flush against the text box edges -- which is how
    // Illustrator's own Area Text always renders (it has no equivalent "standard" leading mode).
    // Record which one Figma used so the JSX can compensate only when needed (see rebuildAsAreaText
    // in ui.html) instead of assuming one or the other for every text node.
    var vertTrim = 0; // 0 = Standard (default) -- most text nodes never set this explicitly
    try { if (tn.leadingTrim === "CAP_HEIGHT") vertTrim = 1; } catch(e) {}

    var ff = "", fs = "";
    try {
      if (tn.fontName && tn.fontName !== figma.mixed) {
        ff = tn.fontName.family || "";
        fs = tn.fontName.style || "";
      } else if (tn.fontName === figma.mixed) {
        var fn0 = tn.getRangeFontName(0, 1);
        if (fn0 && fn0 !== figma.mixed) {
          ff = fn0.family || "";
          fs = fn0.style || "";
        }
      }
    } catch(e) {}

    var segments = [];
    try {
      if (tn.getStyledTextSegments) {
        // DEFENSIVE (2026-08): load every font this node actually uses BEFORE reading its styled
        // segments. Not confirmed as the root cause of a real bug (getStyledTextSegments' numeric
        // fields are documented to not require this), but real exports have shown this exact node
        // shape -- three genuinely different-sized runs (numeral/header/body) sharing one text
        // layer -- sometimes come back merged into two segments instead of three, and this call is
        // cheap, already used elsewhere in this file for the same node shape, and provably can't
        // make the read less accurate. Safe to try without risking anything already working.
        await loadAllFontsForNode(tn);
        var segs = tn.getStyledTextSegments(["fontName", "fontSize", "lineHeight", "letterSpacing"]);
        for (var si = 0; si < segs.length; si++) {
          var s = segs[si];
          var segFF = "", segFS = "";
          if (s.fontName && s.fontName !== figma.mixed) {
            segFF = s.fontName.family || "";
            segFS = s.fontName.style || "";
          } else {
            try {
              var sFn = tn.getRangeFontName(s.start, Math.min(s.start + 1, tn.characters.length));
              if (sFn && sFn !== figma.mixed) {
                segFF = sFn.family || "";
                segFS = sFn.style || "";
              }
            } catch(e) {}
          }
          
          var segSize = 12;
          if (s.fontSize && s.fontSize !== figma.mixed) segSize = s.fontSize;
          else {
              try { segSize = tn.getRangeFontSize(s.start, Math.min(s.start + 1, tn.characters.length)) || 12; } catch(e) {}
          }
          
          // Figma's "Auto" line-height (unit === "AUTO", the DEFAULT and overwhelmingly common
          // case -- most text never gets an explicit line-height override) matched neither PIXELS
          // nor PERCENT here, so segLh silently stayed at -1 ("unset") for any such segment.
          // Downstream (Pass 4's per-segment character-style application in ui.html), an unset
          // seg.lh falls back to the outer meta.lh -- effectively the FIRST/representative
          // segment's own line-height (typically a header) -- applied to every OTHER "Auto"
          // segment regardless of ITS OWN font size. That's what actually broke mixed-size text:
          // a smaller body paragraph after a larger Auto-line-height header silently inherited the
          // header's line-height instead of one proportional to its own size. Use the same "Auto
          // line height ~= 1.25x font size" approximation already established elsewhere in this
          // codebase (see estLh below) so every segment gets a real, size-proportional value
          // instead of falling through to another segment's.
          var segLh = -1;
          if (s.lineHeight && s.lineHeight !== figma.mixed) {
              if (s.lineHeight.unit === "PIXELS") segLh = s.lineHeight.value;
              else if (s.lineHeight.unit === "PERCENT") segLh = segSize * (s.lineHeight.value / 100);
              else if (s.lineHeight.unit === "AUTO") segLh = segSize * 1.25;
          } else {
              try {
                  var sLh = tn.getRangeLineHeight(s.start, Math.min(s.start + 1, tn.characters.length));
                  if (sLh && sLh !== figma.mixed) {
                      if (sLh.unit === "PIXELS") segLh = sLh.value;
                      else if (sLh.unit === "PERCENT") segLh = segSize * (sLh.value / 100);
                      else if (sLh.unit === "AUTO") segLh = segSize * 1.25;
                  }
              } catch(e) {}
          }
          
          var segLs = 0;
          if (s.letterSpacing && s.letterSpacing !== figma.mixed) {
              if (s.letterSpacing.unit === "PIXELS") segLs = s.letterSpacing.value * 1000 / segSize;
              else if (s.letterSpacing.unit === "PERCENT") segLs = s.letterSpacing.value * 10;
          }
          
          segments.push({
            start: s.start,
            end: s.end,
            ff: segFF,
            fs: segFS,
            s: segSize,
            lh: segLh,
            ls: segLs
          });
        }
      }
    } catch(e) {}

    var autoResize = "";
    try { if (tn.textAutoResize) autoResize = tn.textAutoResize; } catch(e) {}
    var chars = tn.characters || "";
    
    var estLh = lineHeight > 0 ? lineHeight : (fontSize * 1.25);
    var isSingleLine = (abs.height <= estLh * 1.5);
    
    var isPoint = false;
    if (autoResize === "WIDTH_AND_HEIGHT") {
        isPoint = true;
    } else if (isSingleLine && chars.indexOf("\n") === -1) {
        // If the text is rendered as a single line and has no explicit line breaks,
        // ALWAYS treat it as Point Text to prevent overset text or unwanted wrapping.
        isPoint = true;
    }

    // Illustrator's Area Text ALWAYS renders flush against the first line's cap height -- it has
    // no scriptable equivalent of Figma's "Standard" vertical trim (confirmed: on at least one
    // real Illustrator install, the AreaTypeOptions object needed to control this is entirely
    // absent from the scripting DOM, and an approximated position offset was tried and abandoned
    // because the real gap depends on each font's actual ascent/descent metrics -- verified NOT to
    // scale predictably from just fontSize/lineHeight, even within the same font family). Rather
    // than approximate that gap ourselves, get FIGMA's own layout engine to remove it: temporarily
    // flip this node to "Cap height to baseline" trim, read the bounding box IT recomputes (which
    // correctly accounts for the real font metrics, since Figma has them), then flip back
    // immediately so the user's actual file is never left modified. The SVG for this frame was
    // already exported before this function runs (see the exportAsync call at the call site), so
    // this can't affect the exported visuals -- it only affects the box position/size WE compute
    // for the JSX. Manually verified (2026-08) to produce pixel-perfect position for hug-height
    // ("HEIGHT" autoResize), multi-line, currently-Standard-trim area text, for ALL THREE vertical
    // alignments (TOP/CENTER/BOTTOM) -- CENTER/BOTTOM additionally require the matching
    // Illustrator-side Area Type Options "Align" to be set (see applyVerticalAlignment in
    // ui.html), since Figma's trim only fixes the box's own geometry, not how Illustrator
    // internally positions text within it. Scoped tightly to what was actually verified:
    //   - Fixed-height boxes ("NONE" autoResize): the bounding box doesn't change with trim at all
    //     for a fixed-size box (it's fixed BY DEFINITION), so this trick has nothing to read --
    //     would be a silent no-op, and is skipped rather than paying for a pointless font-load +
    //     property round-trip. Those rely entirely on the Illustrator-side Align action instead.
    //   - Point text (isPoint): irrelevant, points aren't positioned from abs.height.
    //   - Already-CAP_HEIGHT nodes (vertTrim === 1): nothing to correct.
    //
    // AUTO LAYOUT CAVEAT: if this node is a child of a Figma Auto Layout frame (parent.layoutMode
    // !== "NONE"), Figma's layout engine actively reflows the whole stack whenever a child's
    // effective size changes -- and flipping leadingTrim to CAP_HEIGHT does exactly that (it
    // shrinks the reported height). For a standalone node that's harmless: only ITS OWN bounding
    // box changes. For an Auto Layout child, the reflow can shift/resize the box we're about to
    // read as a SIDE EFFECT of the toggle, contaminating the very measurement this trick exists to
    // get right. Temporarily detach the node from the layout flow first (layoutPositioning =
    // "ABSOLUTE" -- a documented Figma API for exactly this: it preserves the node's current
    // resolved position, it doesn't relocate it), do the trim measurement in isolation exactly
    // like a standalone node would see it, then restore BOTH properties in the finally block --
    // same "flip, measure, always flip back" pattern already trusted for leadingTrim itself, so
    // the user's actual file is never left modified either way.
    var isAutoLayoutChild = false;
    try { isAutoLayoutChild = !!(tn.parent && "layoutMode" in tn.parent && tn.parent.layoutMode !== "NONE"); } catch(eAL) {}
    if (!isPoint && vertTrim === 0 && autoResize === "HEIGHT") {
        var origLayoutPositioning = null;
        try {
            await loadAllFontsForNode(tn);
            if (isAutoLayoutChild) {
                try { origLayoutPositioning = tn.layoutPositioning; tn.layoutPositioning = "ABSOLUTE"; } catch(eDetach) {}
            }
            tn.leadingTrim = "CAP_HEIGHT";
            var trimmedAbs = tn.absoluteBoundingBox;
            if (trimmedAbs) { abs = trimmedAbs; vertTrim = 1; }
        } catch(eTrim) {
            // Leave abs/vertTrim exactly as originally computed (today's behavior) -- if font
            // loading or the property write fails for any reason, this node just doesn't get the
            // correction, same as before this change existed. Never allowed to break the export.
        } finally {
            try { tn.leadingTrim = "NONE"; } catch(eRestore) {}
            if (origLayoutPositioning !== null) {
                try { tn.layoutPositioning = origLayoutPositioning; } catch(eReattach) {}
            }
        }
    }

    metaList.push({
      k: key,
      x: abs.x - frameAbs.x,
      y: abs.y - frameAbs.y,
      w: abs.width,
      h: abs.height,
      a: align,
      v: alignV,
      s: fontSize,
      lh: lineHeight,
      ls: letterSpacing,
      ps: paragraphSpacing,
      pt: isPoint ? 1 : 0,
      aw: (autoResize === "WIDTH_AND_HEIGHT") ? 1 : 0,
      vt: vertTrim,
      al: isAutoLayoutChild ? 1 : 0, // was this node a child of a Figma Auto Layout frame? (diagnostic)
      ff: ff,
      fs: fs,
      segments: segments,
      chars: chars
    });
  }
  
  // No longer inject into SVG — metadata is sent via message and baked into JSX
  return { svgString: svgString, metaList: metaList };
}

function spliceLinkedImage(svgString, svgId, fallbackX, fallbackY, fallbackW, fallbackH, imgPath) {
  // Illustrator mispositions <image x/y> when sibling of clip-path groups.
  // Fix: use <g transform="translate(x,y)"> with <image x="0" y="0">.
  var eid = escapeRegex(svgId);

  // Match self-closing elements: <rect>, <path>, <circle>, <ellipse>, <use>, <image>
  var elemRe = new RegExp('<(?:rect|path|circle|ellipse|use|image)\\b([^>]*\\bid="'+eid+'"[^>]*?)(?:\\/>|>[\\s\\S]*?<\\/image>)');
  var match = svgString.match(elemRe);
  if (match) {
    var fullTag = match[0];
    var attrs = match[1];

    var xMatch = attrs.match(/\bx="([^"]+)"/);
    var yMatch = attrs.match(/\by="([^"]+)"/);
    var wMatch = attrs.match(/\bwidth="([^"]+)"/);
    var hMatch = attrs.match(/\bheight="([^"]+)"/);

    var tagX = xMatch ? parseFloat(xMatch[1]) : fallbackX;
    var tagY = yMatch ? parseFloat(yMatch[1]) : fallbackY;
    var tagW = wMatch ? parseFloat(wMatch[1]) : fallbackW;
    var tagH = hMatch ? parseFloat(hMatch[1]) : fallbackH;

    var imgTag = '<g id="'+svgId+'" transform="translate('+tagX+','+tagY+')">' +
      '<image x="0" y="0" width="'+tagW+'" height="'+tagH+
      '" preserveAspectRatio="none" xlink:href="'+imgPath+'"/></g>';

    return svgString.replace(fullTag, imgTag);
  }

  // Fallback to matching <g id="svgId">
  var gOpenRe = new RegExp('<g\\b[^>]*\\bid="'+eid+'"[^>]*>');
  var gMatch = svgString.match(gOpenRe);
  if (gMatch) {
    var gStart = svgString.indexOf(gMatch[0]), gEnd = findClosingG(svgString, gStart);
    if (gEnd > gStart) {
      var imgTag = '<g id="'+svgId+'" transform="translate('+fallbackX+','+fallbackY+')">' +
        '<image x="0" y="0" width="'+fallbackW+'" height="'+fallbackH+
        '" preserveAspectRatio="none" xlink:href="'+imgPath+'"/></g>';
      return svgString.slice(0,gStart)+imgTag+svgString.slice(gEnd);
    }
  }

  return null;
}

function extractSvgParts(svgString) {
  // 1. Identify and extract the content BETWEEN the first <svg...> and last </svg>
  var svgMatch = svgString.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  if (!svgMatch) {
    return { defs: "", content: svgString };
  }
  var innerContent = svgMatch[1].trim();

  // 2. Identify all defs inside that content
  var defsContent = [], dm, defsRe = /<defs[^>]*>([\s\S]*?)<\/defs>/gi;
  while ((dm = defsRe.exec(innerContent)) !== null) {
    defsContent.push(dm[1]);
  }

  // 3. Strip defs and orphaned xlink:href uses from the remaining content
  var content = innerContent.replace(/<defs[^>]*>[\s\S]*?<\/defs>/gi, '').trim();
  content = content.replace(/<use\b[^>]*xlink:href="#image[^"]*"[^>]*\/>/g, '');

  // 4. Clean up defs content (remove raw base64 images that we replaced with linked ones)
  var rawDefs = defsContent.join('\n');
  rawDefs = rawDefs.replace(/<image\b[^>]*xlink:href="data:image[^"]*"[^>]*\/>/g, '');
  var cleanDefs = rawDefs.trim() ? '<defs>\n' + rawDefs.trim() + '\n</defs>' : '';

  return { defs: cleanDefs, content: content };
}

function safeFileName(name, index) {
  return "img_"+index+"_"+name.replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,40)+".png";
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

function dumpNodeHierarchy(n) {
  if (!n) return null;
  var info = {
    id: n.id,
    name: n.name,
    type: n.type,
    visible: n.visible,
    x: n.x,
    y: n.y,
    width: n.width,
    height: n.height,
    isMask: n.isMask,
    maskType: n.maskType,
    absoluteBoundingBox: n.absoluteBoundingBox,
    relativeTransform: n.relativeTransform
  };
  if (n.fills && Array.isArray(n.fills)) {
    info.fills = n.fills.map(function(f) {
      return { type: f.type, scaleMode: f.scaleMode, imageTransform: f.imageTransform, opacity: f.opacity };
    });
  }
  if ("children" in n && n.children && n.children.length) {
    info.children = n.children.map(dumpNodeHierarchy);
  }
  return info;
}

async function processNode(node, frameIndex, config) {
  var frameAbs = node.absoluteBoundingBox;
  var maskClipIdx = 0;

  // Unconditionally clone the node so we can safely mutate it (rename text layers)
  // without creating unexpected UNDO history in the user's active document.
  var exportNode = node.clone();
  var isCloned = true;

  // Move to the temporary backstage page if provided, to prevent "flashing" on the user's canvas.
  if (config.tempPage) {
    config.tempPage.appendChild(exportNode);
    // Maintain absolute position relative to original for metadata consistency
    exportNode.x = node.x;
    exportNode.y = node.y;
  }

  // Guarantee 100% unique names for text and raster layers so SVG ids never clash
  // and metadata/images map perfectly to the correct object in Illustrator.
  var rasterMapping = [];
  var rCounter = 0;
  function prepareNamesSync(orig, clone) {
    if (config && config.stripHidden && orig.visible === false) return;
    if (orig.type === "TEXT" && clone.type === "TEXT") {
      var base = orig.name.replace(/[^a-zA-Z0-9_$]/g, "_");
      clone.name = "TID_" + orig.id.replace(/:/g, "_") + "__" + base;
    } else if (shouldRasterize(orig)) {
      var rId = "RID_" + (rCounter++);
      clone.name = rId;
      rasterMapping.push({ origNode: orig, svgId: rId });
      return; 
    }
    if ("children" in orig && "children" in clone && orig.children.length === clone.children.length) {
      for (var i = 0; i < orig.children.length; i++) {
        if (clone.children[i]) prepareNamesSync(orig.children[i], clone.children[i]);
      }
    }
  }
  prepareNamesSync(node, exportNode);

  if (config.outlineStrokes) {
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
                // Determine original node's true index perfectly in the layer stack
                if (n.parent) {
                  try {
                    var index = n.parent.children.indexOf(n);
                    if (index !== -1) {
                      n.parent.insertChild(index + 1, outlined);
                    } else if (outlined.parent !== n.parent) {
                      n.parent.appendChild(outlined);
                    }
                  } catch(e) {
                    if (outlined.parent !== n.parent) n.parent.appendChild(outlined);
                  }
                  
                  // Inherit AutoLayout sizing constraints (Fill Container, etc.)
                  try { if ("layoutAlign" in n) outlined.layoutAlign = n.layoutAlign; } catch(e){}
                  try { if ("layoutGrow" in n) outlined.layoutGrow = n.layoutGrow; } catch(e){}

                  // Restore identical layout absolute constraints for visual alignment
                  try { outlined.x = oldX; outlined.y = oldY; } catch(e){}
                }
                
                // Inherit name for SVG parsing algorithms
                outlined.name = n.name + "_stroke";

                // Neutralize the original stroke so it doesn't double-layer
                n.strokes = [];
                if (!n.fills || n.fills.length === 0) {
                  n.visible = false; // AutoLayout will natively collapse it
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
  var rawSvgString = svgString;
  
  // Extract metadata for JSX (no longer injected into SVG)
  var metaResult = await injectTextMetadata(svgString, exportNode, frameAbs, frameIndex);
  svgString = metaResult.svgString;
  var textMetaList = metaResult.metaList;
  svgString = applyAllTags(svgString, node);
  svgString = fixMissingFillNone(svgString);

  if (isCloned) {
    exportNode.remove();
  }

  var imageFiles = [], rasterCount = 0;

  var maskNodes = []; // track {x,y,w,h,href} for mask conversion

  for (var ri = 0; ri < rasterMapping.length; ri++) {
    var rNode = rasterMapping[ri].origNode;
    var rSvgId = rasterMapping[ri].svgId;
    // For images, we want the absolute bounding box of the unclipped original
    var abs = rNode.absoluteBoundingBox;
    if (!abs || !frameAbs) continue;
    var x = abs.x - frameAbs.x;
    var y = abs.y - frameAbs.y;
    var w = abs.width;
    var h = abs.height;

    try {
      // Intelligent DPI Scaling based on requested output resolution
      var baseScale = (config.imageDpi || 300) / 72;
      var targetScale = baseScale * (config.frameScaleFactor || 1);
      
      var exportTgt = rNode;
      var tempClone = null;
      try {
        // Clone the node to export it free of any parent group masks.
        // This guarantees we get the full unclipped image bounds in the PNG,
        // which perfectly matches the unclipped absoluteBoundingBox in SVG.
        tempClone = rNode.clone();
        if (config.tempPage) {
          config.tempPage.appendChild(tempClone);
        }
        exportTgt = tempClone;
      } catch (e) {
        // Fallback to original if cloning fails
      }
      
      var pngBytes = await exportTgt.exportAsync({format:"PNG",constraint:{type:"SCALE",value:targetScale}});
      
      if (tempClone) {
        tempClone.remove();
      }
      var pngBase64 = toBase64(pngBytes);
      var fileName = safeFileName(rNode.name, frameIndex*100+ri);
      var imgPath = "images/"+fileName;

      var before = svgString;
      var result = spliceLinkedImage(svgString, rSvgId, x, y, w, h, imgPath);
      if (result !== null) {
        svgString = result;
        if (svgString !== before) {
          imageFiles.push({fileName:fileName,pngBase64:pngBase64});
          rasterCount++;
          // Record original coords for mask conversion
          maskNodes.push({x:x, y:y, w:w, h:h, href:imgPath});
        }
      } else if (rNode.parent && rNode.parent.name) {
        var imgTag = '<g id="'+rSvgId+'" transform="translate('+x+','+y+')">' +
          '<image x="0" y="0" width="'+w+'" height="'+h+
          '" preserveAspectRatio="none" xlink:href="'+imgPath+'"/></g>';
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

  function getMaskShapeBounds(shapeStr) {
    if (!shapeStr) return null;
    var cxM = shapeStr.match(/\bcx="([^"]+)"/), cyM = shapeStr.match(/\bcy="([^"]+)"/), rM = shapeStr.match(/\br="([^"]+)"/);
    if (cxM && cyM && rM) {
      var cx = parseFloat(cxM[1]), cy = parseFloat(cyM[1]), r = parseFloat(rM[1]);
      if (r > 0) return { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r };
    }
    var cxE = shapeStr.match(/\bcx="([^"]+)"/), cyE = shapeStr.match(/\bcy="([^"]+)"/), rxE = shapeStr.match(/\brx="([^"]+)"/), ryE = shapeStr.match(/\bry="([^"]+)"/);
    if (cxE && cyE && rxE && ryE) {
      var cx = parseFloat(cxE[1]), cy = parseFloat(cyE[1]), rx = parseFloat(rxE[1]), ry = parseFloat(ryE[1]);
      if (rx > 0 && ry > 0) return { x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry };
    }
    var xM = shapeStr.match(/\bx="([^"]+)"/), yM = shapeStr.match(/\by="([^"]+)"/), wM = shapeStr.match(/\bwidth="([^"]+)"/), hM = shapeStr.match(/\bheight="([^"]+)"/);
    if (xM && yM && wM && hM) {
      return { x: parseFloat(xM[1]), y: parseFloat(yM[1]), w: parseFloat(wM[1]), h: parseFloat(hM[1]) };
    }
    return null;
  }

  var processedMaskIds = [];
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

    // Extract the mask ID from the <g mask="url(#maskId)"> attribute
    var maskRefMatch = maskContent.match(/^<g[^>]*mask="url\(#([^)]+)\)"/);
    if (!maskRefMatch) { searchFrom = mEnd; continue; }
    var maskId = maskRefMatch[1];

    // Look up the <mask id="maskId"> definition and extract its shape content
    var maskDefRe = new RegExp('<mask\\b[^>]*\\bid="' + escapeRegex(maskId) + '"[^>]*>([\\s\\S]*?)<\\/mask>');
    var maskDefMatch = svgString.match(maskDefRe);

    // Extract position and dimensions directly from the transformed <g> or <image> tag inside maskContent
    var tagGMatch = maskContent.match(/<g\b[^>]*transform="translate\(([^,)]+)[,\s]+([^)]+)\)"/);
    var tagImgMatch = maskContent.match(/<image\b([^>]*)\/>/);

    var ix = 0, iy = 0, iwReal = iw, ihReal = ih;

    if (tagGMatch) {
      ix = parseFloat(tagGMatch[1]);
      iy = parseFloat(tagGMatch[2]);
    }
    if (tagImgMatch) {
      var attrs = tagImgMatch[1];
      var wM = attrs.match(/\bwidth="([^"]+)"/);
      var hM = attrs.match(/\bheight="([^"]+)"/);
      if (wM && parseFloat(wM[1]) > 0) iwReal = parseFloat(wM[1]);
      if (hM && parseFloat(hM[1]) > 0) ihReal = parseFloat(hM[1]);
    }

    // Fallback to maskNodes lookup if needed
    if (ix === 0 && iy === 0) {
      for (var ni = 0; ni < maskNodes.length; ni++) {
        if (maskNodes[ni].href === href) { 
          ix = maskNodes[ni].x; 
          iy = maskNodes[ni].y; 
          if (iwReal === 0 || iwReal === iw) iwReal = maskNodes[ni].w;
          if (ihReal === 0 || ihReal === ih) ihReal = maskNodes[ni].h;
          break; 
        }
      }
    }

    var clipId = 'maskclip_' + maskClipIdx++;
    var clipShapeContent;

    if (maskDefMatch && maskDefMatch[1].trim()) {
      // Use the actual mask shape geometry (circle, path, ellipse, etc.)
      // Coordinates are already in frame-relative space from Figma's SVG export
      clipShapeContent = maskDefMatch[1].trim();
      processedMaskIds.push(maskId);
    } else {
      // Fallback: use image bounds as a rect (edge case safety net)
      clipShapeContent = '<rect x="' + ix + '" y="' + iy + '" width="' + iwReal + '" height="' + ihReal + '"/>';
    }

    // Build replacement: 
    // 1. Outer <g> applies the clipPath in absolute frame space (no transform = no double-offset).
    // 2. Inner <g> translates the image (Illustrator requires a translate transform for correct image positioning).
    // 3. Image uses iwReal/ihReal aligned to mask bounds.
    var replacement =
      '<defs><clipPath id="' + clipId + '">' + clipShapeContent + '</clipPath></defs>' +
      '<g clip-path="url(#' + clipId + ')">' +
      '<g transform="translate(' + ix + ',' + iy + ')">' +
      '<image x="0" y="0" width="' + iwReal + '" height="' + ihReal +
      '" preserveAspectRatio="none" xlink:href="' + href + '"/></g></g>';
    svgString = svgString.slice(0, mIdx) + replacement + svgString.slice(mEnd);
    searchFrom = mIdx + replacement.length;
  }

  // Clean up orphaned <mask> definitions that were converted to <clipPath>
  for (var mi = 0; mi < processedMaskIds.length; mi++) {
    var orphanRe = new RegExp('<mask\\b[^>]*\\bid="' + escapeRegex(processedMaskIds[mi]) + '"[^>]*>[\\s\\S]*?<\\/mask>\\s*');
    svgString = svgString.replace(orphanRe, '');
  }

  return { 
    svgString: svgString, 
    imageFiles: imageFiles, 
    rasterCount: rasterCount, 
    textMeta: textMetaList || [],
    debugInfo: {
      rawSvgString: rawSvgString,
      nodeTree: dumpNodeHierarchy(node)
    }
  };
}

figma.ui.onmessage = async function(msg) {
  if (msg.type === "resize") {
    figma.ui.resize(msg.width, msg.height);
    return;
  }
  if (msg.type === "scan-images-dpi") {
    try {
      await runDpiScan(msg);
    } catch (e) {
      figma.ui.postMessage({type:"scan-error", message:"Scan failed: " + (e && e.message ? e.message : String(e))});
    }
    return;
  }
  if (msg.type === "focus-node") {
    // Zoom only -- deliberately does NOT touch figma.currentPage.selection.
    // Selecting the image node would drop the user's frame selection, which
    // disables Export and invalidates the scan they're reading.
    try {
      var fNode = await figma.getNodeByIdAsync(msg.nodeId);
      if (fNode) figma.viewport.scrollAndZoomIntoView([fNode]);
    } catch (e) {}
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

      var targetWidthPoints = computeTargetWidthPoints(msg, nodes);
      var gap = parseFloat(msg.gapSpacing !== undefined ? msg.gapSpacing : 72);
      var requestedFramesPerRow = parseInt(msg.framesPerRow) || 5;

      // Smart Aspect Ratio Multi-Part Guard: Prevent Illustrator 'Artboard Out of Bounds' errors
      var MAX_IL_CANVAS_WIDTH = 14000;
      
      var gap = parseFloat(msg.gapSpacing !== undefined ? msg.gapSpacing : 72);
      var requestedFramesPerRow = parseInt(msg.framesPerRow) || 5;

      // Estimate average frame width & height
      var sumW = 0, sumH = 0;
      for (var i = 0; i < nodes.length; i++) {
        var s = (msg.scaleMode === "fixed") ? (targetWidthPoints / nodes[i].width) : 1.0;
        sumW += Math.round(nodes[i].width * s);
        sumH += Math.round(nodes[i].height * s);
      }
      var avgW = (sumW / nodes.length) + gap;
      var avgH = (sumH / nodes.length) + gap;

      var framesPerRow = requestedFramesPerRow;
      
      // Calculate max capacity for a safe-canvas boundary
      var maxSafeCols = Math.max(1, Math.floor(MAX_IL_CANVAS_WIDTH / avgW));
      var maxSafeRows = Math.max(1, Math.floor(MAX_IL_CANVAS_WIDTH / avgH));
      framesPerRow = Math.min(framesPerRow, maxSafeCols);
      var maxFramesPerChunk = Math.max(1, framesPerRow * maxSafeRows);
      
      // Segment nodes into chunks
      var nodeChunks = [];
      for (var i = 0; i < nodes.length; i += maxFramesPerChunk) {
        nodeChunks.push(nodes.slice(i, i + maxFramesPerChunk));
      }

      var pageName = figma.currentPage.name.replace(/[^a-zA-Z0-9_\s-]/g,"").replace(/\s+/g,"_") || "export";
      var modeSuffix = (msg.colorMode === "CMYK") ? "_CMYK" : "_RGB";
      pageName = pageName + modeSuffix;
      
      figma.ui.postMessage({ type: "export-init", folderName: pageName });

      var activeFonts = {};
      var missingFonts = [];
      var tempPage = figma.createPage();
      tempPage.name = "[Temp] Illustrator Export";

      var globalNodeIndex = 0;

      for (var c = 0; c < nodeChunks.length; c++) {
        var chunkNodes = nodeChunks[c];
        
        // Calculate grid coords for THIS chunk
        var gridCoords = [];
        var currentRowMaxH = 0;
        var currentY = 0;
        var currentX = 0;
        
        for (var i = 0; i < chunkNodes.length; i++) {
          var node = chunkNodes[i];
          var frameScaleFactor = computeFrameScale(node, msg, targetWidthPoints);
          var scaledW = Math.round(node.width * frameScaleFactor);
          var scaledH = Math.round(node.height * frameScaleFactor);

          var col = i % framesPerRow;
          if (col === 0) {
            if (i > 0) currentY += currentRowMaxH + gap;
            currentX = 0;
            currentRowMaxH = 0;
          } else {
            currentX += Math.round(chunkNodes[i-1].width * ((msg.scaleMode === "fixed") ? (targetWidthPoints / chunkNodes[i-1].width) : 1.0)) + gap;
          }
          if (scaledH > currentRowMaxH) { currentRowMaxH = scaledH; }
          gridCoords.push({ x: currentX, y: currentY, scale: frameScaleFactor });
        }
        
        var totalW = 0;
        for (var k = 0; k < gridCoords.length; k++) {
          var rightEdge = gridCoords[k].x + (chunkNodes[k].width * gridCoords[k].scale);
          if (rightEdge > totalW) totalW = rightEdge;
        }
        var totalH = currentY + currentRowMaxH;

        var chunkFileName = pageName + (nodeChunks.length > 1 ? ("_Part" + (c+1)) : "") + ".svg";
        
        figma.ui.postMessage({
          type:"export-chunk-start", 
          totalW: Math.round(totalW), 
          totalH: Math.round(totalH), 
          fileName: chunkFileName,
          scaleFactor: chunkNodes[0] ? ((msg.scaleMode === "fixed") ? (targetWidthPoints / Math.round(chunkNodes[0].width)) : 1.0) : 1
        });
        
        for (var i = 0; i < chunkNodes.length; i++) {
          var node = chunkNodes[i];
          globalNodeIndex++;
          figma.ui.postMessage({
            type: "progress", 
            current: globalNodeIndex, 
            total: nodes.length, 
            message: "Segment text & vectors (" + globalNodeIndex + "/" + nodes.length + ")" 
          });
          
          var coords = gridCoords[i];
          var frameScaleFactor = coords.scale;

          // Font scanning
          var textNodesInFrame = [];
          collectTextNodes(node, textNodesInFrame, {stripHidden: msg.stripHidden});
          for (var tn = 0; tn < textNodesInFrame.length; tn++) {
            var txt = textNodesInFrame[tn];
            if (txt.fontName && txt.fontName !== figma.mixed) {
              var fKey = txt.fontName.family + " " + txt.fontName.style;
              activeFonts[fKey] = true;
            } else if (txt.fontName === figma.mixed) {
              try {
                var fn0 = txt.getRangeFontName(0, 1);
                if (fn0 && fn0 !== figma.mixed) {
                  var fKey0 = fn0.family + " " + fn0.style;
                  activeFonts[fKey0] = true;
                }
              } catch(e) {}
            }
            if (txt.hasMissingFont) {
              missingFonts.push(txt.name + " (in " + node.name + ")");
            }
          }

          var processed = await processNode(node, i, {
            outlineText: msg.outlineText,
            outlineStrokes: msg.outlineStrokes,
            stripHidden: msg.stripHidden,
            imageDpi: msg.imageDpi,
            frameScaleFactor: frameScaleFactor,
            tempPage: tempPage
          });
          var parts = extractSvgParts(processed.svgString);
          var safeId = "FRAME__" + node.name.replace(/[^a-zA-Z0-9_-]/g,"_");

          figma.ui.postMessage({
            type:"frame-data", index:i,
            safeId:safeId,
            offsetX: Math.round(coords.x), // Clean top-left bound calculation
            offsetY: Math.round(coords.y), // Clean top-left bound calculation
            frameW:Math.round(node.width),
            frameH:Math.round(node.height),
            defs:parts.defs,
            content:parts.content,
            imageFiles:processed.imageFiles,
            textMeta:processed.textMeta || [],
            debugInfo:processed.debugInfo,
            scaleFactor:frameScaleFactor,
            frameWidth:Math.round(node.width),
            frameHeight:Math.round(node.height)
          });

          processed = null;
          await new Promise(function(r){setTimeout(r, 50);});
        }
        
        // Finalize this segmented Chunk into the Zip
        figma.ui.postMessage({type:"export-chunk-end"});
      }

      // Cleanup backstage page
      tempPage.remove();

      var fontList = Object.keys(activeFonts).sort();
      var fontManifest = "FONT MANIFEST - " + pageName + "\n";
      fontManifest += "========================================\n\n";
      fontManifest += "USED FONTS:\n";
      if (fontList.length === 0) fontManifest += "- No text layers found.\n";
      for (var fl = 0; fl < fontList.length; fl++) {
        fontManifest += "- " + fontList[fl] + "\n";
      }
      
      if (missingFonts.length > 0) {
        fontManifest += "\n!!! WARNING: MISSING FONTS DETECTED !!!\n";
        fontManifest += "Illustrator will substitute these fonts unless they are installed:\n";
        for (var mf = 0; mf < missingFonts.length; mf++) {
           fontManifest += "- " + missingFonts[mf] + "\n";
        }
      }

      figma.ui.postMessage({type:"status", message:"Finalizing ZIP package..."});
      figma.ui.postMessage({
        type: "export-complete", 
        fontManifest: fontManifest,
        hasMissingFonts: missingFonts.length > 0,
        frameCount: nodes.length
      });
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
    names: validSel.slice(0, 3).map(function(n) { return n.name; }),
    // Used by the UI to tell whether a cached DPI scan still applies.
    ids: validSel.map(function(n) { return n.id; })
  });
}

// Listen for selection changes
figma.on("selectionchange", updateSelection);

// Initial call
updateSelection();

