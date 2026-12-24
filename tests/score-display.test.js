const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const dashboardContext = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'js/ui/live-dashboard.js'), 'utf8'), dashboardContext);
const buildView = vm.runInContext('buildLiveProbabilityView', dashboardContext);

const emptyView = buildView([], 0);
assert.equal(emptyView.badge, 'Belum ada hasil');
assert.match(emptyView.html, /Masukkan atau pilih gejala/);
assert.doesNotMatch(emptyView.html, /%/);

const filledView = buildView([
    { diagnosis: 'Contoh A', percentage: 42.3 },
    { diagnosis: 'Contoh B', percentage: 41.9 }
], 1);
assert.equal(filledView.badge, '5 Teratas');
assert.match(filledView.html, /42%/);
assert.match(filledView.html, /42%/);
assert.doesNotMatch(filledView.html, /42\.3%|41\.9%/);
const resultCardSource = fs.readFileSync(path.join(root, 'js/ui/result-card.js'), 'utf8');
assert.match(resultCardSource, /Kecocokan dengan contoh simulasi/);
assert.doesNotMatch(resultCardSource, /Kecocokan Tertinggi/);

const stateContext = vm.createContext({ window: {} });
vm.runInContext(fs.readFileSync(path.join(root, 'js/core/state.js'), 'utf8'), stateContext);
const isUncertain = vm.runInContext('isPredictionUncertain', stateContext);
assert.equal(isUncertain([{ percentage: 50 }, { percentage: 50 }], 0), true);
assert.equal(isUncertain([{ percentage: 50 }, { percentage: 50 }], 1), true);
assert.equal(isUncertain([{ percentage: 50 }, { percentage: 50 }], 2), true);
assert.equal(isUncertain([{ percentage: 42.3 }, { percentage: 41.9 }], 3), true);
assert.equal(isUncertain([{ percentage: 49.9 }, { percentage: 20 }], 3), true);
assert.equal(isUncertain([{ percentage: 65 }, { percentage: 50 }], 3), false);
assert.equal(isUncertain([{ percentage: 60 }, { percentage: 44.9 }], 3), false);

console.log('LULUS: tanpa gejala grafik menampilkan petunjuk dan tidak menampilkan angka.');
console.log('LULUS: setelah ada input skor muncul dengan keterangan yang sesuai.');
console.log('LULUS: hasil belum disimpulkan bila gejala, skor tertinggi, atau jarak skor belum cukup.');
