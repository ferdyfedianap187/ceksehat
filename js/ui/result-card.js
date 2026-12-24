        /* ==========================================================================
           9. HASIL AKHIR INFORMATIF ("Mengapa Hasil Ini Muncul?", Red Flags, dll.)
           ========================================================================== */
        function executeFinalPrediction() {
            if (state.safetyAlertActive) return;
            state.phase = 'FINISHED';
            setInputEnabled(false);
            updateLiveDashboard();

            const results = predictNaiveBayes(state.confirmedSymptoms, state.deniedSymptoms);
            renderResultCard(results);
        }

        function renderResultCard(results) {
            if (state.safetyAlertActive) return;
            if (isPredictionUncertain(results, state.confirmedSymptoms.size)) {
                renderUncertainResultCard(results);
                return;
            }
            const top = results[0];
            const alts = results.slice(1, 3);
            const dengueIsVisibleCandidate = results.slice(0, 3).some(result => result.diagnosis === 'Demam Berdarah (DBD)');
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
                            <span style="color:var(--primary);">${Math.round(alt.percentage)}%</span>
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
                        ${state.vulnerableContext ? '<div class="info-block amber" role="note"><strong>Perlu perhatian khusus.</strong> Karena keluhan melibatkan anak di bawah 5 tahun, lansia, atau kehamilan, hubungi tenaga kesehatan untuk arahan sebelum mengandalkan hasil skrining ini.</div>' : ''}
                        <div class="result-badges">
                            <span class="urgency-badge ${uClass}">Tingkat Urgensi: ${info.urgency}</span>
                        </div>
                        <div class="result-eyebrow">Kecocokan dengan contoh simulasi</div>
                        <h3 class="result-disease" tabindex="-1">${top.diagnosis}</h3>
                        <p class="result-desc">${info.description}</p>
                        <div class="result-meter">
                            <div class="result-meter-top">
                                <span>Skor perbandingan dengan contoh</span>
                                <strong>${Math.round(top.percentage)}%</strong>
                            </div>
                            <div class="bar-track" style="height: 9px;">
                                <div class="bar-fill" style="width:${Math.min(100, Math.max(5, top.percentage))}%; background-color:var(--primary);"></div>
                            </div>
                            <p class="result-desc score-explanation">Angka ini membandingkan pola gejala dengan contoh latihan. Ini bukan peluang medis atau diagnosis.</p>
                        </div>
                    </div>

                    <div class="result-body">
                        ${dengueIsVisibleCandidate && top.diagnosis !== 'Demam Berdarah (DBD)' ? renderDengueSafetyNotice() : ''}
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

                        <div class="info-block amber medication-note" role="note">
                            <div class="block-title">Catatan tentang Obat</div>
                            <p>Hasil ini tidak mempertimbangkan usia, kehamilan/menyusui, alergi, penyakit lain, atau obat yang sedang digunakan. Jadi, ini bukan rekomendasi obat atau dosis. Tanyakan kepada dokter atau apoteker sebelum memakai obat. Jika DBD mungkin terjadi, hindari ibuprofen dan aspirin sampai mendapat arahan tenaga kesehatan.</p>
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
                            <button type="button" class="btn btn-secondary" data-result-action="print">Cetak / Simpan Ringkasan (PDF)</button>
                            <button type="button" class="btn btn-secondary" data-result-action="reset">Mulai Konsultasi Baru</button>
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
            row.querySelector('.result-disease')?.focus();
        }

        function renderUncertainResultCard(results) {
            const dengueIsVisibleCandidate = results.slice(0, 3).some(result => result.diagnosis === 'Demam Berdarah (DBD)');
            const candidates = results.slice(0, 3).map(result => `
                <div class="diff-card">
                <div class="diff-card-top"><span>${result.diagnosis}</span><span>${Math.round(result.percentage)}%</span></div>
                </div>
            `).join('');
            const html = `
                <div class="result-card">
                    <div class="result-top">
                        ${state.vulnerableContext ? '<div class="info-block amber" role="note"><strong>Perlu perhatian khusus.</strong> Karena keluhan melibatkan anak di bawah 5 tahun, lansia, atau kehamilan, hubungi tenaga kesehatan untuk arahan sebelum mengandalkan hasil skrining ini.</div>' : ''}
                        <div class="result-badges"><span class="uncertain-badge">Belum Cukup Data</span></div>
                        <div class="result-eyebrow">Hasil Skrining Awal</div>
                        <h3 class="result-disease" tabindex="-1">Belum Bisa Dikerucutkan</h3>
                        <p class="result-desc"><strong>Belum bisa disimpulkan.</strong> Keluhan Anda masih mirip dengan beberapa kondisi di bawah ini. Periksakan ke tenaga kesehatan bila keluhan berlanjut atau memberat.</p>
                    </div>
                    <div class="result-body">
                        ${dengueIsVisibleCandidate ? renderDengueSafetyNotice() : ''}
                        <p class="result-desc">Angka di bawah hanya membandingkan pola gejala dengan contoh simulasi. Angka ini bukan peluang medis atau diagnosis.</p>
                        <div>
                            <div class="block-title">3 kecocokan teratas</div>
                            <div class="uncertain-candidates">${candidates}</div>
                        </div>
                        <p class="result-desc">Hasil ini belum cukup kuat untuk menyebut satu penyakit. Anda bisa menambahkan gejala lain yang benar-benar dirasakan atau berkonsultasi dengan tenaga kesehatan.</p>
                        <div class="result-actions">
                            <button type="button" class="btn btn-secondary" data-result-action="reset">Mulai Konsultasi Baru</button>
                            <button type="button" class="btn btn-secondary" data-result-action="print">Cetak / Simpan Ringkasan (PDF)</button>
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
            row.querySelector('.result-disease')?.focus();
        }

        function renderDengueSafetyNotice() {
            return `
                <div class="info-block amber dengue-safety-notice" role="alert">
                    <div class="block-title">Waspada demam berdarah</div>
                    <p>Demam yang turun belum tentu berarti sembuh. Fase berbahaya dapat muncul saat demam turun, sering sekitar hari ke-3 sampai ke-7 sejak gejala pertama. Segera ke IGD jika muncul satu saja tanda berikut, meskipun demam sudah turun:</p>
                    <ul class="clean-list">
                        <li><span>&#9888;</span><span>Nyeri perut hebat atau muntah terus-menerus.</span></li>
                        <li><span>&#9888;</span><span>Mimisan, gusi berdarah, muntah darah, atau BAB berdarah/hitam.</span></li>
                        <li><span>&#9888;</span><span>Napas cepat, gelisah, sangat haus, sangat lemas, atau kulit pucat dan dingin.</span></li>
                    </ul>
                    <p><strong>Hindari ibuprofen dan aspirin</strong> jika DBD mungkin terjadi, sampai mendapat arahan tenaga kesehatan.</p>
                </div>`;
        }

        function toggleAccordion(id) {
            const body = document.getElementById(id);
            const arr = document.getElementById('arr-' + id);
            body.classList.toggle('hidden');
            arr.innerHTML = body.classList.contains('hidden') ? '&#9662;' : '&#9652;';
        }

