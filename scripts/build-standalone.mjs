import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outFile = path.join(rootDir, 'learning-demand-targets-standalone.html');

function escapeInlineScript(code) {
  return code.replace(/<\/script>/gi, '<\\/script>');
}

const distHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(distHtmlPath)) {
  throw new Error(`Missing ${distHtmlPath}. Run "npm run build" first.`);
}

let html = fs.readFileSync(distHtmlPath, 'utf8');

// 1. Inline stylesheet(s)
html = html.replace(
  /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi,
  (_match, href) => {
    const cssPath = path.resolve(distDir, href.replace(/^\.\//, ''));
    const css = fs.readFileSync(cssPath, 'utf8');
    return `<style>\n${css.trim()}\n    </style>`;
  }
);

// 2. Extract and inline module script(s)
const moduleScripts = [];
html = html.replace(
  /<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*><\/script>\s*/gi,
  (_match, src) => {
    const jsPath = path.resolve(distDir, src.replace(/^\.\//, ''));
    moduleScripts.push(fs.readFileSync(jsPath, 'utf8'));
    return '';
  }
);

if (moduleScripts.length === 0) {
  throw new Error('Could not find built module script tag in dist/index.html');
}

const inlineAppBlock = `    <script type="module">\n${escapeInlineScript(moduleScripts.join('\n'))}\n    </script>`;
html = html.replace(/<\/body>/i, () => `${inlineAppBlock}\n  </body>`);

fs.writeFileSync(outFile, html, 'utf8');
const sizeKb = (fs.statSync(outFile).size / 1024).toFixed(1);
console.log(`Built standalone bundle: ${outFile} (${sizeKb} KB)`);
