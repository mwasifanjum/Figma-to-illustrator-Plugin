# Research: Automating Middle Eastern & South Asian Composer in Adobe Illustrator

This document outlines the various methods attempted to programmatically enable the **Middle Eastern & South Asian Every-line Composer** via ExtendScript (JSX), all of which were found to be unsupported by the current Adobe Illustrator API.

## Goal
Achieve 1:1 visual fidelity for complex scripts (Bangla, Arabic) by automatically switching the paragraph composer engine from "Adobe Every-line" to "Middle Eastern & South Asian Every-line" to ensure correct glyph shaping and ligatures.

---

## Method 1: Direct Paragraph Attribute Override
**The Approach:** Attempting to set the `composer` property directly on a paragraph or text frame using internal string names.
```javascript
paragraph.paragraphAttributes.composer = "Adobe Middle Eastern Every-line Composer";
```
**Results:**
- **FAILED.** The `composer` property in Illustrator's ExtendScript DOM is effectively read-only for switching between different engine types (e.g., Adobe vs. Middle Eastern).
- Assignments fail silently without throwing an error, but the value does not change.

---

## Method 2: Paragraph Style Registry
**The Approach:** Creating formal `ParagraphStyles` with the composer pre-defined and applying them to the text frames.
```javascript
var ps = doc.paragraphStyles.add("ME Style");
ps.paragraphAttributes.composer = "Adobe Middle Eastern Every-line Composer";
ps.applyTo(paragraph, false);
```
**Results:**
- **FAILED (Functional):** Like Method 1, the style definition itself cannot store the composer engine type.
- **FAILED (Visual):** Creating a new Paragraph Style via API auto-initializes it with the document's default character attributes (usually Black 100% fill). Applying the style, even with `clearingOverrides=false`, often forced the text to turn black, destroying the original Figma colors.

---

## Method 3: Internal String Cascade & Verification
**The Approach:** Trying multiple internal string variants (e.g., "Adobe World-Ready Paragraph Composer", "Adobe MiddleEastern EverylineComposer") and reading back the value to verify if any stuck.
**Results:**
- **FAILED.** None of the known internal strings across different Illustrator versions (CC 2018–2024) were accepted by the property setter.

---

## Method 4: Boolean `everyLineComposer` Toggle
**The Approach:** Using the boolean property `paragraphAttributes.everyLineComposer = true`.
**Results:**
- **FAILED.** This property only toggles between **Single-line** and **Every-line** within the *currently active* engine. It cannot switch the engine itself from the Adobe standard engine to the Middle Eastern engine.

---

## Method 5: `executeMenuCommand()`
**The Approach:** Using internal menu command strings to simulate a user clicking the menu item.
**Results:**
- **FAILED.** Research confirmed that flyout menu items in panels (like the Paragraph panel menu) are not exposed as static command strings for `executeMenuCommand`.

---

## Final Implementation: Assisted Manual Workflow
Due to these confirmed API limitations, the plugin now uses an **Assisted Manual Workflow**:
1. **Detection:** The script scans all text frames for Unicode ranges belonging to complex scripts (Bangla, Arabic, Devanagari, etc.).
2. **Pre-Selection:** All identified frames are automatically added to the active selection (`app.selection`) at the end of the script.
3. **Instruction:** A clear alert is shown to the user with the exact 3-click path:
   - Go to **Paragraph Panel**
   - Click **Hamburger Menu**
   - Select **Middle Eastern & South Asian Every-line Composer**

This remains the only non-destructive way to ensure correct typography without breaking text colors or layout precision.
