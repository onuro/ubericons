const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const ICONS_DIR = path.join(ROOT_DIR, 'icons');
const FREE_ICONS_DIR = path.join(ICONS_DIR, 'free');
const PRO_ICONS_DIR = path.join(ICONS_DIR, 'pro');

/**
 * Convert kebab-case to PascalCase
 * @param {string} str - kebab-case string
 * @returns {string} PascalCase string
 */
function toPascalCase(str) {
  let result = str
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  // If starts with a number, prefix with "Icon"
  if (/^[0-9]/.test(result)) {
    result = 'Icon' + result;
  }

  return result;
}

/**
 * Convert kebab-case to camelCase
 * @param {string} str - kebab-case string
 * @returns {string} camelCase string
 */
function toCamelCase(str) {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

/**
 * Get all SVG files from a directory
 * @param {string} dir - Directory path
 * @returns {string[]} Array of SVG file paths
 */
function getSvgFiles(dir) {
  return fs.readdirSync(dir)
    .filter(file => file.endsWith('.svg'))
    .map(file => path.join(dir, file));
}

/**
 * Get all free icon files
 * @returns {string[]} Array of free SVG file paths
 */
function getFreeIcons() {
  return getSvgFiles(FREE_ICONS_DIR);
}

/**
 * Get all pro icon files
 * @returns {string[]} Array of pro SVG file paths
 */
function getProIcons() {
  return getSvgFiles(PRO_ICONS_DIR);
}

/**
 * Get all icon files (free + pro)
 * @returns {string[]} Array of all SVG file paths
 */
function getAllIcons() {
  return [...getFreeIcons(), ...getProIcons()];
}

/**
 * Parse SVG file and extract content
 * @param {string} filePath - Path to SVG file
 * @returns {object} Parsed SVG data
 */
function parseSvg(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const fileName = path.basename(filePath, '.svg');
  const componentName = toPascalCase(fileName);

  // Extract viewBox
  const viewBoxMatch = content.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 24 24';

  // Extract inner content (everything inside the svg tag)
  const innerMatch = content.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  const innerContent = innerMatch ? innerMatch[1].trim() : '';

  // Remove desc tag
  const cleanedContent = innerContent.replace(/<desc>[^<]*<\/desc>/g, '').trim();

  // Extract paths and other elements
  const pathsMatch = cleanedContent.match(/<g[^>]*>([\s\S]*)<\/g>/);
  const paths = pathsMatch ? pathsMatch[1].trim() : cleanedContent;

  return {
    fileName,
    componentName,
    viewBox,
    content: paths,
    fullContent: cleanedContent
  };
}

/**
 * Ensure directory exists
 * @param {string} dir - Directory path
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

module.exports = {
  ROOT_DIR,
  ICONS_DIR,
  FREE_ICONS_DIR,
  PRO_ICONS_DIR,
  toPascalCase,
  toCamelCase,
  getSvgFiles,
  getFreeIcons,
  getProIcons,
  getAllIcons,
  parseSvg,
  ensureDir
};
