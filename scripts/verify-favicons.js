const fs = require('fs');
const path = require('path');

const faviconFiles = [
  'favicon-16x16.png',
  'favicon-32x32.png',
  'favicon-48x48.png',
  'icon-192x192.png',
  'icon-512x512.png',
  'sound-icon.svg'
];

const publicDir = path.join(__dirname, '../public');

console.log('Checking for favicon files...');

let allFilesExist = true;

for (const file of faviconFiles) {
  const filePath = path.join(publicDir, file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    console.log(`✓ ${file} - ${stats.size} bytes`);
  } else {
    console.log(`✗ ${file} - NOT FOUND`);
    allFilesExist = false;
  }
}

if (allFilesExist) {
  console.log('\n✅ All favicon files are present!');
} else {
  console.log('\n❌ Some favicon files are missing!');
  process.exit(1);
}