# CekSehat

CekSehat adalah prototipe skrining awal untuk tugas Kecerdasan Buatan. Aplikasi berjalan di browser dan memakai Naive Bayes untuk membandingkan gejala dengan 48 contoh simulasi.

CekSehat bukan alat diagnosis. Contoh latihan bukan data pasien; skor hanya menunjukkan kecocokan pola dengan contoh simulasi, bukan peluang medis. Aplikasi tidak menentukan perawatan atau dosis obat.

## Menjalankan aplikasi

Buka `index.html` di browser. Tidak perlu memasang paket atau menjalankan server. Koneksi internet hanya dipakai untuk font; font pengganti tersedia jika offline. Fitur skrining membutuhkan JavaScript aktif.

## Menjalankan semua tes

Pasang Node.js, lalu dari folder proyek jalankan:

```powershell
npm test
```

Perintah menjalankan semua `*.test.js` di `tests/` dan mengembalikan kode gagal jika sedikitnya satu tes gagal. Tidak ada dependensi npm tambahan.

Daftar tes:

- `tests/accessibility.test.js`: memeriksa label input, pengumuman chat, fokus keyboard, dan pesan tanpa JavaScript.
- `tests/disease-ranking.test.js`: mengukur 24 contoh uji terpisah dan memastikan akurasi peringkat pertama tidak turun di bawah baseline 17/24 (70,8%). Baseline bukan klaim medis.
- `tests/follow-up.test.js`: memeriksa penyimpanan jawaban, pencegahan antrean pertanyaan ganda, dan penghentian saat tanda bahaya.
- `tests/leave-one-out.test.js`: evaluasi 48 baris dengan leave-one-out; tiap putaran memakai 47 baris untuk melatih dan satu baris untuk pengujian.
- `tests/score-display.test.js`: memeriksa tampilan tanpa gejala, pembulatan angka, dan batas kapan hasil dianggap belum cukup jelas.
- `tests/symptom-model-comparison.test.js`: membandingkan pembaca aturan aplikasi dengan model teks percobaan.
- `tests/symptom-response-contract.test.js`: memeriksa format kontrak keluaran percobaan.
- `tests/text-extraction.test.js`: memeriksa sinonim, negasi, tanda bahaya, konteks ambigu, dan 40 contoh teks uji.

Data uji dan contoh latihan dibuat oleh tim proyek yang sama, sehingga angka evaluasi hanya berguna sebagai pemeriksaan konsistensi internal. Hasil leave-one-out terbaru tercatat pada `docs/planning/perencanaan7.md`.

## Struktur proyek

```text
ceksehat/
├── index.html
├── favicon.svg
├── package.json
├── css/
│   ├── base.css
│   ├── header.css
│   ├── layout.css
│   ├── live-dashboard.css
│   ├── loading-screen.css
│   ├── responsive-print.css
│   └── result-card.css
├── js/
│   ├── core/
│   │   ├── follow-up.js
│   │   ├── naive-bayes.js
│   │   ├── state.js
│   │   └── text-extraction.js
│   ├── data/
│   │   ├── features.js
│   │   └── training-data.js
│   └── ui/
│       ├── chat-helpers.js
│       ├── live-dashboard.js
│       ├── loading-screen.js
│       ├── result-card.js
│       └── symptom-chips.js
├── experiments/
│   ├── symptom-response-contract.js
│   └── symptom-text-model.js
├── tests/
│   ├── data/
│   │   ├── disease-ranking.csv
│   │   └── symptom-examples.csv
│   ├── accessibility.test.js
│   ├── disease-ranking.test.js
│   ├── follow-up.test.js
│   ├── leave-one-out.test.js
│   ├── run-all.js
│   ├── score-display.test.js
│   ├── symptom-model-comparison.test.js
│   ├── symptom-response-contract.test.js
│   ├── test-config.js
│   └── text-extraction.test.js
└── docs/planning/
    ├── panduan-commit-push.md
    ├── penerapan-dataset-indonesian-medical-ner.md
    ├── perencanaan1.md ... perencanaan11.md
    └── qa-manual.md
```

Urutan `<script>` di `index.html` penting: fitur dan data dimuat sebelum mesin prediksi dan alur aplikasi.

## Berkas eksperimen

`experiments/symptom-text-model.js` dan `experiments/symptom-response-contract.js` hanya dipakai oleh tes perbandingan/kontrak. Keduanya bukan bagian dari alur aplikasi utama. Tesnya tetap dijalankan oleh `npm test`.

## Pemeriksaan manual browser

Daftar pemeriksaan desktop, ponsel, keyboard, tanda bahaya, pertanyaan lanjutan, cetak, dan JavaScript mati ada di [`docs/planning/qa-manual.md`](docs/planning/qa-manual.md). Pemeriksaan browser manual perlu dilakukan di perangkat/browser yang ingin dipakai; tes otomatis tidak menggantikan pemeriksaan itu.

## Rencana pengembangan

Semua dokumen rencana ada di `docs/planning/`:

- [Perencanaan 1](docs/planning/perencanaan1.md)
- [Perencanaan 2](docs/planning/perencanaan2.md)
- [Perencanaan 3](docs/planning/perencanaan3.md)
- [Perencanaan 4](docs/planning/perencanaan4.md)
- [Perencanaan 5: sumber dan kualitas data](docs/planning/perencanaan5.md)
- [Perencanaan 6: pembacaan teks keluhan](docs/planning/perencanaan6.md)
- [Perencanaan 7: evaluasi dan hasil skrining](docs/planning/perencanaan7.md)
- [Perencanaan 8: model teks percobaan](docs/planning/perencanaan8.md)
- [Perencanaan 9: penjelasan skor](docs/planning/perencanaan9.md)
- [Perencanaan 10: pemahaman input](docs/planning/perencanaan10.md)
- [Perencanaan 11: pertanyaan lanjutan](docs/planning/perencanaan11.md)
- [Panduan commit dan push](docs/planning/panduan-commit-push.md)
- [Catatan penerapan dataset](docs/planning/penerapan-dataset-indonesian-medical-ner.md)
