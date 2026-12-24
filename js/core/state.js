        /* ==========================================================================
           4. STATE APLIKASI & INISIALISASI
           ========================================================================== */
        const state = {
            activeCategory: 'ALL',
            chipsVisible: true,
            confirmedSymptoms: new Set(),
            deniedSymptoms: new Set(),
            uncertainSymptoms: new Set(),
            safetyAlertActive: false,
            followUpQueue: [],
            followUpCount: 0,
            maxFollowUps: 3,
            phase: 'INITIAL' // INITIAL | FOLLOW_UP | FINISHED
        };

        window.onload = function () {
            NB_MODEL = trainNaiveBayes(TRAINING_DATASET);
            renderSymptomChips();
            resetConsultation();
            if (typeof LoadingScreen !== 'undefined') {
                LoadingScreen.finishSequence();
            }
        };

        function getFeatureObj(key) { return SYMPTOM_FEATURES.find(f => f.key === key); }
        function getFeatureLabel(key) { const o = getFeatureObj(key); return o ? o.label : key; }
        function escapeHtml(str) {
            return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }

        function isPredictionUncertain(results, totalActive) {
            if (totalActive < 2 || !results || results.length === 0) return true;
            const top = results[0].percentage;
            const second = results.length > 1 ? results[1].percentage : 0;
            // Avoid unsupported score cutoffs. A rounded tie means the current
            // model does not show a difference between the leading candidates.
            return top === second;
        }

        function resetConsultation() {
            state.confirmedSymptoms.clear();
            state.deniedSymptoms.clear();
            state.uncertainSymptoms.clear();
            state.safetyAlertActive = false;
            state.followUpQueue = [];
            state.followUpCount = 0;
            state.phase = 'INITIAL';

            document.getElementById('chatMessages').innerHTML = '';
            document.getElementById('chipsWrapper').classList.remove('hidden');
            setInputEnabled(true);
            renderSymptomChips();
            updateLiveDashboard();

            addSystemMessage(
                `<p><strong>Halo! Selamat datang di CekSehat.</strong></p>
                 <p style="margin-top: 5px; color: var(--text-secondary);">Ceritakan keluhan yang Anda rasakan (misalnya: <em>"saya demam, batuk, tapi tidak flu"</em>) atau klik langsung tombol gejala di bawah. Ringkasan dan kemungkinan sementara akan langsung muncul di sebelah kanan.</p>`
            );
        }

        function setInputEnabled(enabled) {
            const input = document.getElementById('userInput');
            const btn = document.getElementById('sendBtn');
            input.disabled = !enabled;
            btn.disabled = !enabled;
            input.placeholder = enabled
                ? 'Ketik keluhan (misal: saya demam, batuk, tapi tidak flu)...'
                : 'Analisis selesai. Klik "Konsultasi Baru" untuk mengulang.';
        }

