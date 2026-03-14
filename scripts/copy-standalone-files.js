const fs = require('fs');
const path = require('path');

// Simple script to copy necessary files for standalone build
function copyDir(src, dest) {
  // Create destination directory if it doesn't exist
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function copyStandaloneFiles() {
  console.log('Copying files for standalone build...');
  
  // Define paths
  const publicDir = path.join(__dirname, '..', 'public');
  const staticDir = path.join(__dirname, '..', '.next', 'static');
  const standaloneDir = path.join(__dirname, '..', '.next', 'standalone');
  const standalonePublicDir = path.join(standaloneDir, 'public');
  const standaloneNextDir = path.join(standaloneDir, '.next');
  const standaloneStaticDir = path.join(standaloneNextDir, 'static');
  
  // Check if build exists
  if (!fs.existsSync(standaloneDir)) {
    console.log('Standalone directory not found, creating it...');
    fs.mkdirSync(standaloneDir, { recursive: true });
  }
  
  // Copy public directory
  if (fs.existsSync(publicDir)) {
    console.log('Copying public directory...');
    copyDir(publicDir, standalonePublicDir);
  }
  
  // Copy static directory
  if (fs.existsSync(staticDir)) {
    console.log('Copying static directory...');
    copyDir(staticDir, standaloneStaticDir);
  }
  
  console.log('Standalone files copied successfully!');
}

// Run the function
copyStandaloneFiles();