const fs = require('fs');
const path = require('path');

// Let's read toolsCatalog.ts as text and extract arrays or generate clean split files.
const catalogPath = path.join(__dirname, 'src/studio/toolsCatalog.ts');
const content = fs.readFileSync(catalogPath, 'utf8');

console.log('Catalog loaded, length:', content.length);
