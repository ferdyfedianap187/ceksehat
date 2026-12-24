const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const messages = [];
const timers = [];
const input = { value: 'batuk dan demam' };
const context = vm.createContext({
    window: {},
    addSystemMessage: html => messages.push({ type: 'system', html }),
    addUserMessage: html => messages.push({ type: 'user', html }),
    disableGroup: () => {},
    disableAllFollowUpBtns: () => {},
    updateLiveDashboard: () => {},
    setInputEnabled: () => {},
    document: { getElementById: id => id === 'userInput' ? input : ({ querySelectorAll: () => [], classList: { add: () => {} } }) },
    setTimeout: (...args) => { timers.push(args); return timers.length; }
});
for (const file of [
    'js/data/features.js',
    'js/data/training-data.js',
    'js/core/naive-bayes.js',
    'js/core/text-extraction.js',
    'js/core/state.js',
    'js/core/follow-up.js'
]) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
vm.runInContext('NB_MODEL = trainNaiveBayes(TRAINING_DATASET)', context);

vm.runInContext(`
    state.confirmedSymptoms.clear();
    state.deniedSymptoms.clear();
    state.uncertainSymptoms.clear();
    state.confirmedSymptoms.add('demam');
    state.deniedSymptoms.add('batuk');
    state.uncertainSymptoms.add('flu');
    buildFollowUpQueue();
`, context);
const firstQueue = vm.runInContext('Array.from(state.followUpQueue)', context);
assert.ok(!firstQueue.includes('demam'), 'gejala positif tidak ditanya ulang');
assert.ok(!firstQueue.includes('batuk'), 'gejala negatif tidak ditanya ulang');
assert.ok(!firstQueue.includes('flu'), 'gejala yang tidak diyakini tidak ditanya ulang');

vm.runInContext(`
    state.confirmedSymptoms.clear();
    state.deniedSymptoms.clear();
    state.uncertainSymptoms.clear();
    answerFollowUp('sakit_kepala', 'yes', 'group-yes');
`, context);
assert.equal(vm.runInContext("state.confirmedSymptoms.has('sakit_kepala')", context), true);
assert.equal(vm.runInContext("state.deniedSymptoms.has('sakit_kepala')", context), false);

vm.runInContext(`
    state.confirmedSymptoms.clear();
    state.deniedSymptoms.clear();
    state.uncertainSymptoms.clear();
    answerFollowUp('batuk', 'no', 'group-no');
`, context);
assert.equal(vm.runInContext("state.deniedSymptoms.has('batuk')", context), true);
assert.equal(vm.runInContext("state.confirmedSymptoms.has('batuk')", context), false);

vm.runInContext(`
    state.confirmedSymptoms.clear();
    state.deniedSymptoms.clear();
    state.uncertainSymptoms.clear();
    answerFollowUp('flu', 'unsure', 'group-unsure');
    buildFollowUpQueue();
`, context);
assert.equal(vm.runInContext("state.uncertainSymptoms.has('flu')", context), true);
assert.equal(vm.runInContext("state.confirmedSymptoms.has('flu') || state.deniedSymptoms.has('flu')", context), false);
assert.ok(!vm.runInContext('Array.from(state.followUpQueue).includes("flu")', context));
assert.ok(messages.some(message => /tidak yakin/i.test(message.html)));

vm.runInContext(`
    state.confirmedSymptoms.clear();
    state.deniedSymptoms.clear();
    state.uncertainSymptoms.clear();
    state.safetyAlertActive = false;
    state.followUpQueue = ['demam'];
    answerFollowUp('sesak_napas', 'yes', 'group-safety');
`, context);
assert.equal(vm.runInContext('state.safetyAlertActive', context), true);
assert.equal(vm.runInContext('state.phase', context), 'FINISHED');
assert.equal(vm.runInContext('state.followUpQueue.length', context), 0);
assert.ok(messages.some(message => /role="alert"/.test(message.html)));

vm.runInContext(`
    state.phase = 'FOLLOW_UP';
    state.safetyAlertActive = false;
    state.confirmedSymptoms.clear();
    state.deniedSymptoms.clear();
`, context);
input.value = 'demam';
const timersBeforeBlockedText = timers.length;
vm.runInContext("handleUserSubmit({ preventDefault() {} })", context);
assert.equal(vm.runInContext('state.confirmedSymptoms.size', context), 0);
assert.equal(timers.length, timersBeforeBlockedText, 'teks baru tidak menjadwalkan pertanyaan kedua saat follow-up');
assert.ok(messages.some(message => /jawab pertanyaan lanjutan/.test(message.html)));

vm.runInContext("state.phase = 'INITIAL'; state.safetyAlertActive = false", context);
input.value = 'saya tidak bisa bernapas dan demam';
vm.runInContext("handleUserSubmit({ preventDefault() {} })", context);
assert.equal(vm.runInContext('state.safetyAlertActive', context), true);
assert.equal(vm.runInContext('state.confirmedSymptoms.size', context), 0, 'peringatan menghentikan penambahan gejala sebelum prediksi');
assert.equal(vm.runInContext('state.followUpQueue.length', context), 0);

console.log('LULUS: pertanyaan tidak mengulang gejala positif, negatif, atau yang belum diyakini.');
console.log('LULUS: jawaban ya, tidak, dan tidak yakin disimpan dengan benar.');
console.log('LULUS: teks saat pertanyaan lanjutan tidak membuat antrean kedua, tanda bahaya menghentikan pencatatan dan prediksi.');
