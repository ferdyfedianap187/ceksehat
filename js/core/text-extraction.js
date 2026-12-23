        /* ==========================================================================
           6. EKSTRAKSI TEKS ALAMI DENGAN PENANGANAN NEGASI DASAR
           ========================================================================== */
        function extractSymptomsWithNegation(text) {
            const positives = new Set();
            const negatives = new Set();
            if (!text) return { positives, negatives };

            const lower = text.toLowerCase();
            const negationWords = ['tidak', 'bukan', 'tanpa', 'gak', 'nggak', 'ga', 'belum', 'minus'];

            SYMPTOM_FEATURES.forEach(f => {
                for (let i = 0; i < f.keywords.length; i++) {
                    const kw = f.keywords[i];
                    const idx = lower.indexOf(kw);
                    if (idx !== -1) {
                        const prefix = lower.slice(Math.max(0, idx - 18), idx).trim();
                        const wordsBefore = prefix.split(/\s+/);
                        const lastTwo = wordsBefore.slice(-2);
                        const isNegated = lastTwo.some(w => negationWords.includes(w));

                        if (isNegated) negatives.add(f.key);
                        else positives.add(f.key);
                        break;
                    }
                }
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
                    addSystemMessage(`<p>Mohon maaf, keluhan tersebut belum cocok dengan 16 fitur gejala kami. Silakan ketik kata kunci seperti <strong>demam, batuk, pilek, sesak napas, nyeri ulu hati, diare, bintik merah</strong>, atau klik tombol gejala di bawah.</p>`);
                }, 220);
                return;
            }

            state.phase = 'FOLLOW_UP';
            document.getElementById('chipsWrapper').classList.add('hidden');
            buildFollowUpQueue();
            updateLiveDashboard();

            setTimeout(() => {
                addSystemMessage(`<p>Baik, gejala Anda sudah saya catat dan panel <strong>Analisis Real-Time</strong> di sebelah kanan telah diperbarui. Saya akan mengajukan maksimal 3 pertanyaan singkat untuk memperjelas hasil.</p>`);
                setTimeout(askNextFollowUp, 280);
            }, 220);
        }

