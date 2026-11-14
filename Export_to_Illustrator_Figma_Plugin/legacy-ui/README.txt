Legacy panel UIs (not loaded by the plugin; manifest.json points at ../figma-plugin/ui.html).

ui.legacy-v3.1.1.html  The original shipped UI as of v3.1.1 (dark-only, orange/lime per-target accent).
                       Taken from git commit 11bc5c6. Works with the code.js of that commit; the
                       current code.js also still answers it (it just ignores the newer theme messages).
ui.reskin-v1.html      Intermediate modern restyle (rounded cards, Auto/Light/Dark switch) that was
                       superseded by the FramePress-style UI now in figma-plugin/ui.html.

To try one: copy it over figma-plugin/ui.html (keep a copy of the current file first) and reload the plugin.
