        /* ==========================================================================
           8. UPDATE LIVE ANALYSIS DASHBOARD (KOLOM KANAN)
           ========================================================================== */
        function buildLiveProbabilityView(results, totalActive) {
            if (totalActive === 0) {
                return {
                    badge: 'Belum ada hasil',
                    html: '<p class="empty-state prob-empty">Masukkan atau pilih gejala dulu untuk melihat kecocokan dengan contoh simulasi.</p>'
                };
            }
            const html = results.slice(0, 5).map((result, index) => `
                <div class="prob-row ${index === 0 ? 'top-rank' : ''}">
                    <div class="prob-row-top">
                        <span class="prob-name">${result.diagnosis}</span>
                    <span class="prob-val">${Math.round(result.percentage)}%</span>
                    </div>
                    <div class="bar-track">
                        <div class="bar-fill" style="width: ${Math.max(2, Math.round(result.percentage))}%;"></div>
                    </div>
                </div>
            `).join('');
            return { badge: '5 Teratas', html };
        }

        function updateLiveDashboard() {
            const totalActive = state.confirmedSymptoms.size + state.deniedSymptoms.size;
            document.getElementById('symptomCountBadge').textContent = state.confirmedSymptoms.size + ' Gejala';

            const phaseMap = { INITIAL: 'Menunggu Gejala', FOLLOW_UP: 'Pertanyaan Lanjutan', FINISHED: 'Selesai' };
            document.getElementById('phaseBadge').textContent = phaseMap[state.phase];

            // Positive pills
            const posBox = document.getElementById('positivePills');
            posBox.innerHTML = state.confirmedSymptoms.size > 0
                ? Array.from(state.confirmedSymptoms).map(k => `
                    <span class="active-pill">
                        <span>${getFeatureLabel(k)}</span>
                        ${state.phase !== 'FINISHED' ? `<button type="button" title="Hapus gejala ${getFeatureLabel(k)}" data-remove-key="${k}" data-positive="true">&times;</button>` : ''}
                    </span>
                `).join('')
                : `<span class="empty-state">Belum ada gejala dipilih.</span>`;
            bindPillActions(posBox);

            // Negative pills
            const negBox = document.getElementById('negativePills');
            negBox.innerHTML = state.deniedSymptoms.size > 0
                ? Array.from(state.deniedSymptoms).map(k => `
                    <span class="denied-pill">
                        <span>${getFeatureLabel(k)}</span>
                        ${state.phase !== 'FINISHED' ? `<button type="button" title="Hapus gejala ${getFeatureLabel(k)}" data-remove-key="${k}" data-positive="false">&times;</button>` : ''}
                    </span>
                `).join('')
                : `<span class="empty-state">Belum ada gejala disangkal.</span>`;
            bindPillActions(negBox);

            if (state.uncertainSymptoms.size > 0) {
                posBox.insertAdjacentHTML('beforeend', Array.from(state.uncertainSymptoms).map(k => `
                    <span class="active-pill uncertain-pill"><span>${getFeatureLabel(k)} (Tidak yakin)</span></span>
                `).join(''));
            }

            if (state.safetyAlertActive) {
                document.getElementById('liveProbBadge').textContent = 'Skrining dihentikan';
                document.getElementById('liveProbChart').innerHTML = '<p class="empty-state prob-empty">Ikuti arahan keselamatan pada percakapan. Perbandingan gejala dihentikan.</p>';
                document.getElementById('liveUrgencyTitle').textContent = 'Perhatikan tanda bahaya';
                document.getElementById('liveUrgencySub').textContent = 'Ikuti arahan pada peringatan di percakapan. Hasil kecocokan tidak menggantikan pertolongan.';
                document.getElementById('liveUrgencyPill').textContent = 'Perhatian';
                return;
            }

            // Real-time Naive Bayes Chart (Top 5)
            const results = predictNaiveBayes(state.confirmedSymptoms, state.deniedSymptoms);
            const chartEl = document.getElementById('liveProbChart');
            const probabilityView = buildLiveProbabilityView(results, totalActive);
            document.getElementById('liveProbBadge').textContent = probabilityView.badge;
            chartEl.innerHTML = probabilityView.html;

            // Urgency Mini-Card
            const urgCard = document.getElementById('liveUrgencyCard');
            const urgTitle = document.getElementById('liveUrgencyTitle');
            const urgSub = document.getElementById('liveUrgencySub');
            const urgPill = document.getElementById('liveUrgencyPill');

            urgCard.className = 'urgency-live';
            if (state.safetyAlertActive) {
                urgTitle.textContent = 'Perhatikan tanda bahaya';
                urgSub.textContent = 'Ikuti arahan pada peringatan di percakapan. Hasil kecocokan tidak menggantikan pertolongan.';
                urgPill.textContent = 'Perhatian';
                return;
            }
            if (totalActive === 0) {
                urgTitle.textContent = 'Belum ada data gejala';
                urgSub.textContent = 'Ceritakan atau pilih gejala Anda di sebelah kiri untuk mulai mengecek.';
                urgPill.textContent = 'Netral';
            } else {
                const top = results[0];
                if (isPredictionUncertain(results, state.confirmedSymptoms.size)) {
                    urgTitle.textContent = 'Butuh Gejala Tambahan';
                    urgSub.textContent = 'Keluhan masih terlalu umum. Ceritakan atau jawab pertanyaan agar hasilnya lebih jelas.';
                    urgPill.textContent = 'Belum Cukup';
                } else {
                    const info = DISEASE_INFO[top.diagnosis];
                    const u = info.urgency;
                    if (u === 'Tinggi') urgCard.classList.add('high');
                    else if (u === 'Sedang') urgCard.classList.add('medium');
                    else urgCard.classList.add('low');

                    urgTitle.textContent = `Pola teratas pada contoh: ${top.diagnosis}`;
                    urgSub.textContent = u === 'Tinggi'
                        ? 'Disarankan segera periksa ke dokter/IGD.'
                        : (u === 'Sedang' ? 'Pantau keluhan dan hubungi tenaga kesehatan bila berlanjut.' : 'Pantau keluhan. Hubungi tenaga kesehatan bila memburuk atau Anda merasa khawatir.');
                    urgPill.textContent = `Urgensi ${u}`;
                }
            }
        }

        function bindPillActions(container) {
            container.querySelectorAll('[data-remove-key]').forEach(button => {
                button.addEventListener('click', () => removeSymptomPill(button.dataset.removeKey, button.dataset.positive === 'true'));
            });
        }

