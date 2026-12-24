# CekSehat

CekSehat adalah aplikasi skrining awal untuk tugas Kecerdasan Buatan. Aplikasi berjalan di browser dan menggunakan Naive Bayes untuk membandingkan gejala dengan contoh data latihan.

**Data latihan berisi 48 contoh simulasi, bukan data pasien.** Persentase yang ditampilkan adalah kecocokan dengan contoh latihan, bukan peluang medis atau diagnosis.

## Menjalankan aplikasi

Buka `index.html` di browser. Tidak perlu memasang paket tambahan. Koneksi internet hanya dipakai untuk memuat font; font pengganti tetap tersedia jika offline.

## Struktur proyek

```text
ceksehat/
├── index.html
├── favicon.svg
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
├── tests/
│   └── text-extraction.test.js
└── docs/
    └── planning/
        ├── perencanaan1.md
        ├── perencanaan2.md
        ├── perencanaan3.md
        ├── perencanaan4.md
        ├── perencanaan5.md
        ├── perencanaan6.md
        └── panduan-commit-push.md
```

Urutan pemuatan berkas JavaScript di `index.html` penting. Data dan fitur dimuat lebih dulu, lalu mesin dan alur aplikasi, kemudian komponen tampilan.

## Memeriksa pembacaan teks

Jika Node.js sudah terpasang, jalankan pemeriksaan kasus teks dari PowerShell:

```powershell
node tests/text-extraction.test.js
```

Contoh kalimat simulasi dan labelnya disimpan di `tests/data/symptom-examples.csv`. Saat tes berjalan, ringkasan menunjukkan hasil pada kalimat uji yang dipisahkan dari contoh pengembangan.
Percobaan Naive Bayes teks dapat dibandingkan dengan aturan pembaca gejala memakai `node tests/symptom-model-comparison.test.js`. Model itu belum dipakai aplikasi karena hasil uji simulasi dan penanganan penyangkalannya lebih buruk daripada aturan saat ini; rincian ada di [`docs/planning/perencanaan8.md`](docs/planning/perencanaan8.md).
Perubahan tampilan skor dapat diperiksa dengan `node tests/score-display.test.js`; makna dan batas angkanya dijelaskan di [`docs/planning/perencanaan9.md`](docs/planning/perencanaan9.md).
Kontrak jawaban terbatas untuk prototipe model gejala diperiksa dengan `node tests/symptom-response-contract.test.js`. Ini hanya memvalidasi struktur dan label; belum ada teks keluhan yang dikirim ke layanan luar.
Alur pertanyaan lanjutan diperiksa dengan `node tests/follow-up.test.js`; pilihan “Tidak yakin” dan perlakuan tanda bahaya dijelaskan di [`docs/planning/perencanaan11.md`](docs/planning/perencanaan11.md).
Untuk mengukur urutan tebakan kondisi pada contoh simulasi terpisah, jalankan `node tests/disease-ranking.test.js`. Batas dan hasil uji dicatat di [`docs/planning/perencanaan7.md`](docs/planning/perencanaan7.md).
Variasi gejala dari dataset Indonesia yang diterapkan dan batas lisensinya dicatat di [`docs/planning/penerapan-dataset-indonesian-medical-ner.md`](docs/planning/penerapan-dataset-indonesian-medical-ner.md).

## Dokumentasi perencanaan

Dokumen perencanaan berada di `docs/planning/`. Rencana pengembangan data dan skrining terbaru ada di [`docs/planning/perencanaan5.md`](docs/planning/perencanaan5.md).
Rencana perbaikan pembacaan keluhan ada di [`docs/planning/perencanaan6.md`](docs/planning/perencanaan6.md).
Lima rencana pengembangan AI berikutnya:

- [Perencanaan 7: Menguji hasil tebakan penyakit](docs/planning/perencanaan7.md)
- [Perencanaan 8: Memakai contoh kalimat untuk melatih pembaca gejala](docs/planning/perencanaan8.md)
- [Perencanaan 9: Menjelaskan angka persentase dengan jujur](docs/planning/perencanaan9.md)
- [Perencanaan 10: Memahami kalimat pengguna dengan lebih luas](docs/planning/perencanaan10.md)
- [Perencanaan 11: Membuat pertanyaan lanjutan lebih membantu](docs/planning/perencanaan11.md)
Panduan menyimpan perubahan ke GitHub ada di [`docs/planning/panduan-commit-push.md`](docs/planning/panduan-commit-push.md).
