import fs from 'node:fs';
import path from 'node:path';

const ssrDir = '.output/server/_ssr';
if (!fs.existsSync(ssrDir)) process.exit(0);

const file = fs.readdirSync(ssrDir).find((f) => f.startsWith('createServerFn-') && f.endsWith('.mjs'));
if (!file) process.exit(0);

const full = path.join(ssrDir, file);
let raw = fs.readFileSync(full, 'utf8');
const start = raw.indexOf('//#region \\0rolldown/runtime.js');
const end = raw.indexOf('//#endregion', start);
if (start === -1 || end === -1) process.exit(0);

const hoisted = [
  '//#region \\0rolldown/runtime.js',
  'function __commonJSMin(cb, mod) {',
  '\treturn () => (mod || (cb((mod = { exports: {} }).exports, mod), cb = null), mod.exports);',
  '}',
  'function __copyProps(to, from, except, desc) {',
  '\tif (from && typeof from === "object" || typeof from === "function") {',
  '\t\tfor (var keys = Object.getOwnPropertyNames(from), i = 0, n = keys.length, key; i < n; i++) {',
  '\t\t\tkey = keys[i];',
  '\t\t\tif (!Object.prototype.hasOwnProperty.call(to, key) && key !== except) Object.defineProperty(to, key, {',
  '\t\t\t\tget: ((k) => from[k]).bind(null, key),',
  '\t\t\t\tenumerable: !(desc = Object.getOwnPropertyDescriptor(from, key)) || desc.enumerable',
  '\t\t\t});',
  '\t\t}',
  '\t}',
  '\treturn to;',
  '}',
  'function __toESM(mod, isNodeMode, target) {',
  '\treturn (target = mod != null ? Object.create(Object.getPrototypeOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !Object.prototype.hasOwnProperty.call(mod, "default") ? Object.defineProperty(target, "default", {',
  '\t\tvalue: mod,',
  '\t\tenumerable: true',
  '\t}) : target, mod));',
  '}',
  '',
].join('\n');

raw = raw.slice(0, start) + hoisted + raw.slice(end);
fs.writeFileSync(full, raw, 'utf8');
console.log('Patched Rolldown runtime helpers in', full);
