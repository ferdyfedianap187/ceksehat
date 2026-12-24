const assert = require('node:assert/strict');
const SymptomResponseContract = require('../experiments/symptom-response-contract');

const allowed = ['demam', 'batuk', 'flu', 'sesak_napas'];
const validate = response => SymptomResponseContract.validateSymptomResponse(response, allowed);

const validLabels = validate({
    positive: ['demam'],
    negative: ['batuk'],
    needsClarification: false,
    clarificationQuestion: null
});
assert.equal(validLabels.valid, true);
assert.deepEqual(validLabels.value.positive, ['demam']);
assert.deepEqual(validLabels.value.negative, ['batuk']);

assert.equal(validate({
    positive: ['penyakit_baru'], negative: [], needsClarification: false, clarificationQuestion: null
}).valid, false, 'label di luar daftar harus ditolak');
assert.equal(validate({
    positive: ['demam'], negative: ['demam'], needsClarification: false, clarificationQuestion: null
}).valid, false, 'gejala yang bertentangan harus ditolak');
assert.equal(validate({
    positive: [], negative: [], needsClarification: true, clarificationQuestion: 'Apa yang terasa tidak nyaman?'
}).valid, true, 'input tidak jelas boleh meminta klarifikasi tanpa menebak gejala');
assert.equal(validate({
    positive: [], negative: [], needsClarification: false, clarificationQuestion: null
}).valid, false, 'jawaban kosong tidak boleh dianggap sebagai hasil');
assert.equal(validate({ positive: ['demam'], negative: [], needsClarification: false, clarificationQuestion: null, diagnosis: 'DBD' }).valid, false,
    'jawaban tidak boleh menambahkan diagnosis atau bidang lain');
assert.equal(validate(null).valid, false, 'JSON rusak atau kosong harus ditolak');

console.log('LULUS: label di luar daftar, label ganda, dan bidang tambahan ditolak.');
console.log('LULUS: jawaban ambigu yang kosong dapat meminta klarifikasi tanpa menebak gejala.');
