// Rebuilds the vendored FramePress Affinity engine and splices it into the plugin.
//   node build-engine.js [path-to-FramePress-repo]
// FramePress (Figma-to-Indesign-and-print) already solved the Affinity import problems this plugin
// kept hitting (layout gaps, text rasterized to PNG), so its scene walker + IDML writer are vendored
// rather than re-derived. The output is committed; this script only needs to run to update it.
const fs = require('fs'), path = require('path');
const FP = path.resolve(process.argv[2] || 'E:/01-Gdrive/Documents/Antigravity/Figma-to-Indesign-and-print');
const esbuild = require(path.join(FP, 'node_modules', 'esbuild'));
const PLUGIN = path.resolve(__dirname, '../figma-plugin');
const alias = { '@fp': path.join(FP, 'src') };
const common = { bundle: true, write: false, minify: true, legalComments: 'none', alias,
  define: { 'process.env.NODE_ENV': '"production"', 'global': 'globalThis' },
  loader: { '.icc': 'binary', '.wasm': 'binary', '.png': 'dataurl', '.svg': 'dataurl' },
  nodePaths: [path.join(FP, 'node_modules')], absWorkingDir: FP, format: 'iife', logLevel: 'warning' };

function splice(file, begin, end, code) {
  let t = fs.readFileSync(file, 'utf8');
  const crlf = t.indexOf('\r\n') >= 0;
  const i = t.indexOf(begin), j = t.indexOf(end, i);
  if (i < 0 || j < 0) throw new Error('markers not found in ' + file);
  let block = begin + '\n' + code.split('</script').join('<\/script') + '\n' + end;
  if (crlf) block = block.split('\r\n').join('\n').split('\n').join('\r\n');
  fs.writeFileSync(file, t.slice(0, i) + block + t.slice(j + end.length));
}

// This plugin's Affinity shadow rules (fpNeedsRaster in code.js), hooked into the walker while bundling.
// FramePress's own files are not changed.
const shadowHook = { name: 'shadow-hook', setup(b) {
  b.onLoad({ filter: /scene-walker\.ts$/ }, (args) => {
    let s = fs.readFileSync(args.path, 'utf8');
    const call = '!!(globalThis as any).fpNeedsRaster?.(node)';
    const swap = (from, to) => {
      if (!s.includes(from)) throw new Error('shadow hook: walker changed, cannot find ' + from);
      s = s.replace(from, to);
    };
    swap("(e.type !== 'DROP_SHADOW' && e.type !== 'INNER_SHADOW')));",
      "(e.type !== 'DROP_SHADOW' && e.type !== 'INNER_SHADOW'))) || " + call + ';');
    swap('if (hasMaskedChild || hasShadowEffectForPdf || blendedGradientInside) {',
      'if (hasMaskedChild || hasShadowEffectForPdf || blendedGradientInside || ' + call + ') {');
    return { contents: s, loader: 'ts' };
  });
} };

(async () => {
  const w = await esbuild.build({ ...common, plugins: [shadowHook], entryPoints: [path.join(__dirname, 'entry-walker.ts')], target: 'es2020' });
  const u = await esbuild.build({ ...common, entryPoints: [path.join(__dirname, 'entry-writer.ts')], target: 'chrome80' });
  const wc = w.outputFiles[0].text, uc = u.outputFiles[0].text;
  fs.writeFileSync(path.join(__dirname, 'dist-walker.js'), wc);
  fs.writeFileSync(path.join(__dirname, 'dist-writer.js'), uc);
  console.log('walker', wc.length, 'writer', uc.length);
  splice(path.join(PLUGIN, 'code.js'), '/* FP-ENGINE:BEGIN */', '/* FP-ENGINE:END */', wc);
  splice(path.join(PLUGIN, 'ui.html'), '<!-- FP-ENGINE:BEGIN --><script>', '</script><!-- FP-ENGINE:END -->', uc);
  console.log('spliced');
})().catch((e) => { console.error(e); process.exit(1); });
