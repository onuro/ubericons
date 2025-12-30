const { execSync } = require('child_process');
const path = require('path');

console.log('=== Building Uber Icons ===\n');

// Build React package
console.log('Building React components...');
execSync('node generateReact.js', {
  cwd: __dirname,
  stdio: 'inherit'
});

console.log('\n');

// Build Vue package
console.log('Building Vue components...');
execSync('node generateVue.js', {
  cwd: __dirname,
  stdio: 'inherit'
});

console.log('\n=== Build Complete! ===');
