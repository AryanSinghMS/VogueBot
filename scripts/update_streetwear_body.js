import fs from 'fs';
import path from 'path';

const catPath = path.resolve('src/data/fashionCatalog.js');
let cat = fs.readFileSync(catPath, 'utf8');

cat = cat.replace(
  /("id":\s*"look_streetwear_90s"[\s\S]*?"body_types":\s*\[)([\s\S]*?)(\])/,
  (m, p1, p2, p3) => {
    if (p2.includes('Inverted Triangle')) return m;
    return p1 + p2.trimEnd() + ',\n      "Inverted Triangle"\n    ' + p3;
  }
);
fs.writeFileSync(catPath, cat, 'utf8');

const rawPath = path.resolve('raw_data/prepared_outfits_dataset.json');
if (fs.existsSync(rawPath)) {
  const d = JSON.parse(fs.readFileSync(rawPath, 'utf8'));
  d.forEach(item => {
    if (item.id === 'look_streetwear_90s') {
      if (!item.body_types) item.body_types = [];
      if (!item.body_types.includes('Inverted Triangle')) {
        item.body_types.push('Inverted Triangle');
      }
    }
  });
  fs.writeFileSync(rawPath, JSON.stringify(d, null, 2), 'utf8');
}

console.log('✅ Updated look_streetwear_90s body types!');

