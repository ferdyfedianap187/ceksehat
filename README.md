# CekSehat - Dashboard & Asisten Skrining Penyakit

Proyek tugas besar Kecerdasan Buatan. Aplikasi berjalan sepenuhnya di browser
(offline) dengan algoritma Naive Bayes (Laplace smoothing, alpha = 1).

## Struktur Folder

```
ceksehat/
├── index.html                  # Halaman utama (struktur HTML)
├── css/
│   ├── base.css                # Design tokens, reset, body
│   ├── header.css              # Navbar dan komponen tombol
│   ├── layout.css              # Layout dashboard 2 kolom
│   ├── live-dashboard.css      # Panel analisis live (kolom kanan)
│   ├── result-card.css         # Kartu hasil di dalam chat
│   ├── dataset-modal.css       # Modal dataset latih (48 data)
│   ├── loading-screen.css      # Overlay loading screen awal
│   └── responsive-print.css    # Responsif mobile & mode cetak PDF
└── js/
    ├── data/
    │   ├── features.js         # 16 fitur gejala, kategori, sinonim
    │   └── training-data.js    # Dataset latih (P001 - P048)
    ├── core/
    │   ├── naive-bayes.js      # Mesin Naive Bayes
    │   ├── state.js            # State aplikasi & inisialisasi
    │   ├── text-extraction.js  # Ekstraksi gejala dari teks + negasi
    │   └── follow-up.js        # Pertanyaan lanjutan dinamis
    └── ui/
        ├── symptom-chips.js    # Chip gejala & toggle live
        ├── live-dashboard.js   # Update panel analisis live
        ├── result-card.js      # Render hasil akhir & audit perhitungan
        ├── loading-screen.js   # Kontrol animasi & penutupan loading screen
        └── chat-helpers.js     # Helper pesan chat
```

## Cara Menjalankan

Buka file `index.html` langsung di browser. Tidak perlu server.
Koneksi internet hanya dibutuhkan untuk memuat font Plus Jakarta Sans dari Google Fonts.

## Urutan Pemuatan Script

Urutan `<script>` di `index.html` penting dan sudah diatur sesuai urutan asli
(data -> core -> ui). Jika menambah file JS baru, pastikan dimuat setelah
dependensinya.
