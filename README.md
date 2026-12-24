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
└── docs/
    └── planning/
        ├── perencanaan1.md
        ├── perencanaan2.md
        ├── perencanaan3.md
        ├── perencanaan4.md
        └── perencanaan5.md
```

Urutan pemuatan berkas JavaScript di `index.html` penting. Data dan fitur dimuat lebih dulu, lalu mesin dan alur aplikasi, kemudian komponen tampilan.

## Dokumentasi perencanaan

Dokumen perencanaan berada di `docs/planning/`. Rencana pengembangan data dan skrining terbaru ada di [`docs/planning/perencanaan5.md`](docs/planning/perencanaan5.md).
