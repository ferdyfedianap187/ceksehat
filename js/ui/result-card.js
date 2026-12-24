        /* ==========================================================================
           9. HASIL AKHIR INFORMATIF ("Mengapa Hasil Ini Muncul?", Red Flags, dll.)
           ========================================================================== */
        function executeFinalPrediction() {
            state.phase = 'FINISHED';
            setInputEnabled(false);
            updateLiveDashboard();

            const results = predictNaiveBayes(state.confirmedSymptoms, state.deniedSymptoms);
            renderResultCard(results);
        }

        function getConfidenceLabel(pct) {
            if (pct >= 65) return 'Kecocokan Tinggi';
            if (pct >= 35) return 'Kecocokan Sedang';
            return 'Kecocokan Awal';
        }

        function renderResultCard(results) {
            const totalActive = state.confirmedSymptoms.size + state.deniedSymptoms.size;
            if (isPredictionUncertain(results, totalActive)) {
                renderUncertainResultCard(results);
                return;
            }
            const top = results[0];
            const alts = results.slice(1, 3);
            const info = DISEASE_INFO[top.diagnosis];
            const uClass = info.urgency === 'Tinggi' ? 'high' : (info.urgency === 'Sedang' ? 'medium' : 'low');

            // 1) Kontribusi gejala terkonfirmasi (paling mendukung indikasi utama)
            const topPositiveFactors = top.details
                .filter(d => d.value === 1)
                .sort((a, b) => b.likelihood - a.likelihood)
                .map(d => `<li><span style="color:var(--primary);font-weight:700;">+</span><span><strong>${d.label}</strong> merupakan gejala yang sering muncul pada ${top.diagnosis}.</span></li>`);

            // 2) Gejala yang disangkal pengguna (membantu membedakan dari kondisi lain)
            const deniedFactors = top.details
                .filter(d => d.value === 0)
                .map(d => `<li><span style="color:var(--text-muted);font-weight:700;">−</span><span>Tidak adanya <strong>${d.label}</strong> membantu membedakan kondisi ini dari keluhan lain yang mirip.</span></li>`);

            const whyList = [...topPositiveFactors, ...deniedFactors].join('') || `<li>Gejala yang dimasukkan masih minimal.</li>`;

            // 3) Perbandingan gejala pembeda dengan kandidat 2 & 3
            const diffHtml = alts.map(alt => {
                const topStats = NB_MODEL.classStats[top.diagnosis];
                const altStats = NB_MODEL.classStats[alt.diagnosis];
                const bestDiff = SYMPTOM_FEATURES
                    .map(f => ({
                        label: f.label,
                        diff: Math.abs(topStats.likelihoodYes[f.key] - altStats.likelihoodYes[f.key]),
                        higherInAlt: altStats.likelihoodYes[f.key] > topStats.likelihoodYes[f.key]
                    }))
                    .sort((a, b) => b.diff - a.diff)[0];

                return `
                    <div class="diff-card">
                        <div class="diff-card-top">
                            <span>${alt.diagnosis}</span>
                            <span style="color:var(--primary);">${alt.percentage.toFixed(1)}%</span>
                        </div>
                        <div class="diff-note">
                            Gejala pembeda utama: <strong>${bestDiff.label}</strong> (${bestDiff.higherInAlt ? `lebih khas pada ${alt.diagnosis}` : `lebih khas pada ${top.diagnosis}`}).
                        </div>
                    </div>
                `;
            }).join('');

            const showClinicBtn = info.urgency === 'Sedang' || info.urgency === 'Tinggi';

            const html = `
                <div class="result-card">
                    <div class="result-top">
                        <div class="result-badges">
                            <span class="urgency-badge ${uClass}">Tingkat Urgensi: ${info.urgency}</span>
                            <span class="conf-label">${getConfidenceLabel(top.percentage)}</span>
                        </div>
                        <div class="result-eyebrow">Indikasi Utama Berdasarkan Gejala Anda</div>
                        <h3 class="result-disease">${top.diagnosis}</h3>
                        <p class="result-desc">${info.description}</p>
                        <div class="result-meter">
                            <div class="result-meter-top">
                                <span>Kecocokan dengan Data Simulasi</span>
                                <strong>${top.percentage.toFixed(1)}%</strong>
                            </div>
                            <div class="bar-track" style="height: 9px;">
                                <div class="bar-fill" style="width:${Math.min(100, Math.max(5, top.percentage))}%; background-color:var(--primary);"></div>
                            </div>
                        </div>
                    </div>

                    <div class="result-body">
                        <!-- Mengapa Hasil Ini Muncul? -->
                        <div class="info-block teal">
                            <div class="block-title">Mengapa Hasil Ini Muncul?</div>
                            <ul class="clean-list">${whyList}</ul>
                        </div>

                        <!-- Langkah Awal Mandiri -->
                        <div class="info-block">
                            <div class="block-title">Langkah Awal Mandiri</div>
                            <ul class="clean-list">
                                ${info.solutions.map(s => `<li><span style="color:var(--primary);font-weight:700;">&bull;</span><span>${s}</span></li>`).join('')}
                            </ul>
                        </div>

                        <!-- Do & Don't -->
                        <div class="two-col">
                            <div class="info-block green">
                                <div class="block-title">Yang Dianjurkan (Do)</div>
                                <ul class="clean-list">
                                    ${info.recommended.map(s => `<li><span>&#10003;</span><span>${s}</span></li>`).join('')}
                                </ul>
                            </div>
                            <div class="info-block red">
                                <div class="block-title">Yang Dihindari (Don't)</div>
                                <ul class="clean-list">
                                    ${info.notRecommended.map(s => `<li><span>&times;</span><span>${s}</span></li>`).join('')}
                                </ul>
                            </div>
                        </div>

                        <!-- Tanda Bahaya (Red Flags) -->
                        <div class="info-block amber">
                            <div class="block-title">Tanda Bahaya (Red Flags) &mdash; Segera ke Dokter/IGD Jika...</div>
                            <ul class="clean-list">
                                ${info.redFlags.map(s => `<li><span>&#9888;</span><span>${s}</span></li>`).join('')}
                            </ul>
                        </div>

                        <!-- Perbandingan Kandidat Lain -->
                        <div>
                            <div class="block-title">Perbandingan dengan Kandidat Lain</div>
                            <div class="two-col">${diffHtml}</div>
                        </div>

                        <!-- Tombol Aksi -->
                        <div class="result-actions">
                            ${showClinicBtn ? `<a href="https://www.google.com/maps/search/klinik+atau+IGD+terdekat" target="_blank" rel="noopener noreferrer" class="btn ${info.urgency === 'Tinggi' ? 'btn-danger' : 'btn-primary'}">Cari Klinik / IGD Terdekat</a>` : ''}
                            <button type="button" class="btn btn-secondary" onclick="window.print()">Cetak / Simpan Ringkasan (PDF)</button>
                            <button type="button" class="btn btn-secondary" onclick="resetConsultation()">Mulai Konsultasi Baru</button>
                        </div>

                        <p style="font-size:11.8px;color:var(--text-muted);">
                            <strong>Catatan:</strong> Contoh latihan dibuat untuk simulasi, bukan dari pasien. Persentase menunjukkan kecocokan dengan contoh tersebut, bukan peluang medis atau diagnosis. Jika gejala berat atau berlanjut, segera periksa ke tenaga kesehatan.
                        </p>
                    </div>
                </div>
            `;

            const chat = document.getElementById('chatMessages');
            const row = document.createElement('div');
            row.className = 'msg-row result-row';
            row.innerHTML = html;
            chat.appendChild(row);
            chat.scrollTop = chat.scrollHeight;
        }

        function renderUncertainResultCard(results) {
            const candidates = results.slice(0, 3).map(result => `
                <div class="diff-card">
                    <div class="diff-card-top"><span>${result.diagnosis}</span><span>${result.percentage.toFixed(1)}%</span></div>
                </div>
            `).join('');
            const html = `
                <div class="result-card">
                    <div class="result-top">
                        <div class="result-badges"><span class="uncertain-badge">Belum Cukup Data</span></div>
                        <div class="result-eyebrow">Hasil Skrining Awal</div>
                        <h3 class="result-disease">Belum Bisa Dikerucutkan</h3>
                        <p class="result-desc">Keluhan yang Anda sebutkan masih mirip dengan beberapa kondisi sekaligus.</p>
                    </div>
                    <div class="result-body">
                        <div>
                            <div class="block-title">3 kemungkinan terdekat</div>
                            <div class="uncertain-candidates">${candidates}</div>
                        </div>
                        <p class="result-desc">Persentase hanya membandingkan gejala dengan contoh simulasi, bukan peluang medis. Periksa ke tenaga kesehatan bila keluhan mengganggu atau memberat, atau mulai ulang dengan menambahkan gejala lain yang dirasakan.</p>
                        <div class="result-actions">
                            <button type="button" class="btn btn-secondary" onclick="resetConsultation()">Mulai Konsultasi Baru</button>
                            <button type="button" class="btn btn-secondary" onclick="window.print()">Cetak / Simpan Ringkasan (PDF)</button>
                        </div>
                        <p style="font-size:11.8px;color:var(--text-muted);"><strong>Catatan:</strong> Hasil ini adalah skrining awal otomatis untuk informasi, bukan pengganti diagnosis tenaga kesehatan.</p>
                    </div>
                </div>`;
            const row = document.createElement('div');
            row.className = 'msg-row result-row';
            row.innerHTML = html;
            const chat = document.getElementById('chatMessages');
            chat.appendChild(row);
            chat.scrollTop = chat.scrollHeight;
        }

        function toggleAccordion(id) {
            const body = document.getElementById(id);
            const arr = document.getElementById('arr-' + id);
            body.classList.toggle('hidden');
            arr.innerHTML = body.classList.contains('hidden') ? '&#9662;' : '&#9652;';
        }

