//this is a shitty script created by an AI, but if it works, it works.
const fs = require('fs');
const path = require('path');

let html = fs.readFileSync('index.html', 'utf8');

// Function to inline assets referenced inside CSS (like url('font.ttf'))
function inlineCssAssets(cssContent, baseDir) {
  return cssContent.replace(/url\((['"]?)([^'"]+)\1\)/gi, (match, quote, assetPath) => {
    if (assetPath.startsWith('http') || assetPath.startsWith('data:')) return match;

    try {
      const absoluteAssetPath = path.resolve(baseDir, assetPath);
      const ext = path.extname(absoluteAssetPath).toLowerCase();

      let mimeType = 'application/octet-stream';
      if (ext === '.ttf') mimeType = 'font/ttf';
      else if (ext === '.woff') mimeType = 'font/woff';
      else if (ext === '.woff2') mimeType = 'font/woff2';
      else if (ext === '.png') mimeType = 'image/png';
      else if (ext === '.jpg' || ext === '.jpeg') mimeType = 'image/jpeg';
      else if (ext === '.svg') mimeType = 'image/svg+xml';

      const fileBuffer = fs.readFileSync(absoluteAssetPath);
      const base64Data = fileBuffer.toString('base64');
      return `url('data:${mimeType};charset=utf-8;base64,${base64Data}')`;
    } catch (err) {
      console.error(`Could not resolve asset: ${assetPath}`);
      return match;
    }
  });
}

// 1. Process inline <style> blocks already in index.html
html = html.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (match, cssContent) => {
  const updatedCss = inlineCssAssets(cssContent, __dirname);
  return `<style>\n${updatedCss}\n</style>`;
});

// 2. Process linked CSS files
html = html.replace(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["'][^>]*>/gi, (match, href) => {
  try {
    const cssPath = path.resolve(__dirname, href);
    let cssContent = fs.readFileSync(cssPath, 'utf8');
    cssContent = inlineCssAssets(cssContent, path.dirname(cssPath));
    return `<style>\n${cssContent}\n</style>`;
  } catch (err) {
    console.error(`Could not read CSS file: ${href}`);
    return match;
  }
});

// 3. Process linked JS files
html = html.replace(/<script[^>]+src=["']([^"']+)["'][^>]*><\/script>/gi, (match, src) => {
  try {
    const jsPath = path.resolve(__dirname, src);
    const jsContent = fs.readFileSync(jsPath, 'utf8');
    return `<script>\n${jsContent}\n</script>`;
  } catch (err) {
    console.error(`Could not read JS file: ${src}`);
    return match;
  }
});

fs.writeFileSync('bundle.html', html);
console.log('Successfully generated bundle.html with embedded .ttf font!');