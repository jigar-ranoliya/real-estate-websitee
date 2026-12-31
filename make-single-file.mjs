// Packs the whole site into one HTML file that opens with a double-click.
import { build } from 'vite';
import fs from 'node:fs';
const res = await build({ logLevel: 'warn', build: { write: false, assetsInlineLimit: 1e8, chunkSizeWarningLimit: 5000, modulePreload: false } });
const out = res.output, html = out.find((o) => o.fileName === 'index.html').source.toString();
const js = out.filter((o) => o.type === 'chunk'), css = out.filter((o) => o.fileName.endsWith('.css'));
if (js.length !== 1) throw new Error('Expected one script, got ' + js.length);
const page = html
  .replace(/\s*<script type="module"[^>]*><\/script>/, '')
  .replace(/\s*<link rel="stylesheet"[^>]*>/g, '')
  .replace('</head>', () => `<style>${css.map((c) => c.source).join('\n')}</style>\n</head>`)
  .replace('</body>', () => `<script type="module">${js[0].code.replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
fs.writeFileSync('Ranoliya Website.html', page);
console.log('Ranoliya Website.html', (page.length / 1e6).toFixed(2) + ' MB');
