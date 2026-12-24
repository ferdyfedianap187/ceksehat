const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({});
for (const file of ['js/data/features.js', 'js/core/naive-bayes.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}
vm.runInContext(fs.readFileSync(path.join(root, 'js/data/training-data.js'), 'utf8'), context);
const rows = Array.from(vm.runInContext('TRAINING_DATASET', context));
context.getFeatureLabel = () => '';

let correct = 0;
const perCondition = new Map();
rows.forEach((heldOut, index) => {
    context.TRAINING_FOLD = rows.filter((_, rowIndex) => rowIndex !== index);
    vm.runInContext('NB_MODEL = trainNaiveBayes(TRAINING_FOLD)', context);
    const positive = new Set(Object.keys(heldOut).filter(key => key !== 'id' && key !== 'diagnosis' && heldOut[key] === 1));
    const negative = new Set(Object.keys(heldOut).filter(key => key !== 'id' && key !== 'diagnosis' && heldOut[key] === 0));
    context.POSITIVE = positive;
    context.NEGATIVE = negative;
    const prediction = vm.runInContext('predictNaiveBayes(POSITIVE, NEGATIVE)', context)[0].diagnosis;
    const stats = perCondition.get(heldOut.diagnosis) || { total: 0, correct: 0 };
    stats.total++;
    if (prediction === heldOut.diagnosis) { correct++; stats.correct++; }
    perCondition.set(heldOut.diagnosis, stats);
});
console.log(`LEAVE-ONE-OUT: ${correct}/${rows.length} benar (${(100 * correct / rows.length).toFixed(1)}%).`);
for (const [condition, score] of perCondition) console.log(`- ${condition}: ${score.correct}/${score.total}`);
console.log('Catatan: semua lipatan memakai 47 baris untuk melatih dan 1 baris yang ditahan untuk uji. Data simulasi dibuat oleh tim proyek yang sama.');
assert.equal(rows.length, 48);
