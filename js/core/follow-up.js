        /* ==========================================================================
           7. PERTANYAAN LANJUTAN DINAMIS (VARIANSI LIKELIHOOD)
           ========================================================================== */
        function buildFollowUpQueue() {
            const rank = predictNaiveBayes(state.confirmedSymptoms, state.deniedSymptoms);
            const top3 = rank.slice(0, 3).map(r => r.diagnosis);

            const candidates = SYMPTOM_FEATURES
                .filter(f => !state.confirmedSymptoms.has(f.key)
                    && !state.deniedSymptoms.has(f.key)
                    && !state.uncertainSymptoms.has(f.key))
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
                 <p>Untuk membantu membandingkan keluhan yang Anda ceritakan, apakah saat ini Anda mengalami <strong>${f.question}</strong>?</p>
                 <div id="${groupId}" class="followup-actions">
                     <button type="button" class="btn btn-primary" onclick="answerFollowUp('${key}', 'yes', '${groupId}')">Ya, saya alami</button>
                     <button type="button" class="btn btn-secondary" onclick="answerFollowUp('${key}', 'no', '${groupId}')">Tidak</button>
                     <button type="button" class="btn btn-secondary" onclick="answerFollowUp('${key}', 'unsure', '${groupId}')">Tidak yakin</button>
                 </div>`
            );
        }

        function answerFollowUp(key, answer, groupId) {
            disableGroup(groupId);
            const lbl = getFeatureLabel(key);
            const feature = getFeatureObj(key);
            const safetyAlerts = answer === 'yes' ? extractSafetyAlerts(feature.question) : [];
            if (answer === 'yes') {
                state.confirmedSymptoms.add(key);
                state.deniedSymptoms.delete(key);
                state.uncertainSymptoms.delete(key);
                addUserMessage(`<p>Ya, saya juga mengalami <strong>${lbl}</strong>.</p>`);
            } else if (answer === 'no') {
                state.deniedSymptoms.add(key);
                state.confirmedSymptoms.delete(key);
                state.uncertainSymptoms.delete(key);
                addUserMessage(`<p>Tidak, saya tidak mengalami ${lbl}.</p>`);
            } else {
                state.confirmedSymptoms.delete(key);
                state.deniedSymptoms.delete(key);
                state.uncertainSymptoms.add(key);
                addUserMessage(`<p>Saya tidak yakin apakah mengalami ${lbl}.</p>`);
            }
            updateLiveDashboard();
            if (safetyAlerts.length > 0) {
                safetyAlerts.forEach(alert => {
                    addSystemMessage(`<div class="safety-alert" role="alert"><strong>Perhatian:</strong> ${alert.message}</div>`);
                });
                state.safetyAlertActive = true;
                state.phase = 'FINISHED';
                state.followUpQueue = [];
                setInputEnabled(false);
                document.getElementById('chipsWrapper').classList.add('hidden');
                updateLiveDashboard();
                addSystemMessage('<p>Saya hentikan pertanyaan skrining agar Anda bisa mengikuti arahan keselamatan di atas terlebih dahulu.</p>');
                return;
            }
            buildFollowUpQueue();
            setTimeout(askNextFollowUp, 260);
        }

        function disableGroup(id) {
            const g = document.getElementById(id);
            if (g) g.querySelectorAll('button').forEach(b => b.disabled = true);
        }
        function disableAllFollowUpBtns() {
            document.querySelectorAll('.followup-actions button').forEach(b => b.disabled = true);
        }

