const fs = require('fs');
const f = process.argv[2];
const txt = fs.readFileSync(f, 'utf8');
const lines = txt.split('\n');
const l = lines[233];
const result = {
  totalLines: lines.length,
  line234_len: l.length,
  endsWith_quoteSemi: l.endsWith('";'),
  has_effortSlider: l.includes('effortSlider'),
  has_cellChevron: l.includes('cellChevron'),
  has_newline: l.includes('\n'),
  has_carriage: l.includes('\r'),
  has_backslash: l.includes('\\'),
  last80: l.slice(-80),
  last80_codes: Array.from(l.slice(-40)).map(c => c.charCodeAt(0)),
};
fs.writeFileSync('/Users/zhaoxs/Documents/dsh-do_smth/work/diag.json', JSON.stringify(result, null, 2));
console.log('done');
