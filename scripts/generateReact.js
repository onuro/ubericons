const fs = require('fs');
const path = require('path');
const { getFreeIcons, parseSvg, toPascalCase, ensureDir } = require('./utils');

const PACKAGE_DIR = path.join(__dirname, '..', 'packages', 'uber-icons-react');
const DIST_DIR = path.join(PACKAGE_DIR, 'dist');
const ESM_DIR = path.join(DIST_DIR, 'esm');
const CJS_DIR = path.join(DIST_DIR, 'cjs');

/**
 * Generate React component from SVG
 */
function generateReactComponent(iconData) {
  const { componentName, viewBox, content } = iconData;

  // Convert SVG attributes to React format
  const reactContent = content
    .replace(/stroke-width=/g, 'strokeWidth=')
    .replace(/stroke-linecap=/g, 'strokeLinecap=')
    .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/fill-rule=/g, 'fillRule=')
    .replace(/clip-rule=/g, 'clipRule=')
    .replace(/stroke-miterlimit=/g, 'strokeMiterlimit=')
    .replace(/stroke-dasharray=/g, 'strokeDasharray=')
    .replace(/stroke-dashoffset=/g, 'strokeDashoffset=')
    .replace(/stroke="currentColor"/g, 'stroke={color}')
    .replace(/stroke="#000000"/g, 'stroke={color}')
    .replace(/stroke="#000"/g, 'stroke={color}')
    .replace(/fill="currentColor"/g, 'fill={color}')
    .replace(/strokeWidth="([^"]+)"/g, 'strokeWidth={strokeWidth}');

  return `import React from 'react';

const ${componentName} = ({
  size = 24,
  color = 'currentColor',
  strokeWidth = 1.7,
  className = '',
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="${viewBox}"
    fill="none"
    className={className}
    {...props}
  >
    ${reactContent}
  </svg>
);

${componentName}.displayName = '${componentName}';

export default ${componentName};
`;
}

/**
 * Generate ESM component file
 */
function generateEsmComponent(iconData) {
  return generateReactComponent(iconData);
}

/**
 * Generate CJS component file
 */
function generateCjsComponent(iconData) {
  const { componentName, viewBox, content } = iconData;

  const reactContent = content
    .replace(/stroke-width=/g, 'strokeWidth=')
    .replace(/stroke-linecap=/g, 'strokeLinecap=')
    .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/fill-rule=/g, 'fillRule=')
    .replace(/clip-rule=/g, 'clipRule=')
    .replace(/stroke-miterlimit=/g, 'strokeMiterlimit=')
    .replace(/stroke-dasharray=/g, 'strokeDasharray=')
    .replace(/stroke-dashoffset=/g, 'strokeDashoffset=')
    .replace(/stroke="currentColor"/g, 'stroke={color}')
    .replace(/stroke="#000000"/g, 'stroke={color}')
    .replace(/stroke="#000"/g, 'stroke={color}')
    .replace(/fill="currentColor"/g, 'fill={color}')
    .replace(/strokeWidth="([^"]+)"/g, 'strokeWidth={strokeWidth}');

  return `"use strict";
const React = require('react');

const ${componentName} = ({
  size = 24,
  color = 'currentColor',
  strokeWidth = 1.7,
  className = '',
  ...props
}) => (
  React.createElement('svg', {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "${viewBox}",
    fill: "none",
    className: className,
    ...props
  }, \`${reactContent.replace(/`/g, '\\`')}\`)
);

${componentName}.displayName = '${componentName}';

module.exports = ${componentName};
module.exports.default = ${componentName};
`;
}

/**
 * Main build function
 */
async function build() {
  console.log('Building uber-icons-react...');

  // Ensure directories exist
  ensureDir(ESM_DIR);
  ensureDir(CJS_DIR);

  const icons = getFreeIcons();
  const exports = [];
  const cjsExports = [];

  console.log(`Processing ${icons.length} icons...`);

  for (const iconPath of icons) {
    const iconData = parseSvg(iconPath);

    // Generate ESM
    const esmContent = generateEsmComponent(iconData);
    fs.writeFileSync(
      path.join(ESM_DIR, `${iconData.componentName}.js`),
      esmContent
    );

    // Generate CJS
    const cjsContent = generateCjsComponent(iconData);
    fs.writeFileSync(
      path.join(CJS_DIR, `${iconData.componentName}.js`),
      cjsContent
    );

    exports.push(`export { default as ${iconData.componentName} } from './${iconData.componentName}.js';`);
    cjsExports.push(`module.exports.${iconData.componentName} = require('./${iconData.componentName}.js');`);
  }

  // Generate ESM index
  fs.writeFileSync(
    path.join(ESM_DIR, 'index.js'),
    exports.join('\n') + '\n'
  );

  // Generate CJS index
  fs.writeFileSync(
    path.join(CJS_DIR, 'index.js'),
    '"use strict";\n' + cjsExports.join('\n') + '\n'
  );

  // Generate TypeScript declarations
  const typeDeclarations = icons.map(iconPath => {
    const iconData = parseSvg(iconPath);
    return `export declare const ${iconData.componentName}: React.FC<IconProps>;`;
  });

  const dtsContent = `import React from 'react';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
  className?: string;
}

${typeDeclarations.join('\n')}
`;

  fs.writeFileSync(path.join(DIST_DIR, 'index.d.ts'), dtsContent);

  console.log(`Built ${icons.length} React components!`);
}

build().catch(console.error);
