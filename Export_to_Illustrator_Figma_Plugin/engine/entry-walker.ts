// Plugin-thread half of the vendored FramePress engine. Bundled to an IIFE by build-engine.js and
// spliced into figma-plugin/code.js between the FP-ENGINE markers.
import { buildIDMFromFrames } from '@fp/plugin/idm-builder';
import { importFullRes, readFullRes, getPreviewSize } from '@fp/plugin/fullres';
(globalThis as any).FPEngine = { buildIDMFromFrames, importFullRes, readFullRes, getPreviewSize };
