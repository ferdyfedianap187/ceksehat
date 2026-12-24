const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/base.css'), 'utf8');
const resultCard = fs.readFileSync(path.join(root, 'js/ui/result-card.js'), 'utf8');

assert.match(html, /id="chatMessages"[^>]*aria-live="polite"/);
assert.match(html, /<label[^>]+for="userInput"[^>]*>Tulis keluhan atau gejala<\/label>/);
assert.match(html, /<noscript>/);
assert.match(css, /:focus-visible\s*\{[^}]*outline:/s);
assert.equal((resultCard.match(/row\.querySelector\('\.result-disease'\)\?\.focus\(\)/g) || []).length, 2,
    'judul kartu hasil biasa maupun hasil belum jelas harus menerima fokus');
console.log('LULUS: area percakapan diumumkan pembaca layar, input berlabel, fokus terlihat, dan hasil menerima fokus.');
