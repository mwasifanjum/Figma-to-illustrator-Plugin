#target illustrator

if (app.documents.length < 1) {
  alert("No document open.");
} else {
  var doc = app.activeDocument;
  app.coordinateSystem = CoordinateSystem.ARTBOARDCOORDINATESYSTEM;

  var allGroups = [];
  collectGroups(doc, allGroups);
  for (var i = allGroups.length - 1; i >= 0; i--) {
    processGroup(allGroups[i]);
  }

  alert("Done.");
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

  var groupBounds = {
    left: 0,
    top: 0,
    width: 0,
    height: 0
  };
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
