import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');

const tempDir = path.join(projectRoot, 'octos-package');
const distDir = path.join(projectRoot, 'dist');
const wallpaperDir = path.join(tempDir, 'wallpaper-board');
const outputZip = path.join(projectRoot, 'wallpaper-board-dashboard.zip');

// Clean up if exists
if (fs.existsSync(tempDir)) {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

// Create directory structure
fs.mkdirSync(wallpaperDir, { recursive: true });

// Copy dist folder contents
const copyDir = (src, dest) => {
  if (!fs.existsSync(src)) {
    console.error(`Source directory not found: ${src}`);
    process.exit(1);
  }
  
  fs.readdirSync(src).forEach(file => {
    const srcFile = path.join(src, file);
    const destFile = path.join(dest, file);
    
    if (fs.statSync(srcFile).isDirectory()) {
      fs.mkdirSync(destFile, { recursive: true });
      copyDir(srcFile, destFile);
    } else {
      fs.copyFileSync(srcFile, destFile);
    }
  });
};

copyDir(distDir, wallpaperDir);

// Copy config files
const configFiles = ['manifest.json', 'config.json'];
configFiles.forEach(file => {
  const src = path.join(projectRoot, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(wallpaperDir, file));
  }
});

// Create zip using PowerShell
try {
  const psCommand = `Compress-Archive -Path '${wallpaperDir}' -DestinationPath '${outputZip}' -Force`;
  execSync(`powershell -Command "${psCommand}"`, { stdio: 'pipe' });
  
  const size = (fs.statSync(outputZip).size / 1024).toFixed(2);
  
  console.log('\n════════════════════════════════════════════════════════════════');
  console.log('✅ Wallpaper Package Created Successfully!');
  console.log('════════════════════════════════════════════════════════════════\n');
  console.log('📦 Package Location:');
  console.log(`   ${outputZip}\n`);
  console.log(`📊 Package Size: ${size} KB\n`);
  console.log('🚀 To Use in Octos:');
  console.log('   1. Open Octos app');
  console.log('   2. Click "Add mod from .zip file"');
  console.log(`   3. Select: ${outputZip}`);
  console.log('   4. The wallpaper will be installed and ready to use!\n');
  console.log('✨ You can then set it as your wallpaper from the list.\n');
  console.log('════════════════════════════════════════════════════════════════\n');
  
  // Clean up
  fs.rmSync(tempDir, { recursive: true, force: true });
  console.log('✓ Cleaned up temporary files');
} catch (err) {
  console.error('Error creating zip:', err.message);
  process.exit(1);
}
