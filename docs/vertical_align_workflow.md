# Vertical-Align Companion Script Workflow

> **Superseded on 2026-12-10.** The main script now applies Center/Bottom itself by playing a temporary
> `adobe_frameAlignment` Action, and the two companion scripts are gone. See
> [pipeline_fidelity_reference.md](pipeline_fidelity_reference.md) Part 8. The text below is history.


Why Illustrator's Area Type vertical-alignment setting is a **manual step** in this pipeline instead
of a fully automated one, what was tried first, and how the current tag + companion-script pattern
works. See also [pipeline_fidelity_reference.md](pipeline_fidelity_reference.md) Part 8.

---

## The Problem

`areaTypeOptions.verticalJustification` (`TOP_WR`/`CENTER_WR`/`BOTTOM_WR`) **can** be set via
ExtendScript — that part works fine and is applied automatically
(`applyVerticalAlignment(textFrame, vAlign, vt)` in `ui.html`). The problem is narrower and stranger:
on at least one real Illustrator install, setting the property doesn't reliably make the *visual*
text position update to match — the frame keeps rendering as if it were still top-anchored until
something else forces Illustrator to recalculate the area-text layout.

---

## Attempt 1 — Action Manager Replay (FAILED, removed)

**The idea:** Illustrator's Action Manager can record and replay UI operations, including the
built-in "Area Text Frame Alignment" panel action (`adobe_frameAlignment`). If setting the property
directly doesn't trigger a recalculation, *replaying that specific recorded action* on the frame
might force one, the same way manually opening Area Type Options and clicking OK does.

**Implementation that shipped for a while:** `ensureVAlignAction()` wrote a hand-built `.aia` action
file (binary/hex-encoded Action Manager format) to a temp file, loaded it once via `app.loadAction`,
and `applyVerticalAlignment` called `app.doScript("TempAlign", "TempAction")` after setting
`verticalJustification`, once per affected frame — originally from scratch (file write + load) on
*every single* area-text frame, which for a 100+ frame deck made this likely the single most
expensive operation in the whole pipeline before it was optimized to load once and reuse.

**Why it was abandoned:** the replayed action did not reliably produce a visible change either — it
depends on exact Illustrator UI/selection state that a running script can't fully control, making it
brittle in exactly the same way `app.executeMenuCommand('expand')` proved brittle for stroke
outlining (see [figma-stroke-outlining-learnings.md](figma-stroke-outlining-learnings.md) for that
unrelated but structurally similar lesson: **Illustrator's UI-replay mechanisms are not a reliable
substitute for a real DOM API**). `ensureVAlignAction`, `_vAlignActionFile`/`_vAlignActionReady`,
`vAlignSetName()`/`vAlignActionName()`, `hexEncodeAscii()`, and `cleanupVAlignAction()` were all
removed in commit `e64cdb5` — `ensureVAlignAction()` had accumulated **zero call sites** by the time
it was found and deleted (the calling code had already been abandoned in favor of Attempt 2 below,
but the dead scaffolding stuck around).

**Don't re-attempt this** without first confirming Illustrator has actually added a *documented,
non-recorded-action* API for this specific setting in whatever version you're targeting — the dead
code removed here is not a starting point, it's a documented dead end.

---

## Attempt 2 (current) — Tag + Guided Companion Script

If scripting can't reliably force the visual update, the fallback is: **do the recalculation exactly
the way a human doing it manually would** — open Area Type Options and apply the setting through the
UI — but make finding *which* frames need it as close to zero-effort as possible.

### Why not just pre-select the frames and pause the main script?

Two reasons this doesn't work:
1. `alert()` is **application-modal** — it blocks all Illustrator UI interaction until dismissed. If
   the main script paused mid-run with an alert asking the user to go apply Area Type Options, there
   would be no actual window for the user to use the Type menu before the script's next action ran.
2. Any pre-selection made *during* the main script's run would conflict with the Middle-Eastern
   composer step's own end-of-script selection (see
   [RESEARCH_COMPOSER_AUTOMATION.md](RESEARCH_COMPOSER_AUTOMATION.md) — a related "assisted manual
   workflow" for a different Illustrator API gap).

### The actual mechanism

1. **Tag, don't select, during the main script.** Whenever `applyVerticalAlignment` sets
   `CENTER`/`BOTTOM` justification, the frame is pushed onto a queue instead of selected:
   ```js
   var _vAlignCenterFrames = [];
   var _vAlignBottomFrames = [];
   // inside applyVerticalAlignment:
   if (vAlign === "CENTER") { _vAlignCenterFrames.push(textFrame); textFrame.__vAlignQueued = true; }
   else if (vAlign === "BOTTOM") { _vAlignBottomFrames.push(textFrame); textFrame.__vAlignQueued = true; }
   ```
2. **At the end of the main script**, every queued frame's *name* is stamped with a marker
   (`__NEEDS_CENTER_ALIGN__` / `__NEEDS_BOTTOM_ALIGN__`) — this survives into the saved document,
   unlike an in-memory selection which doesn't survive the script exiting:
   ```js
   for (var vci = 0; vci < _vAlignCenterFrames.length; vci++) {
       var vcFrame = _vAlignCenterFrames[vci];
       if (isValid(vcFrame)) vcFrame.name = (vcFrame.name || "") + "__NEEDS_CENTER_ALIGN__";
   }
   // ...same pattern for _vAlignBottomFrames / __NEEDS_BOTTOM_ALIGN__
   ```
3. **Two tiny standalone companion scripts** are generated (`buildSelectByMarkerScript(marker,
   label)` in `ui.html`) and bundled into the export ZIP as
   `02-select-center-align.jsx` / `03-select-bottom-align.jsx`. Each one is run *separately, after
   the main script has fully exited* — when Illustrator's UI is genuinely free of any modal alert.
   They: find every text frame whose name contains the marker → unlock/unhide it and its ancestor
   chain → select them all → zoom the view → tell the user exactly what to do next.

### The selection-count bug (fixed alongside the numbering)

The alert originally reported `matches.length` (how many tagged frames were *found*), but
`matches[j].selected = true` was wrapped in a swallowing `try/catch` — a frame on a locked or hidden
layer would silently fail to select while still being counted. The dialog's number and the actual
highlighted selection on canvas disagreed. Fixed by unlocking/unhiding each matched frame *and its
locked/hidden ancestor chain* before selecting, then reporting the **real post-selection count**
instead of the attempted one:

```js
app.selection = null;
for (var j = 0; j < matches.length; j++) {
    try {
        var mItem = matches[j];
        try { mItem.locked = false; } catch(eUnlock) {}
        try { mItem.hidden = false; } catch(eUnhide) {}
        var mAnc = mItem.parent, mDepth = 0;
        while (mAnc && mDepth < 20) {
            try { if (mAnc.locked) mAnc.locked = false; } catch(eAncLock) {}
            try { if (mAnc.hidden) mAnc.hidden = false; } catch(eAncHide) {}
            try { mAnc = mAnc.parent; } catch(eAncWalk) { break; }
            mDepth++;
        }
        mItem.selected = true;
    } catch(e) {}
}
try { app.executeMenuCommand("fitall"); } catch(e) {}
var actuallySelected = 0;
try { actuallySelected = app.activeDocument.selection.length; } catch(eCount) {}
alert(actuallySelected + " " + label + " frame(s) selected — the view has zoomed out so you can " +
      "see them highlighted on canvas...");
```

The `fitall` view-recenter was added in the same pass — a purely non-destructive, view-only
`executeMenuCommand` call (the same established pattern used elsewhere for `doc-color-cmyk` and
`expand`), so the user doesn't have to hunt the Layers panel to see what got selected.

### Why the numbered filenames (`01-`/`02-`/`03-`)

Before the rename, the three exported scripts had no inherent ordering signal in their names, and
users had no way to tell from the file list alone that `02`/`03` were *conditional* follow-ups to
`01`, not three independent scripts to run in any order. Renaming to
`01-finish-in-illustrator.jsx`, `02-select-center-align.jsx`,
`03-select-bottom-align.jsx` makes the intended order self-evident from the ZIP contents alone — no
separate instructions needed to establish sequence. The main script's summary alert also explicitly
names which of `02`/`03` (if either) the user actually needs to run, since most decks need neither.

---

## Consolidated Do-Not-Do (this area specifically)

1. Don't try to force Illustrator's Area Type vertical-alignment to visually apply via a replayed
   Action Manager action — it's not reliable across installs. This was tried and removed.
2. Don't pre-select frames and pause the main script with an `alert()` expecting the user to act on
   the selection before the script continues — `alert()` is application-modal and blocks the exact
   UI interaction you're asking for.
3. Don't report a "matched" count as if it were a "selected" count — verify the actual
   post-selection count, especially when items can be on locked/hidden layers.
4. Don't skip unlocking/unhiding a matched item's *ancestor chain*, not just the item itself — a
   locked/hidden parent group prevents child selection even if the child itself is unlocked.
