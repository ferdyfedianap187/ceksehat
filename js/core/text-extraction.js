        /* ==========================================================================
           6. EKSTRAKSI TEKS ALAMI (KLAUSA NEGASI, BATAS KATA & FUZZY MATCHING)
           ========================================================================== */
        const NEGATION_WORDS = new Set([
            'tidak', 'bukan', 'tanpa', 'gak', 'nggak', 'ga', 'ngga', 'tdk', 'belum', 'minus'
        ]);

        const STOPWORDS_FUZZY = new Set([
            'tidak', 'bukan', 'tanpa', 'gak', 'nggak', 'ga', 'ngga', 'tdk', 'belum', 'minus',
            'saya', 'aku', 'kami', 'kita', 'kamu', 'anda', 'yang', 'dari', 'pada', 'dengan',
            'atau', 'juga', 'cuma', 'hanya', 'akan', 'bisa', 'sudah', 'sedang', 'sangat',
            'merasa', 'mengalami', 'merasakan', 'badan', 'bagian', 'sekali', 'banget', 'agak',
            'dikit', 'sedikit', 'tapi', 'tetapi', 'namun', 'serta', 'karena', 'untuk', 'seperti',
            'kalau', 'jika', 'sama', 'lagi', 'punya', 'masalah', 'nyeri', 'sakit', 'kepala',
            'perut', 'kulit', 'mulut', 'makan', 'minum', 'terasa', 'kering', 'sejak', 'pagi',
            'siang', 'sore', 'malam', 'hari', 'kemarin', 'minggu', 'bulan', 'lama', 'baru',
            'mulai', 'tengah', 'sampai', 'terus', 'sering', 'sambil', 'ketika', 'saat', 'waktu'
        ]);

        // Kata-kata ini mirip secara ejaan, tetapi artinya berbeda dan tidak boleh
        // saling dianggap sebagai typo gejala.
        const FUZZY_BLOCKED_PAIRS = new Set([
            'berdarah|berdahak',
            'lambung|kembung',
            'ngos|ingus',
            'ngosan|ingus',
            'ngosan|ingusan',
            'pingsan|ingusan',
            'ingusan|pingsan'
        ]);

        const SAFETY_ALERT_RULES = [
            {
                id: 'bleeding',
                keywords: [
                    'bab berdarah', 'berak darah', 'darah pada bab', 'darah di bab', 'bab hitam', 'tinja hitam', 'tinja seperti aspal', 'feses hitam', 'berak hitam',
                    'berak ada darah', 'bab ada darah', 'darah pada berak', 'darah di berak', 'darahnya',
                    'darah pada tinja', 'darah di tinja', 'tinja berdarah', 'feses berdarah',
                    'gusi berdarah', 'darah dari gusi', 'mimisan', 'hidung berdarah',
                    'darah dari hidung', 'muntah darah', 'muntah berdarah',
                    'darah dalam muntah', 'batuk darah', 'batuk berdarah',
                    'darah dalam dahak', 'dahak berdarah'
                ],
                message: 'Anda menyebut perdarahan. CekSehat tidak dapat menentukan penyebabnya. Darah pada tinja, muntah, dahak, atau perdarahan gusi/hidung bersama keluhan lain perlu dinilai tenaga kesehatan. Cari pertolongan segera jika perdarahan banyak atau berlanjut, atau disertai sesak, nyeri perut hebat, atau lemas berat.'
            },
            {
                id: 'breathing_difficulty',
                keywords: [
                    'sesak napas', 'sesak nafas', 'sulit napas', 'sulit nafas', 'susah bernapas', 'sulit bernapas', 'dada sesak',
                    'susah bernafas', 'sulit bernafas', 'susah napas', 'susah nafas',
                    'tidak bisa bernapas', 'tidak bisa bernafas', 'tidak bisa napas', 'tidak bisa nafas',
                    'tidak bernapas', 'tidak bernafas',
                    'napas pendek', 'nafas pendek', 'napas terasa berat', 'nafas terasa berat',
                    'napas terasa sesak', 'nafas terasa sesak', 'dada terasa berat saat bernapas',
                    'bibir biru', 'bibir kebiruan', 'bibir membiru', 'mulut biru', 'mulut kebiruan',
                    'wajah membiru'
                ],
                message: 'Anda menyebut kesulitan bernapas atau bibir/wajah membiru. Ini dapat menjadi keadaan serius. Segera hubungi PSC 119 atau pergi ke IGD; jangan menunggu hasil skrining.'
            },
            {
                id: 'chest_pain',
                keywords: [
                    'nyeri dada', 'nyeri di dada', 'sakit dada', 'dada nyeri', 'dada sakit',
                    'dada terasa sakit', 'dada terasa nyeri', 'rasa sakit di dada', 'rasa nyeri di dada'
                ],
                message: 'Anda menyebut nyeri dada. Nyeri dada yang tiba-tiba, berat, menetap, atau disertai sesak perlu pertolongan segera. Hubungi PSC 119 atau pergi ke IGD.'
            },
            {
                id: 'seizure',
                keywords: ['kejang', 'kejang kejang', 'kejang kejang kejang'],
                message: 'Anda menyebut kejang. Jika kejang sedang berlangsung, ini kejadian pertama, orang sulit bernapas, atau belum pulih, segera hubungi PSC 119 atau pergi ke IGD.'
            },
            {
                id: 'fainting',
                keywords: ['pingsan', 'hilang kesadaran', 'tidak sadar', 'tidak sadarkan diri'],
                message: 'Anda menyebut pingsan atau hilang kesadaran. Jika orang belum sadar penuh, cedera, kejang, nyeri dada, atau sulit bernapas, segera hubungi PSC 119 atau pergi ke IGD. Pingsan juga perlu dinilai tenaga kesehatan.'
            },
            {
                id: 'self_harm',
                keywords: [
                    'bunuh diri', 'ingin bunuh diri', 'mau bunuh diri', 'pengen bunuh diri', 'pengin bunuh diri', 'kepikiran bunuh diri',
                    'berpikir bunuh diri', 'ingin mengakhiri hidup', 'mau mengakhiri hidup',
                    'ingin mati', 'mau mati', 'pengen mati', 'pengin mati', 'mau mengakhiri hidup', 'pengen mengakhiri hidup', 'pengin mengakhiri hidup', 'ingin menyakiti diri', 'mau menyakiti diri', 'melukai diri sendiri'
                ],
                message: 'Saya ikut prihatin Anda sedang menghadapi ini. Jika Anda merasa mungkin melukai diri sekarang atau sudah melukai diri, jangan sendirian: hubungi orang tepercaya untuk menemani dan cari pertolongan di IGD. Di Indonesia, dukungan psikologis awal tersedia melalui Healing119.id atau 119 ekstensi 8.'
            }
        ];

        const SAFETY_ALERT_BUTTONS = [
            { id: 'breathing_difficulty', label: 'Sulit bernapas / bibir biru' },
            { id: 'chest_pain', label: 'Nyeri dada' },
            { id: 'seizure', label: 'Kejang' },
            { id: 'fainting', label: 'Pingsan' },
            { id: 'bleeding', label: 'Perdarahan' },
            { id: 'self_harm', label: 'Pikiran menyakiti diri' }
        ];

        function levenshteinDistance(a, b) {
            if (a === b) return 0;
            if (!a.length) return b.length;
            if (!b.length) return a.length;

            const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
            const curr = new Array(b.length + 1);

            for (let i = 1; i <= a.length; i++) {
                curr[0] = i;
                for (let j = 1; j <= b.length; j++) {
                    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                    curr[j] = Math.min(
                        curr[j - 1] + 1,
                        prev[j] + 1,
                        prev[j - 1] + cost
                    );
                }
                for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
            }
            return prev[b.length];
        }

        function isFuzzyTokenMatch(token, target) {
            if (token === target) return true;
            if (STOPWORDS_FUZZY.has(token)) return false;
            if (FUZZY_BLOCKED_PAIRS.has(`${token}|${target}`) || FUZZY_BLOCKED_PAIRS.has(`${target}|${token}`)) return false;
            if (target.length < 4 || token.length < 4) return false;

            const maxDist = target.length >= 7 ? 2 : 1;
            const lenDiff = Math.abs(token.length - target.length);
            if (lenDiff > maxDist) return false;

            const dist = levenshteinDistance(token, target);
            if (dist > maxDist) return false;

            // Untuk kata pendek/sedang (4-6 huruf) dengan panjang sama, hindari salah cocok antar kata berbeda
            if (target.length <= 6 && lenDiff === 0 && dist === 1) {
                return false;
            }
            return true;
        }

        function splitIntoClauses(text) {
            const normalized = text
                .toLowerCase()
                .replace(/\bakan\s+tetapi\b/g, ' , ')
                .replace(/\b(?:tapi|tetapi|namun|cuma|hanya|melainkan|sedangkan|kecuali|padahal)\b/g, ' , ')
                .replace(/[,;.!?]+/g, ' , ')
                .replace(/[^a-z0-9\s,]/g, ' ');

            return normalized
                .split(',')
                .map(c => c.trim())
                .filter(Boolean);
        }

        const FEATURE_KEYWORD_TOKENS = new Set(
            SYMPTOM_FEATURES.flatMap(feature => feature.keywords)
                .flatMap(keyword => keyword.toLowerCase().trim().split(/\s+/))
        );
        const SAFETY_KEYWORD_TOKENS = new Set(SAFETY_ALERT_RULES.flatMap(rule => rule.keywords)
            .flatMap(keyword => keyword.toLowerCase().trim().split(/\s+/)));

        function normalizeTokenForMatching(token) {
            for (const suffix of ['nya', 'ku', 'mu']) {
                if (!token.endsWith(suffix) || token.length <= suffix.length + 2) continue;
                const base = token.slice(0, -suffix.length);
                if (FEATURE_KEYWORD_TOKENS.has(base) || SAFETY_KEYWORD_TOKENS.has(base)) return base;
            }
            return token;
        }

        function tokenizeClause(clause) {
            const normalizedLocationPain = clause.replace(
                /\bnyeri\s+(?:(?:di|pada)\s+)?(?:bagian\s+)?(?:bawah\s+)?(perut|kepala|tenggorokan|sendi|ulu\s+hati)\b/g,
                (match, location) => `nyeri ${location}`
            );
            const normalizedMusclePhrase = normalizedLocationPain.replace(
                /\b(otot|sendi)\s+(?:(?:aku|saya|ku|gue|gua|anda|kami)\s+)?(?:terasa\s+)?(kram|nyeri|sakit|pegal|ngilu)\b/g,
                (match, bodyPart, complaint) => `${complaint} ${bodyPart}`
            );
            const normalized = normalizedMusclePhrase.replace(
                /\b(kepala|perut|tenggorokan)\s+(?:(aku|saya|ku|gue|gua|anda|kami)\s+)?(?:(tidak|bukan|tanpa|gak|nggak|ga|ngga|tdk|belum)\s+)?(?:terasa\s+)?(sakit|nyeri|pusing)\b/g,
                (match, bodyPart, pronoun, negation, complaint) => [negation, complaint, bodyPart].filter(Boolean).join(' ')
            );

            return normalized.split(/\s+/)
                .filter(Boolean)
                .map(normalizeTokenForMatching);
        }

        function isSymptomNegated(tokens, matchIndex, keyword) {
            const keywordLength = keyword.toLowerCase().trim().split(/\s+/).length;
            const matchEnd = matchIndex + keywordLength - 1;
            // Penyangkalan sebelum gejala hanya berlaku jika kata di antaranya
            // masih bagian dari ungkapan langsung: "tidak ada demam" atau
            // "tidak mengalami sakit kepala". Kata kerja/keluhan lain memutus
            // cakupan agar "tidak bisa tidur karena batuk" tidak meniadakan batuk.
            const negationBridgeWords = new Set([
                'saya', 'aku', 'kami', 'kita', 'kamu', 'anda', 'yang', 'ada', 'mengalami',
                'merasakan', 'merasa', 'terasa', 'sedang', 'pernah', 'juga', 'lagi', 'pun', 'sama'
            ]);
            let negationBefore = -1;
            for (let i = matchIndex - 1; i >= 0; i--) {
                if (NEGATION_WORDS.has(tokens[i])) {
                    negationBefore = i;
                    break;
                }
            }
            if (negationBefore !== -1) {
                const bridge = tokens.slice(negationBefore + 1, matchIndex);
                if (bridge.every(token => negationBridgeWords.has(token))) return true;
                const hasPreviousSymptom = bridge.some(token => FEATURE_KEYWORD_TOKENS.has(token));
                const coordinatedSymptoms = hasPreviousSymptom && bridge.every(token =>
                    negationBridgeWords.has(token) || FEATURE_KEYWORD_TOKENS.has(token) || token === 'dan' || token === 'atau');
                if (coordinatedSymptoms) return true;
            }

            // Penyangkalan setelah gejala: "batuk nggak" atau
            // "batuk saya tidak ada". Penghubung panjang memutus cakupan.
            const scopeFillers = new Set(['saya', 'aku', 'juga', 'sama', 'kok', 'sih', 'aja', 'pun', 'sekali']);
            const severityWords = new Set(['parah', 'berat', 'tinggi', 'terlalu', 'sering', 'terus', 'keras', 'banyak', 'berdahak', 'kering', 'sedikit', 'banget', 'sekali', 'sangat']);
            const ongoingWords = new Set(['turun', 'hilang', 'sembuh', 'reda', 'berhenti', 'membaik']);
            for (let i = matchEnd + 1; i < tokens.length && i <= matchEnd + 4; i++) {
                if (!NEGATION_WORDS.has(tokens[i])) {
                    if (scopeFillers.has(tokens[i])) continue;
                    if (tokens[i] === 'kunjung' && (tokens[i + 1] && ongoingWords.has(tokens[i + 1]))) return false;
                    break;
                }

                // "batuk tidak parah" masih berarti ada batuk, hanya tidak berat.
                if (tokens[i + 1] && (severityWords.has(tokens[i + 1]) || (tokens[i + 1] === 'terlalu' && severityWords.has(tokens[i + 2])))) return false;
                // "demam tidak kunjung turun" berarti gejalanya masih berlangsung.
                if ((tokens[i] === 'belum' || tokens[i] === 'tidak' || tokens[i] === 'nggak' || tokens[i] === 'gak')
                    && (ongoingWords.has(tokens[i + 1])
                        || (tokens[i + 1] === 'kunjung' && tokens[i + 2] && ongoingWords.has(tokens[i + 2])))) return false;
                return true;
            }

            return false;
        }

        function findKeywordIndexInTokens(tokens, keyword) {
            const kwTokens = keyword.toLowerCase().trim().split(/\s+/);
            const len = kwTokens.length;
            if (len === 0 || tokens.length < len) return -1;

            // 1) Pencocokan batas kata persis (prioritas utama)
            for (let i = 0; i <= tokens.length - len; i++) {
                let exact = true;
                for (let j = 0; j < len; j++) {
                    if (tokens[i + j] !== kwTokens[j]) {
                        exact = false;
                        break;
                    }
                }
                if (exact) return i;
            }

            // 2) Cadangan fuzzy matching untuk typo ringan (kata >= 4 huruf)
            for (let i = 0; i <= tokens.length - len; i++) {
                let fuzzy = true;
                for (let j = 0; j < len; j++) {
                    if (!isFuzzyTokenMatch(tokens[i + j], kwTokens[j])) {
                        fuzzy = false;
                        break;
                    }
                }
                if (fuzzy) return i;
            }

            return -1;
        }

        function findExactKeywordIndexInTokens(tokens, keyword) {
            const keywordTokens = keyword.toLowerCase().trim().split(/\s+/);
            if (keywordTokens.length === 0 || tokens.length < keywordTokens.length) return -1;

            for (let i = 0; i <= tokens.length - keywordTokens.length; i++) {
                if (keywordTokens.every((token, offset) => tokens[i + offset] === token)) return i;
            }
            return -1;
        }

        function extractSafetyAlerts(text) {
            if (!text) return [];

            const alerts = [];
            splitIntoClauses(text).forEach(clause => {
                const tokens = tokenizeClause(clause);
                SAFETY_ALERT_RULES.forEach(rule => {
                    const alreadyAdded = alerts.some(alert => alert.id === rule.id);
                    if (alreadyAdded) return;

                    const hasNonNegatedAlert = rule.keywords.some(keyword => {
                        const matchIndex = findExactKeywordIndexInTokens(tokens, keyword);
                        if (matchIndex === -1) return false;
                        const keywordTokens = keyword.toLowerCase().trim().split(/\s+/);
                        // Frasa seperti "tidak bisa bernapas" dan "tidak sadar"
                        // adalah tanda bahaya positif, bukan penyangkalan.
                        if (NEGATION_WORDS.has(keywordTokens[0])) return true;
                        let negationIndex = -1;
                        for (let i = matchIndex - 1; i >= 0; i--) {
                            if (NEGATION_WORDS.has(tokens[i])) { negationIndex = i; break; }
                        }
                        if (negationIndex === -1) return true;
                        const bridge = tokens.slice(negationIndex + 1, matchIndex);
                        const bridgeWords = new Set(['saya', 'aku', 'kami', 'kita', 'anda', 'yang', 'ada', 'mengalami', 'merasakan', 'merasa', 'sedang', 'ingin', 'mau', 'pengen', 'pengin']);
                        return !bridge.every(token => bridgeWords.has(token));
                    });

                    if (hasNonNegatedAlert) alerts.push({ id: rule.id, message: rule.message });
                });
            });

            return alerts;
        }

        function getSafetyAlertById(id) {
            const rule = SAFETY_ALERT_RULES.find(item => item.id === id);
            return rule ? { id: rule.id, message: rule.message } : null;
        }

        function extractSafetyAlertsFromSymptoms(symptomKeys) {
            const alerts = [];
            if (symptomKeys.includes('sesak_napas')) alerts.push(getSafetyAlertById('breathing_difficulty'));
            return alerts.filter(Boolean);
        }

        function hasVulnerableContext(text) {
            const value = text || '';
            return /\banak\b.{0,32}\b(?:di bawah 5|di bawah lima|balita|[0-4]\s*(?:tahun|th))\b/i.test(value)
                || /\b(?:balita|bayi|lansia|orang tua|hamil|kehamilan|mengandung)\b/i.test(value);
        }

        function extractSymptomsWithNegation(text) {
            const positives = new Set();
            const negatives = new Set();
            if (!text) return { positives, negatives };

            const clauses = splitIntoClauses(text);

            clauses.forEach(clause => {
                if (/^(apa arti|apa itu|jelaskan|pengertian|informasi tentang)\b/.test(clause)) return;
                const tokens = tokenizeClause(clause);
                if (tokens.length === 0) return;

                SYMPTOM_FEATURES.forEach(f => {
                    for (let i = 0; i < f.keywords.length; i++) {
                        const matchIdx = findKeywordIndexInTokens(tokens, f.keywords[i]);
                        if (matchIdx !== -1) {
                            const keyword = f.keywords[i].toLowerCase();
                            if (f.key === 'sesak_napas' && keyword === 'sesak'
                                && !tokens.some(token => ['napas', 'nafas'].includes(token) || NEGATION_WORDS.has(token))) continue;
                            if (f.key === 'sakit_kepala' && ['pusing', 'pening', 'mumet', 'puyeng'].includes(keyword)
                                && tokens.some(token => ['berputar', 'muter', 'vertigo', 'keseimbangan'].includes(token))) continue;
                            const isNegated = isSymptomNegated(tokens, matchIdx, f.keywords[i]);
                            if (isNegated) {
                                negatives.add(f.key);
                                positives.delete(f.key);
                            } else {
                                positives.add(f.key);
                                negatives.delete(f.key);
                            }
                            break;
                        }
                    }
                });
            });

            return { positives, negatives };
        }

        function getUnrecognizedInputMessage(hasSafetyAlert) {
            return hasSafetyAlert
                ? `<p>Gejala yang cocok dengan daftar CekSehat belum ditemukan dari pesan ini. Peringatan di atas tetap perlu diperhatikan.</p>`
                : `<p><strong>Gejala belum ditemukan.</strong> Saya belum menemukan gejala yang cocok di data simulasi CekSehat. Jika Anda menanyakan nama penyakit, informasi penyakit itu mungkin belum tersedia di aplikasi. Coba ceritakan bagian tubuh yang terasa tidak nyaman dan apa yang dirasakan, atau pilih gejala dari tombol di bawah.</p>`;
        }

        function handleUserSubmit(event) {
            event.preventDefault();
            if (state.phase === 'FINISHED') return;
            if (state.phase === 'FOLLOW_UP') {
                addSystemMessage('<p>Silakan jawab pertanyaan lanjutan yang sedang tampil dengan tombol Ya, Tidak, atau Tidak yakin. Setelah itu, Anda bisa menambahkan keluhan lain.</p>');
                return;
            }

            const input = document.getElementById('userInput');
            const raw = input.value.trim();

            if (!raw && state.confirmedSymptoms.size === 0) return;

            const { positives, negatives } = extractSymptomsWithNegation(raw);
            const safetyAlerts = extractSafetyAlerts(raw);
            if (hasVulnerableContext(raw)) state.vulnerableContext = true;
            if (safetyAlerts.length > 0) {
                addUserMessage(raw ? `<p>${escapeHtml(raw)}</p>` : '<p>Saya memilih tanda bahaya.</p>');
                input.value = '';
                activateSafetyAlerts(safetyAlerts);
                return;
            }
            positives.forEach(k => { state.confirmedSymptoms.add(k); state.deniedSymptoms.delete(k); state.uncertainSymptoms.delete(k); });
            negatives.forEach(k => { state.deniedSymptoms.add(k); state.confirmedSymptoms.delete(k); state.uncertainSymptoms.delete(k); });

            let html = raw ? `<p>${escapeHtml(raw)}</p>` : `<p>Saya mengirimkan gejala yang dipilih:</p>`;
            if (state.confirmedSymptoms.size > 0 || state.deniedSymptoms.size > 0) {
                html += `<div class="msg-tags">
                    ${Array.from(state.confirmedSymptoms).map(k => `<span class="tag-inline">+ ${getFeatureLabel(k)}</span>`).join('')}
                    ${Array.from(state.deniedSymptoms).map(k => `<span class="tag-inline neg">− ${getFeatureLabel(k)}</span>`).join('')}
                </div>`;
            }

            addUserMessage(html);
            input.value = '';
            renderSymptomChips();
            if (activateSafetyAlerts(safetyAlerts)) return;
            updateLiveDashboard();

            if (raw && positives.size === 0 && negatives.size === 0) {
                setTimeout(() => {
                    addSystemMessage(getUnrecognizedInputMessage(safetyAlerts.length > 0));
                }, 220);
                return;
            }

            if (state.confirmedSymptoms.size === 0) {
                setTimeout(() => {
                    const message = safetyAlerts.length > 0
                        ? `<p>Saya belum menemukan gejala yang cocok untuk dibandingkan. Ikuti peringatan di atas dan jelaskan keluhan lain jika ada.</p>`
                        : `<p>Mohon maaf, keluhan tersebut belum saya kenali. Coba sebutkan gejala seperti <strong>demam, batuk, pilek, sesak napas, nyeri ulu hati, diare, bintik merah</strong>, atau pilih dari tombol di bawah.</p>`;
                    addSystemMessage(message);
                }, 220);
                return;
            }

            state.phase = 'FOLLOW_UP';
            document.getElementById('chipsWrapper').classList.add('hidden');
            buildFollowUpQueue();
            updateLiveDashboard();

            setTimeout(() => {
                addSystemMessage(`<p>Baik, gejala Anda sudah saya catat. Saya akan mengajukan maksimal 3 pertanyaan singkat supaya hasilnya lebih tepat.</p>`);
                setTimeout(askNextFollowUp, 280);
            }, 220);
        }

