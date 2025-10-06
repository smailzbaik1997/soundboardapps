#!/usr/bin/env node

// Script to optimize the Next.js build for better performance
const fs = require('fs');
const path = require('path');

// Function to recursively find all JavaScript files in a directory
function findJSFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findJSFiles(filePath, fileList);
    } else if (path.extname(file) === '.js' || path.extname(file) === '.css') {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Function to compress JSON files
function compressJSONFiles(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    if (path.extname(file) === '.json') {
      const filePath = path.join(dir, file);
      try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        fs.writeFileSync(filePath, JSON.stringify(data));
        console.log(`Compressed ${filePath}`);
      } catch (error) {
        console.error(`Error compressing ${filePath}:`, error.message);
      }
    }
  });
}

// Main optimization function
function optimizeBuild() {
  console.log('Starting build optimization...');
  
  // Define paths
  const outDir = path.join(__dirname, '..', '.next');
  const staticDir = path.join(outDir, 'static');
  
  // Check if build exists
  if (!fs.existsSync(outDir)) {
    console.error('Build directory not found. Run "npm run build" first.');
    process.exit(1);
  }
  
  // Compress JSON files in static directory
  if (fs.existsSync(staticDir)) {
    console.log('Compressing JSON files...');
    compressJSONFiles(staticDir);
  }
  
  // Find and report on JavaScript/CSS files
  const jsFiles = findJSFiles(outDir);
  let totalSize = 0;
  
  console.log('\nBuild file analysis:');
  jsFiles.forEach(file => {
    try {
      const stats = fs.statSync(file);
      totalSize += stats.size;
      console.log(`${file}: ${(stats.size / 1024).toFixed(2)} KB`);
    } catch (error) {
      console.error(`Error reading ${file}:`, error.message);
    }
  });
  
  console.log(`\nTotal build size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  console.log('Build optimization completed!');
}

// Run optimization
optimizeBuild();