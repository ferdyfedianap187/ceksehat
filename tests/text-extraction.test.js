const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let passed = 0;
let failed = 0;

function test(name, run) {
    try {
        run();
        passed++;
        console.log(`LULUS: ${name}`);
    } catch (error) {
        failed++;
        console.error(`GAGAL: ${name}`);
        console.error(error);
    }
}

const projectRoot = path.resolve(__dirname, '..');
const context = vm.createContext({});
const featureSource = fs.readFileSync(path.join(projectRoot, 'js/data/features.js'), 'utf8');
const extractionSource = fs.readFileSync(path.join(projectRoot, 'js/core/text-extraction.js'), 'utf8');
vm.runInContext(`${featureSource}\n${extractionSource}`, context);

function readSymptoms(input) {
    const result = context.extractSymptomsWithNegation(input);
    return {
        positive: [...result.positives].sort(),
        negative: [...result.negatives].sort()
    };
}

function readAlertIds(input) {
    return Array.from(context.extractSafetyAlerts(input), alert => alert.id).sort();
}

test('mengenali demam dan batuk dengan akhiran -nya', () => {
    assert.deepEqual(readSymptoms('demamnya tinggi dan batuknya parah'), {
        positive: ['batuk', 'demam'],
        negative: []
    });
});

test('mengenali sakit kepalaku', () => {
    assert.deepEqual(readSymptoms('sakit kepalaku'), {
        positive: ['sakit_kepala'],
        negative: []
    });
});

test('tidak menyamakan darah pada BAB dengan batuk berdahak', () => {
    assert.deepEqual(readSymptoms('bab berdarah'), { positive: [], negative: [] });
    assert.deepEqual(readAlertIds('bab berdarah'), ['bleeding']);
});

test('mimisan dan gusi berdarah memunculkan peringatan tanpa menambah Batuk', () => {
    assert.deepEqual(readSymptoms('mimisan dan gusi berdarah'), { positive: [], negative: [] });
    assert.deepEqual(readAlertIds('mimisan dan gusi berdarah'), ['bleeding']);
});

test('kata napas tanpa keluhan sesak tidak dianggap sesak napas', () => {
    assert.deepEqual(readSymptoms('napas saya bau'), { positive: [], negative: [] });
    assert.deepEqual(readAlertIds('napas saya bau'), []);
});

test('cuaca panas tidak dianggap demam', () => {
    assert.deepEqual(readSymptoms('cuaca panas'), { positive: [], negative: [] });
});

test('batuk berdahak tetap dikenali, tetapi batuk berdarah juga memicu peringatan', () => {
    assert.deepEqual(readSymptoms('saya batuk berdahak'), {
        positive: ['batuk'],
        negative: []
    });
    assert.deepEqual(readSymptoms('saya batuk berdarah'), {
        positive: ['batuk'],
        negative: []
    });
    assert.deepEqual(readAlertIds('saya batuk berdarah'), ['bleeding']);
});

test('sesak napas dikenali dan mendapat peringatan', () => {
    assert.deepEqual(readSymptoms('saya sesak napas'), {
        positive: ['sesak_napas'],
        negative: []
    });
    assert.deepEqual(readAlertIds('saya sesak napas'), ['breathing_difficulty']);
});

test('kata sesak napas yang disangkal tidak memicu peringatan', () => {
    assert.deepEqual(readSymptoms('saya tidak sesak napas'), {
        positive: [],
        negative: ['sesak_napas']
    });
    assert.deepEqual(readAlertIds('saya tidak sesak napas'), []);
});

test('tanda perdarahan yang disangkal tidak memicu peringatan', () => {
    assert.deepEqual(readAlertIds('saya tidak mimisan'), []);
    assert.deepEqual(readAlertIds('saya tidak ada darah di tinja'), []);
});

test('peringatan tetap muncul untuk tanda positif setelah kata pembalik', () => {
    assert.deepEqual(readAlertIds('saya tidak mimisan tapi gusi berdarah'), ['bleeding']);
});

test('negasi lama tetap bekerja', () => {
    assert.deepEqual(readSymptoms('saya demam dan batuk tapi tidak flu'), {
        positive: ['batuk', 'demam'],
        negative: ['flu']
    });
    assert.deepEqual(readSymptoms('tidak batuk dan pilek, cuma pusing'), {
        positive: ['sakit_kepala'],
        negative: ['batuk', 'flu']
    });
    assert.deepEqual(readSymptoms('saya tidak merasakan demam sama sekali'), {
        positive: [],
        negative: ['demam']
    });
});

test('typo ringan yang sebelumnya didukung tetap dikenali', () => {
    assert.deepEqual(readSymptoms('saya demm, btuk, dan pusng'), {
        positive: ['batuk', 'demam', 'sakit_kepala'],
        negative: []
    });
});

test('mengenali ungkapan sehari-hari untuk beberapa keluhan', () => {
    assert.deepEqual(readSymptoms('badan saya panas dingin dan hidung lagi mampet'), {
        positive: ['demam', 'flu'],
        negative: []
    });
    assert.deepEqual(readSymptoms('kepala rasanya cenat cenut, perut juga mules'), {
        positive: ['nyeri_perut', 'sakit_kepala'],
        negative: []
    });
    assert.deepEqual(readSymptoms('saya ngos-ngosan dan badan terasa loyo'), {
        positive: ['lemas', 'sesak_napas'],
        negative: []
    });
});

test('mengenali istilah formal untuk beberapa keluhan', () => {
    assert.deepEqual(readSymptoms('saya mengalami febris dan dispnea'), {
        positive: ['demam', 'sesak_napas'],
        negative: []
    });
    assert.deepEqual(readSymptoms('pasien mengeluh mialgia, nausea, dan rinorea'), {
        positive: ['flu', 'mual_muntah', 'nyeri_otot'],
        negative: []
    });
});

test('kalimat tanpa gejala yang ada dalam daftar tidak menghasilkan gejala', () => {
    assert.deepEqual(readSymptoms('saya khawatir karena besok ada ujian'), {
        positive: [],
        negative: []
    });
});

test('mengenali bagian tubuh yang disebut sebelum keluhannya', () => {
    assert.deepEqual(readSymptoms('kepala aku sakit banget'), {
        positive: ['sakit_kepala'],
        negative: []
    });
    assert.deepEqual(readSymptoms('perut aku nyeri'), {
        positive: ['nyeri_perut'],
        negative: []
    });
    assert.deepEqual(readSymptoms('tenggorokan aku sakit'), {
        positive: ['sakit_tenggorokan'],
        negative: []
    });
});

test('memahami penyangkalan setelah gejala pada contoh percakapan pengguna', () => {
    assert.deepEqual(readSymptoms('kepala aku sakit banget, terus agak demam juga sedikit cuma batuk ngga, pilek juga ngga'), {
        positive: ['demam', 'sakit_kepala'],
        negative: ['batuk', 'flu']
    });
});

test('tidak mengira gejala tidak ada hanya karena keluhannya ringan', () => {
    assert.deepEqual(readSymptoms('batuk tidak parah'), {
        positive: ['batuk'],
        negative: []
    });
});

console.log(`\nRingkasan: ${passed} lulus, ${failed} gagal.`);
if (failed > 0) process.exitCode = 1;
