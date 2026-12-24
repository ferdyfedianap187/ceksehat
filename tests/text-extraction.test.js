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
const featureDefinitions = vm.runInContext('SYMPTOM_FEATURES', context);
const corpusLines = fs.readFileSync(path.join(projectRoot, 'tests/data/symptom-examples.csv'), 'utf8')
    .split(/\r?\n/)
    .filter(Boolean);

function readCorpusRow(line) {
    const [text, positive, negative, split, sourceType, note] = line.split(',');
    return {
        text,
        positive: positive ? positive.split('|').filter(Boolean).sort() : [],
        negative: negative ? negative.split('|').filter(Boolean).sort() : [],
        split,
        sourceType,
        note
    };
}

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

test('peringatan mencakup contoh tanda bahaya yang dilaporkan', () => {
    assert.deepEqual(readAlertIds('saya tidak bisa bernapas'), ['breathing_difficulty']);
    assert.deepEqual(readAlertIds('sesak banget sampai bibir biru'), ['breathing_difficulty']);
    assert.deepEqual(readAlertIds('nyeri dada sebelah kiri'), ['chest_pain']);
    assert.deepEqual(readAlertIds('anak saya kejang dan demam'), ['seizure']);
    assert.deepEqual(readAlertIds('berak ada darahnya'), ['bleeding']);
    assert.deepEqual(readAlertIds('ingin bunuh diri'), ['self_harm']);
    assert.deepEqual(readAlertIds('saya pingsan'), ['fainting']);
    assert.deepEqual(readSymptoms('saya pingsan').positive, []);
});

test('peringatan mengenali variasi napas, pikiran bunuh diri, BAB hitam, dan kejang-kejang', () => {
    for (const phrase of ['sulit napas', 'sulit nafas', 'dada sesak']) assert.deepEqual(readAlertIds(phrase), ['breathing_difficulty']);
    for (const phrase of ['pengin mati', 'pengen mati', 'mau mati', 'ingin mati', 'bunuh diri']) assert.deepEqual(readAlertIds(phrase), ['self_harm']);
    for (const phrase of ['BAB hitam', 'tinja hitam', 'tinja seperti aspal', 'kejang-kejang']) {
        assert.deepEqual(readAlertIds(phrase), [phrase.toLowerCase().includes('kejang') ? 'seizure' : 'bleeding']);
    }
    assert.deepEqual(readAlertIds('tidak ada sesak napas'), []);
});

test('penyangkalan lokal tidak mematikan tanda bahaya lain dalam kalimat', () => {
    assert.deepEqual(readAlertIds('saya tidak sesak, tetapi nyeri dada'), ['chest_pain']);
    assert.deepEqual(readAlertIds('saya tidak ingin bunuh diri'), []);
    assert.deepEqual(readAlertIds('anak saya tidak kejang'), []);
    assert.deepEqual(readAlertIds('bibir saya tidak biru'), []);
});

test('tombol gejala dan tombol tanda bahaya punya jalur peringatan', () => {
    assert.deepEqual(Array.from(context.extractSafetyAlertsFromSymptoms(['sesak_napas']), alert => alert.id), ['breathing_difficulty']);
    assert.deepEqual(Array.from(vm.runInContext('SAFETY_ALERT_BUTTONS', context), button => button.id).sort(), [
        'bleeding', 'breathing_difficulty', 'chest_pain', 'fainting', 'seizure', 'self_harm'
    ]);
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

test('negasi tingkat keparahan tetap mencatat gejala yang dialami', () => {
    for (const phrase of ['demam tidak tinggi', 'demam tidak terlalu tinggi', 'sakit kepala tidak terlalu parah']) {
        assert.ok(readSymptoms(phrase).positive.length > 0, phrase);
        assert.equal(readSymptoms(phrase).negative.length, 0, phrase);
    }
});

test('kata umum dan pusing tanpa konteks tidak memicu gejala', () => {
    for (const phrase of ['makanan terasa hambar', 'lemah lembut', 'ruangan terasa sesak', 'saya pusing melihat jalan berputar']) {
        assert.deepEqual(readSymptoms(phrase), { positive: [], negative: [] }, phrase);
    }
});

test('kasus regresi pengulangan kata, negasi, dan keluhan berlanjut', () => {
    assert.deepEqual(readSymptoms('batuk-batuk dari pagi'), { positive: ['batuk'], negative: [] });
    assert.deepEqual(readSymptoms('mencret-mencret'), { positive: ['diare'], negative: [] });
    assert.deepEqual(readSymptoms('saya tidak batuk dan tidak demam'), { positive: [], negative: ['batuk', 'demam'] });
    assert.deepEqual(readSymptoms('tidak demam tapi pilek'), { positive: ['flu'], negative: ['demam'] });
    assert.deepEqual(readSymptoms('flu tidak kunjung sembuh'), { positive: ['flu'], negative: [] });
});

test('konteks kelompok rentan dikenali tanpa mengubah daftar gejala', () => {
    for (const phrase of ['anak saya umur 3 tahun', 'anak saya di bawah lima tahun', 'balita', 'lansia', 'ibu sedang hamil']) {
        assert.equal(context.hasVulnerableContext(phrase), true, phrase);
    }
    assert.equal(context.hasVulnerableContext('saya umur 30 tahun'), false);
});

test('lama dan perubahan keluhan tidak berubah menjadi gejala tambahan', () => {
    assert.deepEqual(readSymptoms('batuk sudah tiga hari dan makin berat'), {
        positive: ['batuk'],
        negative: []
    });
});

test('kata tidak hanya menyangkal gejala yang benar-benar dimaksud', () => {
    assert.deepEqual(readSymptoms('badan saya tidak enak dan demam'), {
        positive: ['demam'],
        negative: []
    });
    assert.deepEqual(readSymptoms('demam tidak kunjung turun'), {
        positive: ['demam'],
        negative: []
    });
    assert.deepEqual(readSymptoms('saya tidak bisa tidur karena batuk'), {
        positive: ['batuk'],
        negative: []
    });
    assert.deepEqual(readSymptoms('tidak nafsu makan dan mual'), {
        positive: ['mual_muntah'],
        negative: []
    });
    assert.deepEqual(readSymptoms('saya tidak demam'), {
        positive: [],
        negative: ['demam']
    });
    assert.deepEqual(readSymptoms('demam belum turun'), {
        positive: ['demam'],
        negative: []
    });
});

test('data contoh punya label valid dan setiap gejala punya 10 contoh', () => {
    const rows = corpusLines.slice(1).map(readCorpusRow);
    const keys = new Set(featureDefinitions.map(feature => feature.key));
    const counts = new Map(featureDefinitions.map(feature => [feature.key, 0]));
    const trainCounts = new Map(featureDefinitions.map(feature => [feature.key, 0]));
    const testCounts = new Map(featureDefinitions.map(feature => [feature.key, 0]));

    assert.ok(rows.every(row => row.sourceType === 'simulasi'), 'semua contoh harus ditandai sebagai simulasi');
    assert.ok(rows.every(row => row.split === 'train' || row.split === 'test'), 'pemisahan latihan/uji tidak valid');
    rows.forEach(row => {
        row.positive.forEach(key => {
            assert.ok(keys.has(key), `label positif tidak dikenal: ${key}`);
            counts.set(key, counts.get(key) + 1);
            const splitCounts = row.split === 'train' ? trainCounts : testCounts;
            splitCounts.set(key, splitCounts.get(key) + 1);
        });
        row.negative.forEach(key => assert.ok(keys.has(key), `label negatif tidak dikenal: ${key}`));
    });
    counts.forEach((count, key) => {
        assert.ok(count >= 10, `${key} harus memiliki sedikitnya 10 contoh positif`);
        assert.ok(trainCounts.get(key) >= 8, `${key} harus memiliki sedikitnya 8 contoh latihan`);
        assert.ok(testCounts.get(key) >= 2, `${key} harus memiliki sedikitnya 2 contoh uji`);
    });
});

test('aturan cocok dengan seluruh contoh uji yang dipisahkan', () => {
    const testRows = corpusLines.slice(1).map(readCorpusRow).filter(row => row.split === 'test');
    let truePositive = 0;
    let falsePositive = 0;
    let falseNegative = 0;
    let correctRows = 0;
    let negativeLabelsCorrect = 0;
    let negativeLabelsTotal = 0;
    let unknownRows = 0;
    let unknownRowsCorrect = 0;
    const errors = [];

    testRows.forEach(row => {
        const result = context.extractSymptomsWithNegation(row.text);
        const predictedPositive = [...result.positives].sort();
        const predictedNegative = [...result.negatives].sort();
        const positiveMatched = row.positive.length === predictedPositive.length && row.positive.every((key, index) => key === predictedPositive[index]);
        const negativeMatched = row.negative.length === predictedNegative.length && row.negative.every((key, index) => key === predictedNegative[index]);
        const matched = positiveMatched && negativeMatched;
        if (matched) correctRows++;
        row.negative.forEach(key => {
            negativeLabelsTotal++;
            if (predictedNegative.includes(key) && !predictedPositive.includes(key)) negativeLabelsCorrect++;
        });
        if (row.positive.length === 0 && row.negative.length === 0) {
            unknownRows++;
            if (matched) unknownRowsCorrect++;
        }
        if (!matched) errors.push(`${row.text}: diharapkan +[${row.positive}] -[${row.negative}], didapat +[${predictedPositive}] -[${predictedNegative}]`);

        row.positive.forEach(key => {
            if (predictedPositive.includes(key)) truePositive++;
            else falseNegative++;
        });
        predictedPositive.forEach(key => {
            if (!row.positive.includes(key)) falsePositive++;
        });
    });

    const precision = truePositive + falsePositive === 0 ? 1 : truePositive / (truePositive + falsePositive);
    const recall = truePositive + falseNegative === 0 ? 1 : truePositive / (truePositive + falseNegative);
    const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
    console.log(`DATA UJI: ${correctRows}/${testRows.length} kalimat tepat; precision ${(precision * 100).toFixed(1)}%, recall ${(recall * 100).toFixed(1)}%, F1 ${(f1 * 100).toFixed(1)}%.`);
    console.log(`PENYANGKALAN: ${negativeLabelsCorrect}/${negativeLabelsTotal} benar; input tanpa gejala: ${unknownRowsCorrect}/${unknownRows} ditolak.`);
    assert.equal(errors.length, 0, errors.join('\n'));
});

test('jawaban untuk input yang tidak dikenali menyebut gejala dan penyakit yang belum tersedia', () => {
    const message = context.getUnrecognizedInputMessage(false);
    assert.match(message, /Gejala belum ditemukan/);
    assert.match(message, /informasi penyakit itu mungkin belum tersedia/);
    assert.match(context.getUnrecognizedInputMessage(true), /Peringatan di atas tetap perlu diperhatikan/);
});

test('istilah gejala dari dataset keluhan Indonesia dipetakan ke fitur yang tersedia', () => {
    assert.deepEqual(readSymptoms('saya mengalami nyeri di bagian bawah perut'), {
        positive: ['nyeri_perut'],
        negative: []
    });
    assert.deepEqual(readSymptoms('otot terasa kram setelah aktivitas'), {
        positive: ['nyeri_otot'],
        negative: []
    });
    assert.deepEqual(readSymptoms('badan saya terasa lemah'), {
        positive: ['lemas'],
        negative: []
    });
    assert.deepEqual(readSymptoms('nyeri di dada'), {
        positive: [],
        negative: []
    });
});

console.log(`\nRingkasan: ${passed} lulus, ${failed} gagal.`);
if (failed > 0) process.exitCode = 1;
