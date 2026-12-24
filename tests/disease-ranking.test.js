const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { minimumTop1Accuracy } = require('./test-config');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({});
for (const file of ['js/data/features.js', 'js/data/training-data.js', 'js/core/naive-bayes.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}

const features = vm.runInContext('SYMPTOM_FEATURES', context);
const training = vm.runInContext('TRAINING_DATASET', context);
const rows = fs.readFileSync(path.join(__dirname, 'data/disease-ranking.csv'), 'utf8')
    .trim().split(/\r?\n/).slice(1).map(line => {
        const [diagnosis, positive, negative, note] = line.split(',');
        return {
            diagnosis,
            positive: positive.split('|').filter(Boolean),
            negative: negative.split('|').filter(Boolean),
            note
        };
    });

assert.equal(features.length, 16, 'tes ini mengharapkan 16 fitur');
assert.equal(training.length, 48, 'jumlah contoh latihan berubah; evaluasi perlu diperiksa ulang');
assert.equal(rows.length, 24, 'jumlah contoh uji berubah; perbarui laporan');
assert.ok(rows.every(row => row.positive.every(key => features.some(feature => feature.key === key))));
assert.ok(rows.every(row => row.negative.every(key => features.some(feature => feature.key === key))));
const trainingCounts = new Map();
for (const row of training) trainingCounts.set(row.diagnosis, (trainingCounts.get(row.diagnosis) || 0) + 1);
assert.equal(trainingCounts.size, 8, 'jumlah kondisi latihan berubah');
assert.ok([...trainingCounts.values()].every(count => count === 6), 'setiap kondisi latihan harus punya 6 contoh');
const testCounts = new Map();
for (const row of rows) testCounts.set(row.diagnosis, (testCounts.get(row.diagnosis) || 0) + 1);
assert.equal(testCounts.size, 8, 'data uji harus mencakup 8 kondisi');
assert.ok([...testCounts.values()].every(count => count === 3), 'setiap kondisi uji harus punya 3 contoh');
const trainingVectors = new Set(training.map(row => features.map(feature => row[feature.key]).join('')));
assert.ok(rows.every(row => {
    const positives = new Set(row.positive);
    const negatives = new Set(row.negative);
    return !trainingVectors.has(features.map(feature => positives.has(feature.key) ? 1 : negatives.has(feature.key) ? 0 : 0).join(''));
}), 'vektor uji tidak boleh identik dengan contoh latihan');

vm.runInContext('getFeatureLabel = key => SYMPTOM_FEATURES.find(feature => feature.key === key)?.label || key; NB_MODEL = trainNaiveBayes(TRAINING_DATASET)', context);
const predict = vm.runInContext('predictNaiveBayes', context);
const results = rows.map(row => {
    const ranked = predict(new Set(row.positive), new Set(row.negative));
    return { ...row, ranked: Array.from(ranked, item => item.diagnosis) };
});

const top1 = results.filter(row => row.ranked[0] === row.diagnosis).length;
const top3 = results.filter(row => row.ranked.slice(0, 3).includes(row.diagnosis)).length;
const confusion = new Map();
for (const row of results) {
    if (row.ranked[0] !== row.diagnosis) {
        const key = `${row.diagnosis} → ${row.ranked[0]}`;
        confusion.set(key, (confusion.get(key) || 0) + 1);
    }
}

console.log(`HASIL UJI SIMULASI: peringkat pertama ${top1}/${rows.length} (${(100 * top1 / rows.length).toFixed(1)}%); tiga teratas ${top3}/${rows.length} (${(100 * top3 / rows.length).toFixed(1)}%).`);
console.log('Catatan: angka ini hanya berlaku untuk 24 contoh simulasi buatan, bukan akurasi medis. Gejala yang tidak dicantumkan diperlakukan sebagai tidak dipilih dalam input uji.');
console.log('SALAH PERINGKAT PERTAMA:');
if (confusion.size === 0) console.log('- Tidak ada pada kumpulan simulasi ini.');
else for (const [pair, count] of confusion) console.log(`- ${pair}: ${count} contoh`);
console.log('RINCIAN:');
for (const row of results) {
    console.log(`- ${row.diagnosis} | gejala: ${row.positive.join(', ')} | hasil pertama: ${row.ranked[0]} | benar di 3 teratas: ${row.ranked.slice(0, 3).includes(row.diagnosis) ? 'ya' : 'tidak'} (${row.note})`);
}

assert.equal(results.length, 24);
assert.ok(top1 / rows.length >= minimumTop1Accuracy,
    `akurasi peringkat pertama ${(100 * top1 / rows.length).toFixed(1)}% di bawah baseline ${(100 * minimumTop1Accuracy).toFixed(1)}%`);
