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
                        <span class="prob-val">${result.percentage.toFixed(1)}%</span>
                    </div>
                    <div class="bar-track">
                        <div class="bar-fill" style="width: ${Math.max(2, result.percentage)}%;"></div>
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
                        ${state.phase !== 'FINISHED' ? `<button type="button" title="Hapus" onclick="removeSymptomPill('${k}', true)">&times;</button>` : ''}
                    </span>
                `).join('')
                : `<span class="empty-state">Belum ada gejala dipilih.</span>`;

            // Negative pills
            const negBox = document.getElementById('negativePills');
            negBox.innerHTML = state.deniedSymptoms.size > 0
                ? Array.from(state.deniedSymptoms).map(k => `
                    <span class="denied-pill">
                        <span>${getFeatureLabel(k)}</span>
                        ${state.phase !== 'FINISHED' ? `<button type="button" title="Hapus" onclick="removeSymptomPill('${k}', false)">&times;</button>` : ''}
                    </span>
                `).join('')
                : `<span class="empty-state">Belum ada gejala disangkal.</span>`;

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

                    urgTitle.textContent = `Kecocokan tertinggi: ${top.diagnosis}`;
                    urgSub.textContent = u === 'Tinggi'
                        ? 'Disarankan segera periksa ke dokter/IGD.'
                        : (u === 'Sedang' ? 'Pantau gejala & konsultasikan bila berlanjut.' : 'Dapat ditangani mandiri dengan istirahat.');
                    urgPill.textContent = `Urgensi ${u}`;
                }
            }
        }

