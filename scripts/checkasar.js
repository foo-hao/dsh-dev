const fs = require('fs');
const p = '/Applications/DSH Desktop.app/Contents/Resources/app.asar/node_modules/@deepseek-ai/dsh-client-ui-model-selection/lib/client.js';
try {
  const s = fs.readFileSync(p, 'utf8');
  const lines = s.split('\n');
  console.log('ASAR READ OK, lines=' + lines.length + ', line234len=' + (lines[233]||'').length);
} catch (e) {
  console.log('ASAR READ FAIL: ' + e.message);
}
