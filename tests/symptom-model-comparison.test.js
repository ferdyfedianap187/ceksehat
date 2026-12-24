const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const SymptomTextModel = require('../experiments/symptom-text-model');

const root = path.resolve(__dirname, '..');
const lines = fs.readFileSync(path.join(__dirname, 'data/symptom-examples.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
const corpus = lines.map(line => {
    const [text, positive, negative, split, sourceType, note] = line.split(',');
    return {
        text,
        positive: positive ? positive.split('|').filter(Boolean) : [],
        negative: negative ? negative.split('|').filter(Boolean) : [],
        split,
        sourceType,
        note
    };
});
const trainRows = corpus.filter(row => row.split === 'train');
const testRows = corpus.filter(row => row.split === 'test');

const context = vm.createContext({});
for (const file of ['js/data/features.js', 'js/core/text-extraction.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
const featureKeys = vm.runInContext('SYMPTOM_FEATURES.map(feature => feature.key)', context);

function tokenSet(text) {
    return new Set((text.toLowerCase().match(/[a-z0-9]+/g) || []));
}

function jaccard(left, right) {
    const a = tokenSet(left);
    const b = tokenSet(right);
    const intersection = [...a].filter(token => b.has(token)).length;
    return intersection / (a.size + b.size - intersection || 1);
}

let closestPair = { score: 0, train: '', test: '' };
for (const test of testRows) for (const train of trainRows) {
    const score = jaccard(test.text, train.text);
    if (score > closestPair.score) closestPair = { score, train: train.text, test: test.text };
}
assert.ok(closestPair.score < 0.6, `contoh latihan dan uji terlalu mirip (${closestPair.score.toFixed(2)}): "${closestPair.train}" / "${closestPair.test}"`);
assert.ok(corpus.every(row => row.sourceType === 'simulasi'));
assert.ok(corpus.every(row => [...row.positive, ...row.negative].every(key => featureKeys.includes(key))));
assert.ok(testRows.length > 0 && trainRows.length > 0);

const model = SymptomTextModel.train(trainRows, featureKeys);
const results = testRows.map(row => {
    const ruleResult = context.extractSymptomsWithNegation(row.text);
    const modelResult = SymptomTextModel.predict(row.text, model);
    return {
        row,
        rules: { positive: [...ruleResult.positives], negative: [...ruleResult.negatives] },
        model: { positive: modelResult.positive, negative: modelResult.negative }
    };
});

function summarize(name, predictedKey) {
    let truePositive = 0;
    let falsePositive = 0;
    let falseNegative = 0;
    let exactRows = 0;
    let correctNegative = 0;
    let totalNegative = 0;
    let correctUnknown = 0;
    let totalUnknown = 0;
    const errors = [];

    for (const result of results) {
        const expected = result.row;
        const predicted = result[predictedKey];
        const expectedPositive = new Set(expected.positive);
        const expectedNegative = new Set(expected.negative);
        const predictedPositive = new Set(predicted.positive);
        const predictedNegative = new Set(predicted.negative);
        for (const key of expectedPositive) predictedPositive.has(key) ? truePositive++ : falseNegative++;
        for (const key of predictedPositive) if (!expectedPositive.has(key)) falsePositive++;
        for (const key of expectedNegative) {
            totalNegative++;
            if (predictedNegative.has(key) && !predictedPositive.has(key)) correctNegative++;
        }
        const exact = expected.positive.length === predicted.positive.length
            && expected.positive.every(key => predictedPositive.has(key))
            && expected.negative.length === predicted.negative.length
            && expected.negative.every(key => predictedNegative.has(key));
        if (exact) exactRows++;
        if (expected.positive.length === 0 && expected.negative.length === 0) {
            totalUnknown++;
            if (predicted.positive.length === 0 && predicted.negative.length === 0) correctUnknown++;
        }
        if (!exact) errors.push(`${expected.text}: harapan +[${expected.positive}] -[${expected.negative}], hasil +[${predicted.positive}] -[${predicted.negative}]`);
    }

    const precision = truePositive + falsePositive ? truePositive / (truePositive + falsePositive) : 1;
    const recall = truePositive + falseNegative ? truePositive / (truePositive + falseNegative) : 1;
    const f1 = precision + recall ? 2 * precision * recall / (precision + recall) : 0;
    return { name, exactRows, truePositive, falsePositive, falseNegative, precision, recall, f1, correctNegative, totalNegative, correctUnknown, totalUnknown, errors };
}

const ruleSummary = summarize('Aturan lama', 'rules');
const modelSummary = summarize('Naive Bayes teks', 'model');
console.log(`DATA: ${trainRows.length} latihan, ${testRows.length} uji, ${featureKeys.length} label gejala. Kemiripan kata tertinggi train/uji: ${(closestPair.score * 100).toFixed(0)}% ("${closestPair.train}" / "${closestPair.test}").`);
for (const summary of [ruleSummary, modelSummary]) {
    console.log(`${summary.name}: kalimat tepat ${summary.exactRows}/${testRows.length}; precision ${(summary.precision * 100).toFixed(1)}%, recall ${(summary.recall * 100).toFixed(1)}%, F1 ${(summary.f1 * 100).toFixed(1)}%; label negatif benar ${summary.correctNegative}/${summary.totalNegative}; kalimat kosong benar ${summary.correctUnknown}/${summary.totalUnknown}.`);
}
console.log('KESALAHAN Naive Bayes TEKS:');
if (modelSummary.errors.length === 0) console.log('- Tidak ada.');
else modelSummary.errors.forEach(error => console.log(`- ${error}`));

assert.equal(model.rows, trainRows.length);
assert.equal(results.length, testRows.length);
