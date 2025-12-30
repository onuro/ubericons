const fs = require('fs');
const path = require('path');
const { getFreeIcons, parseSvg, toPascalCase, ensureDir } = require('./utils');

const PACKAGE_DIR = path.join(__dirname, '..', 'packages', 'uber-icons-vue');
const DIST_DIR = path.join(PACKAGE_DIR, 'dist');
const ESM_DIR = path.join(DIST_DIR, 'esm');
const CJS_DIR = path.join(DIST_DIR, 'cjs');

/**
 * Generate Vue component from SVG
 */
function generateVueComponent(iconData) {
  const { componentName, viewBox, content } = iconData;

  // Convert SVG attributes to Vue format (keep kebab-case)
  const vueContent = content
    .replace(/stroke="currentColor"/g, ':stroke="color"')
    .replace(/stroke="#000000"/g, ':stroke="color"')
    .replace(/stroke="#000"/g, ':stroke="color"')
    .replace(/fill="currentColor"/g, ':fill="color"')
    .replace(/strokeWidth="([^"]+)"/g, ':stroke-width="strokeWidth"')
    .replace(/stroke-width="([^"]+)"/g, ':stroke-width="strokeWidth"');

  return `import { defineComponent, h } from 'vue';

export default defineComponent({
  name: '${componentName}',
  props: {
    size: {
      type: [Number, String],
      default: 24
    },
    color: {
      type: String,
      default: 'currentColor'
    },
    strokeWidth: {
      type: [Number, String],
      default: 1.7
    }
  },
  setup(props, { attrs }) {
    return () => h('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      width: props.size,
      height: props.size,
      viewBox: '${viewBox}',
      fill: 'none',
      ...attrs,
      innerHTML: \`${content.replace(/`/g, '\\`').replace(/stroke-width="[^"]+"/g, `:stroke-width="\${props.strokeWidth}"`)}\`
    });
  }
});
`;
}

/**
 * Generate CJS Vue component
 */
function generateCjsVueComponent(iconData) {
  const { componentName, viewBox, content } = iconData;

  return `"use strict";
const vue = require('vue');

module.exports = vue.defineComponent({
  name: '${componentName}',
  props: {
    size: {
      type: [Number, String],
      default: 24
    },
    color: {
      type: String,
      default: 'currentColor'
    },
    strokeWidth: {
      type: [Number, String],
      default: 1.7
    }
  },
  setup(props, { attrs }) {
    return () => vue.h('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      width: props.size,
      height: props.size,
      viewBox: '${viewBox}',
      fill: 'none',
      ...attrs,
      innerHTML: \`${content.replace(/`/g, '\\`').replace(/stroke-width="[^"]+"/g, `:stroke-width="\${props.strokeWidth}"`)}\`
    });
  }
});
`;
}

/**
 * Main build function
 */
async function build() {
  console.log('Building uber-icons-vue...');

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
    const esmContent = generateVueComponent(iconData);
    fs.writeFileSync(
      path.join(ESM_DIR, `${iconData.componentName}.js`),
      esmContent
    );

    // Generate CJS
    const cjsContent = generateCjsVueComponent(iconData);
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
    return `export declare const ${iconData.componentName}: DefineComponent<IconProps>;`;
  });

  const dtsContent = `import { DefineComponent } from 'vue';

export interface IconProps {
  size?: number | string;
  color?: string;
  strokeWidth?: number | string;
}

${typeDeclarations.join('\n')}
`;

  fs.writeFileSync(path.join(DIST_DIR, 'index.d.ts'), dtsContent);

  console.log(`Built ${icons.length} Vue components!`);
}

build().catch(console.error);
