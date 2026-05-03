const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const foldersToCheck = ['src', 'tests'];
const requiredFiles = [
  'src/app.js',
  'src/server.js',
  'src/routes/taskRoutes.js',
  'src/controllers/taskController.js',
  'src/services/taskService.js',
  'src/middleware/errorMiddleware.js',
  'tests/taskRoutes.test.js',
  'Dockerfile',
  'docker-compose.staging.yml',
  'docker-compose.prod.yml',
  'sonar-project.properties',
  'SECURITY_REVIEW.md'
];

function collectJavaScriptFiles(folder) {
  const files = [];
  const entries = fs.readdirSync(folder, { withFileTypes: true });

  entries.forEach((entry) => {
    const fullPath = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJavaScriptFiles(fullPath));
    } else if (entry.name.endsWith('.js')) {
      files.push(fullPath);
    }
  });

  return files;
}

requiredFiles.forEach((file) => {
  if (!fs.existsSync(file)) {
    throw new Error(`Build verification failed. Missing file: ${file}`);
  }
});

const jsFiles = foldersToCheck.flatMap(collectJavaScriptFiles);

jsFiles.forEach((file) => {
  execFileSync('node', ['--check', file], { stdio: 'inherit' });
});

console.log(`Build verification passed. Checked ${jsFiles.length} JavaScript files.`);
