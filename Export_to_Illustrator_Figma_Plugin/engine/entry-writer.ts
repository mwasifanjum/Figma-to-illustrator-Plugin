// UI-thread half of the vendored FramePress engine (IDML writer + helpers). Spliced into ui.html.
import { generateIDML } from '@fp/ui/engine/idml-writer';
import { linkFullResFile } from '@fp/ui/engine/fullres-import';
import { FontResolver } from '@fp/ui/engine/font-resolver';
import { buildExportFileName } from '@fp/core/utils/export-name';
(globalThis as any).FPWriter = { generateIDML, linkFullResFile, FontResolver, buildExportFileName };
