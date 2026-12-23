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
            const top = results[0];
            const alts = results.slice(1, 3);
            const info = DISEASE_INFO[top.diagnosis];
            const uClass = info.urgency === 'Tinggi' ? 'high' : (info.urgency === 'Sedang' ? 'medium' : 'low');

            // 1) Kontribusi gejala terkonfirmasi (likelihood terbesar pada kelas pemenang)
            const topPositiveFactors = top.details
                .filter(d => d.value === 1)
                .sort((a, b) => b.likelihood - a.likelihood)
                .map(d => `<li><span style="color:var(--primary);font-weight:700;">+</span><span><strong>${d.label}</strong> sangat mendukung indikasi ${top.diagnosis} (${d.countInClass} dari ${d.classTotal} kasus di dataset).</span></li>`);

            // 2) Gejala yang disangkal pengguna (membantu menyingkirkan kandidat lain)
            const deniedFactors = top.details
                .filter(d => d.value === 0)
                .map(d => `<li><span style="color:var(--text-muted);font-weight:700;">−</span><span>Tidak adanya <strong>${d.label}</strong> menurunkan kemungkinan penyakit lain yang identik dengan gejala tersebut.</span></li>`);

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

            const accId = 'acc-' + Date.now();
            const likelihoodTerms = top.details.map(d => d.likelihood.toFixed(4)).join(' × ');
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
                                <span>Probabilitas Posterior Naive Bayes</span>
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

                        <!-- Accordion Audit Perhitungan Naive Bayes -->
                        <div class="accordion">
                            <button type="button" class="accordion-btn" onclick="toggleAccordion('${accId}')">
                                <span>Audit Perhitungan Naive Bayes (Laplace Smoothing &alpha; = 1)</span>
                                <span id="arr-${accId}">&#9662;</span>
                            </button>
                            <div id="${accId}" class="accordion-body hidden">
                                <p>Prior kelas <strong>${top.diagnosis}</strong>: <code>P(C) = ${top.classCount}/${top.totalSamples} = ${top.prior.toFixed(4)}</code></p>
                                <div style="overflow-x: auto;">
                                    <table class="nb-table">
                                        <thead>
                                            <tr>
                                                <th>Gejala (X_i)</th>
                                                <th>Nilai</th>
                                                <th>Frekuensi Kelas</th>
                                                <th>Rumus Laplace</th>
                                                <th>Likelihood</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${top.details.map(d => {
                                                const freq = d.value === 1 ? d.countInClass : (d.classTotal - d.countInClass);
                                                return `<tr>
                                                    <td><strong>${d.label}</strong></td>
                                                    <td>${d.value}</td>
                                                    <td>${freq} / ${d.classTotal}</td>
                                                    <td>(${freq} + 1) / (${d.classTotal} + 2)</td>
                                                    <td><strong>${d.likelihood.toFixed(4)}</strong></td>
                                                </tr>`;
                                            }).join('')}
                                        </tbody>
                                    </table>
                                </div>
                                <div class="formula-log">
                                    <div>Skor(${top.diagnosis}) = ${top.prior.toFixed(4)} × ${likelihoodTerms}</div>
                                    <div>Skor Mentah = ${top.score.toExponential(6)}</div>
                                    <div style="color:#5EEAD4;margin-top:4px;border-top:1px solid #334155;padding-top:4px;">
                                        Posterior P(${top.diagnosis} | X) = ${top.percentage.toFixed(1)}%
                                    </div>
                                </div>
                            </div>
                        </div>

                        <p style="font-size:11.8px;color:var(--text-muted);">
                            <strong>Disclaimer Medis:</strong> Hasil ini merupakan prediksi awal berbasis algoritma Naive Bayes dari 48 dataset latih untuk tujuan edukasi/akademik dan bukan pengganti diagnosis dokter.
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

        function toggleAccordion(id) {
            const body = document.getElementById(id);
            const arr = document.getElementById('arr-' + id);
            body.classList.toggle('hidden');
            arr.innerHTML = body.classList.contains('hidden') ? '&#9662;' : '&#9652;';
        }

