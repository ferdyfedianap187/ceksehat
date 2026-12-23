        /* ==========================================================================
           7. PERTANYAAN LANJUTAN DINAMIS (VARIANSI LIKELIHOOD)
           ========================================================================== */
        function buildFollowUpQueue() {
            const rank = predictNaiveBayes(state.confirmedSymptoms, state.deniedSymptoms);
            const top3 = rank.slice(0, 3).map(r => r.diagnosis);

            const candidates = SYMPTOM_FEATURES
                .filter(f => !state.confirmedSymptoms.has(f.key) && !state.deniedSymptoms.has(f.key))
                .map(f => {
                    const probs = top3.map(cls => NB_MODEL.classStats[cls].likelihoodYes[f.key]);
                    const mean = probs.reduce((a, b) => a + b, 0) / probs.length;
                    const variance = probs.reduce((s, p) => s + Math.pow(p - mean, 2), 0) / probs.length;
                    return { key: f.key, variance };
                })
                .sort((a, b) => b.variance - a.variance);

            state.followUpQueue = candidates.map(c => c.key);
        }

        function askNextFollowUp() {
            disableAllFollowUpBtns();
            if (state.followUpCount >= state.maxFollowUps || state.followUpQueue.length === 0) {
                executeFinalPrediction();
                return;
            }

            const key = state.followUpQueue.shift();
            const f = getFeatureObj(key);
            state.followUpCount++;
            const groupId = 'fq-' + Date.now();

            addSystemMessage(
                `<div class="followup-label">Pertanyaan Lanjutan ${state.followUpCount} dari ${state.maxFollowUps}</div>
                 <p>Apakah Anda juga mengalami <strong>${f.question}</strong>?</p>
                 <div id="${groupId}" class="followup-actions">
                     <button type="button" class="btn btn-primary" onclick="answerFollowUp('${key}', true, '${groupId}')">Ya</button>
                     <button type="button" class="btn btn-secondary" onclick="answerFollowUp('${key}', false, '${groupId}')">Tidak</button>
                     <button type="button" class="btn btn-outline-danger" onclick="skipToResult('${groupId}')">Langsung Analisis</button>
                 </div>`
            );
        }

        function answerFollowUp(key, isYes, groupId) {
            disableGroup(groupId);
            const lbl = getFeatureLabel(key);
            if (isYes) {
                state.confirmedSymptoms.add(key);
                addUserMessage(`<p>Ya, saya juga mengalami <strong>${lbl}</strong>.</p>`);
            } else {
                state.deniedSymptoms.add(key);
                addUserMessage(`<p>Tidak, saya tidak mengalami ${lbl}.</p>`);
            }
            updateLiveDashboard();
            buildFollowUpQueue();
            setTimeout(askNextFollowUp, 260);
        }

        function skipToResult(groupId) {
            disableGroup(groupId);
            addUserMessage(`<p>Langsung tampilkan hasil analisis sekarang.</p>`);
            setTimeout(executeFinalPrediction, 250);
        }

        function disableGroup(id) {
            const g = document.getElementById(id);
            if (g) g.querySelectorAll('button').forEach(b => b.disabled = true);
        }
        function disableAllFollowUpBtns() {
            document.querySelectorAll('.followup-actions button').forEach(b => b.disabled = true);
        }

