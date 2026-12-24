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

## Dokumentasi perencanaan

Dokumen perencanaan berada di `docs/planning/`. Rencana pengembangan data dan skrining terbaru ada di [`docs/planning/perencanaan5.md`](docs/planning/perencanaan5.md).
Rencana perbaikan pembacaan keluhan ada di [`docs/planning/perencanaan6.md`](docs/planning/perencanaan6.md).
Rencana agar chatbot lebih memahami beragam cara pengguna menyebut gejala ada di [`docs/planning/perencanaan7.md`](docs/planning/perencanaan7.md).
Panduan menyimpan perubahan ke GitHub ada di [`docs/planning/panduan-commit-push.md`](docs/planning/panduan-commit-push.md).
