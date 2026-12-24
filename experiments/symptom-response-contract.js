/*
 * Validasi batas keluaran untuk prototipe pemahaman gejala.
 * Modul ini tidak menghubungi model atau layanan jaringan.
 */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.SymptomResponseContract = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const REQUIRED_FIELDS = ['positive', 'negative', 'needsClarification', 'clarificationQuestion'];

    function validateSymptomResponse(response, allowedKeys) {
        const fail = reason => ({ valid: false, reason, value: null });
        if (!response || typeof response !== 'object' || Array.isArray(response)) return fail('Jawaban harus berupa objek JSON.');
        const fields = Object.keys(response).sort();
        if (fields.length !== REQUIRED_FIELDS.length || !REQUIRED_FIELDS.every(field => fields.includes(field))) {
            return fail('Bentuk jawaban tidak sesuai kontrak.');
        }
        if (!Array.isArray(response.positive) || !Array.isArray(response.negative)) return fail('Daftar gejala harus berupa array.');
        if (typeof response.needsClarification !== 'boolean') return fail('needsClarification harus berupa boolean.');
        if (response.clarificationQuestion !== null && typeof response.clarificationQuestion !== 'string') {
            return fail('Pertanyaan klarifikasi harus berupa teks atau null.');
        }

        const allowed = new Set(allowedKeys);
        const normalizeList = list => {
            if (!list.every(key => typeof key === 'string' && allowed.has(key))) return null;
            if (new Set(list).size !== list.length) return null;
            return [...list];
        };
        const positive = normalizeList(response.positive);
        const negative = normalizeList(response.negative);
        if (!positive || !negative) return fail('Jawaban berisi label gejala yang tidak tersedia atau berulang.');
        if (positive.some(key => negative.includes(key))) return fail('Satu gejala tidak boleh dinyatakan dialami dan disangkal sekaligus.');

        const question = response.clarificationQuestion?.trim() || null;
        if (response.needsClarification && (!question || question.length > 180)) {
            return fail('Klarifikasi perlu berisi pertanyaan singkat.');
        }
        if (!response.needsClarification && question !== null) return fail('Pertanyaan hanya boleh diisi jika klarifikasi diperlukan.');
        if (positive.length === 0 && negative.length === 0 && !response.needsClarification) {
            return fail('Jawaban kosong harus meminta klarifikasi.');
        }

        return {
            valid: true,
            reason: null,
            value: {
                positive,
                negative,
                needsClarification: response.needsClarification,
                clarificationQuestion: question
            }
        };
    }

    return { validateSymptomResponse };
});
