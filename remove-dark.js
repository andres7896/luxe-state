const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

const dirs = ['./components', './app'];

dirs.forEach(dir => {
  if (fs.existsSync(dir)) {
    walkDir(dir, function(filePath) {
      if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
        let content = fs.readFileSync(filePath, 'utf8');
        // Regex to match dark: classes. 
        // e.g. dark:text-white dark:bg-white/5 dark:hover:bg-white/10
        let newContent = content.replace(/dark:[a-zA-Z0-9\-\/\[\]]+/g, '');
        // Clean up any double spaces that might have been left over inside className strings
        newContent = newContent.replace(/  +/g, ' ');
        // Fix trailing spaces before quotes
        newContent = newContent.replace(/ \u0022/g, '\u0022');
        if (content !== newContent) {
          fs.writeFileSync(filePath, newContent, 'utf8');
          console.log('Cleaned:', filePath);
        }
      }
    });
  }
});
