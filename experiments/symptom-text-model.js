/*
 * Model Naive Bayes sederhana untuk eksperimen pembacaan gejala dari teks.
 * Data latih menggunakan kalimat simulasi berlabel positive_symptoms dan
 * negative_symptoms. Model ini bukan diagnosis dan perlu dibandingkan dengan
 * aturan pembacaan yang sudah ada sebelum dipakai di aplikasi.
 */
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.SymptomTextModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const TOKEN_PATTERN = /[a-z0-9]+/g;
    const STOPWORDS = new Set([
        'saya', 'aku', 'gue', 'gua', 'kami', 'kita', 'anda', 'yang', 'di', 'ke', 'dari', 'pada',
        'dengan', 'dan', 'atau', 'juga', 'cuma', 'hanya', 'sedang', 'lagi', 'sejak', 'saat',
        'waktu', 'terus', 'sekali', 'sangat', 'agak', 'sedikit', 'banget', 'ini', 'itu', 'ada',
        'tidak', 'bukan', 'tanpa', 'gak', 'nggak', 'ga', 'ngga', 'tdk', 'belum', 'minus'
    ]);
    const STATES = ['positive', 'negative', 'other'];

    function tokenize(text) {
        return (String(text || '').toLowerCase().match(TOKEN_PATTERN) || [])
            .filter(token => !STOPWORDS.has(token));
    }

    function train(rows, featureKeys) {
        if (!Array.isArray(rows) || rows.length === 0) throw new Error('Model perlu contoh latihan.');
        const vocabulary = new Set();
        rows.forEach(row => tokenize(row.text).forEach(token => vocabulary.add(token)));
        const vocabularySize = Math.max(vocabulary.size, 1);

        const models = {};
        featureKeys.forEach(key => {
            const counts = Object.fromEntries(STATES.map(state => [state, new Map()]));
            const totals = Object.fromEntries(STATES.map(state => [state, 0]));
            const documents = Object.fromEntries(STATES.map(state => [state, 0]));

            rows.forEach(row => {
                const state = row.positive.includes(key) ? 'positive'
                    : row.negative.includes(key) ? 'negative' : 'other';
                documents[state]++;
                tokenize(row.text).forEach(token => {
                    counts[state].set(token, (counts[state].get(token) || 0) + 1);
                    totals[state]++;
                });
            });
            models[key] = { counts, totals, documents };
        });

        return { rows: rows.length, featureKeys: [...featureKeys], vocabularySize, models };
    }

    function predict(text, model) {
        const tokens = tokenize(text);
        if (tokens.length === 0) return { positive: [], negative: [], scores: {} };
        const uniqueTokens = [...new Set(tokens)];
        const positive = [];
        const negative = [];
        const scores = {};

        model.featureKeys.forEach(key => {
            const classifier = model.models[key];
            const classScores = {};
            STATES.forEach(state => {
                let score = Math.log((classifier.documents[state] + 1) / (model.rows + STATES.length));
                const denominator = classifier.totals[state] + model.vocabularySize;
                uniqueTokens.forEach(token => {
                    score += Math.log(((classifier.counts[state].get(token) || 0) + 1) / denominator);
                });
                classScores[state] = score;
            });
            scores[key] = classScores;
            const bestState = STATES.reduce((best, state) => classScores[state] > classScores[best] ? state : best, STATES[0]);
            if (bestState === 'positive') positive.push(key);
            if (bestState === 'negative') negative.push(key);
        });

        return { positive, negative, scores };
    }

    return { tokenize, train, predict };
});
