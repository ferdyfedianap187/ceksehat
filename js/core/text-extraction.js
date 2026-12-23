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

        function extractSymptomsWithNegation(text) {
            const positives = new Set();
            const negatives = new Set();
            if (!text) return { positives, negatives };

            const clauses = splitIntoClauses(text);

            clauses.forEach(clause => {
                const tokens = clause.split(/\s+/).filter(Boolean);
                if (tokens.length === 0) return;

                const negationIndex = tokens.findIndex(t => NEGATION_WORDS.has(t));

                SYMPTOM_FEATURES.forEach(f => {
                    for (let i = 0; i < f.keywords.length; i++) {
                        const matchIdx = findKeywordIndexInTokens(tokens, f.keywords[i]);
                        if (matchIdx !== -1) {
                            const isNegated = negationIndex !== -1 && matchIdx > negationIndex;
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

        function handleUserSubmit(event) {
            event.preventDefault();
            if (state.phase === 'FINISHED') return;

            const input = document.getElementById('userInput');
            const raw = input.value.trim();

            if (!raw && state.confirmedSymptoms.size === 0) return;

            const { positives, negatives } = extractSymptomsWithNegation(raw);
            positives.forEach(k => { state.confirmedSymptoms.add(k); state.deniedSymptoms.delete(k); });
            negatives.forEach(k => { state.deniedSymptoms.add(k); state.confirmedSymptoms.delete(k); });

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
            updateLiveDashboard();

            if (state.confirmedSymptoms.size === 0) {
                setTimeout(() => {
                    addSystemMessage(`<p>Mohon maaf, keluhan tersebut belum saya kenali. Coba sebutkan gejala seperti <strong>demam, batuk, pilek, sesak napas, nyeri ulu hati, diare, bintik merah</strong>, atau pilih dari tombol di bawah.</p>`);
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

