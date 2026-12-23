# Perencanaan 2: Penyederhanaan Tampilan & Bahasa Ramah Awam — CekSehat

Dokumen ini berisi rencana pembersihan seluruh istilah teknis (metode AI, rumus, dataset, pengkodean fitur) dari tampilan utama **CekSehat**, agar pengguna awam dapat langsung fokus pada **keluhan, gejala, dan informasi kesehatan** tanpa kebingungan.

---

## 1. Tujuan & Prinsip Utama
- **Fokus ke pengguna awam:** Setiap teks di layar menggunakan Bahasa Indonesia yang sederhana, natural, dan mudah dipahami siapa saja.
- **Tidak menampilkan metode atau data:** Tidak ada penyebutan *"Naive Bayes"*, *"Laplace smoothing"*, *"dataset"*, *"posterior"*, *"likelihood"*, *"Ya = 1 / Tidak = 0"*, maupun *"16 fitur"* di antarmuka pengguna.
- **Mesin AI tetap berjalan penuh di balik layar:** Perubahan ini **tidak menghapus atau melemahkan** algoritma Naive Bayes, dataset latih, maupun logika pertanyaan lanjutan — semuanya tetap bekerja normal di belakang layar.

---

## 2. Daftar Lengkap Perubahan per File

### A. `index.html`
| Bagian | Sebelum | Sesudah |
| :--- | :--- | :--- |
| Link CSS tidak terpakai | `<link rel="stylesheet" href="css/dataset-modal.css">` | **Hapus** (karena modal dataset tidak digunakan di tampilan utama) |
| Meta Header Chat | `Naive Bayes • 100% Offline` | `Skrining Awal • Siap Membantu` |
| Tab Kategori Gejala | `Semua (16)` | `Semua Gejala` |
| Label Gejala Positif (panel kanan) | `Terkonfirmasi Dialami (Ya = 1)` | `Gejala yang Dialami` |
| Label Gejala Negatif (panel kanan) | `Tidak Dialami (Tidak = 0)` | `Gejala yang Tidak Dialami` |
| Judul Grafik (panel kanan) | `Perbandingan Probabilitas Real-Time` | `Kemungkinan Sementara` |
| Subjudul Urgensi Default | `Masukkan gejala di kolom chat untuk memulai analisis real-time.` | `Ceritakan atau pilih gejala Anda di sebelah kiri untuk mulai mengecek.` |
| Placeholder Input (opsional) | `Ketik keluhan (misal: saya demam, batuk, tapi tidak flu)...` | Tetap natural (sudah ramah awam) |
| Loading Meta (jika diaktifkan lagi) | `Naive Bayes • 100% Offline` | Biarkan tetap terkomentar / nonaktif |

### B. `js/core/state.js`
| Bagian | Sebelum | Sesudah |
| :--- | :--- | :--- |
| Pesan Sambutan | `...Panel di sebelah kanan akan langsung memperbarui analisis secara real-time.` | `...Ringkasan dan kemungkinan sementara akan langsung muncul di sebelah kanan.` |

### C. `js/core/text-extraction.js`
| Bagian | Sebelum | Sesudah |
| :--- | :--- | :--- |
| Pesan gejala tidak dikenali | `Mohon maaf, keluhan tersebut belum cocok dengan 16 fitur gejala kami. Silakan ketik kata kunci seperti ...` | `Mohon maaf, keluhan tersebut belum saya kenali. Coba sebutkan gejala seperti ... atau pilih dari tombol di bawah.` |
| Pesan mulai tanya jawab | `...panel Analisis Real-Time di sebelah kanan telah diperbarui. Saya akan mengajukan maksimal 3 pertanyaan singkat untuk memperjelas hasil.` | `...gejala Anda sudah saya catat. Saya akan mengajukan maksimal 3 pertanyaan singkat supaya hasilnya lebih tepat.` |

### D. `js/ui/live-dashboard.js`
| Bagian | Sebelum | Sesudah |
| :--- | :--- | :--- |
| Subjudul urgensi saat kosong | `Masukkan gejala di kolom chat untuk memulai analisis real-time.` | `Ceritakan atau pilih gejala Anda di sebelah kiri untuk mulai mengecek.` |
| Penamaan badge fase | `Tanya Jawab Aktif` / `Analisis Selesai` | `Pertanyaan Lanjutan` / `Selesai` (lebih ringan & singkat) |

### E. `js/ui/result-card.js`
| Bagian | Sebelum | Sesudah |
| :--- | :--- | :--- |
| Label meteran utama | `Probabilitas Posterior Naive Bayes` | `Tingkat Kecocokan` |
| Alasan gejala positif | `...sangat mendukung indikasi ${top.diagnosis} (${d.countInClass} dari ${d.classTotal} kasus di dataset).` | `...merupakan gejala yang sering muncul pada ${top.diagnosis}.` |
| Alasan gejala negatif | `Tidak adanya ... menurunkan kemungkinan penyakit lain yang identik dengan gejala tersebut.` | `Tidak adanya ... membantu membedakan kondisi ini dari keluhan lain yang mirip.` |
| Accordion Audit Perhitungan | `Audit Perhitungan Naive Bayes (Laplace Smoothing α = 1)` beserta tabel `Prior`, `Frekuensi Kelas`, `Rumus Laplace`, `Likelihood`, `Skor Mentah`, `Posterior` | **Hapus dari tampilan utama pengguna** |
| Disclaimer Medis | `...berbasis algoritma Naive Bayes dari 48 dataset latih untuk tujuan edukasi/akademik dan bukan pengganti diagnosis dokter.` | `Hasil ini adalah skrining awal otomatis untuk informasi, bukan pengganti diagnosis dokter. Jika gejala berat atau berlanjut, segera periksa ke tenaga kesehatan.` |

### F. Pembersihan Kecil & Dokumentasi
- **`css/dataset-modal.css`**: Dilepas dari `index.html`. File fisiknya boleh dibiarkan dulu (atau dihapus nanti jika sudah yakin tidak dibutuhkan).
- **`css/result-card.css`**: CSS khusus `.accordion`, `.nb-table`, `.formula-log` bisa tetap dibiarkan aman (tidak mengganggu) atau dirapikan sekalian bila perlu.
- **`README.md`**: Tetap dokumentasikan secara teknis untuk kebutuhan dosen/developer (karena `README.md` bukan halaman yang dilihat pengguna awam).

---

## 3. Yang Tidak Diubah
- `js/data/features.js` — 16 gejala, sinonim, dan informasi 8 penyakit tetap utuh.
- `js/data/training-data.js` — 48 data latih tetap utuh di balik layar.
- `js/core/naive-bayes.js` — Mesin Naive Bayes (Laplace smoothing `alpha = 1`) tetap bekerja persis sama.
- `js/core/follow-up.js` — Logika pertanyaan lanjutan pintar tetap berjalan sama.
- `css/loading-screen.css` & `js/ui/loading-screen.js` — *Loading screen* spinner → ceklis yang sudah selesai tetap dipertahankan.

---

## 4. Tahapan Implementasi
- [x] **Tahap 1:** Perbarui teks & lepas `dataset-modal.css` di `index.html`.
- [x] **Tahap 2:** Sederhanakan pesan di `js/core/state.js` dan `js/core/text-extraction.js`.
- [x] **Tahap 3:** Sederhanakan label status & teks kosong di `js/ui/live-dashboard.js`.
- [x] **Tahap 4:** Bersihkan istilah teknis & hapus blok *accordion* audit Naive Bayes di `js/ui/result-card.js`.
- [x] **Tahap 5:** Cek sintaks seluruh file JS (`node --check`) dan pastikan alur chat dari awal hingga hasil akhir tetap berjalan lancar.
- [ ] **Tahap 6:** Verifikasi visual langsung di browser (pastikan tidak ada kata *Naive Bayes*, *Laplace*, *dataset*, *posterior*, *likelihood*, atau *Ya = 1 / Tidak = 0* yang tersisa di layar).

---

## 5. Kriteria Keberhasilan
- Tidak ada istilah AI, statistik, rumus, atau penyebutan *dataset* di tampilan web utama.
- Semua teks terasa natural, ramah, dan langsung dimengerti orang awam.
- Fungsi skrining (ketik keluhan, negasi, pilih *chip*, 3 pertanyaan lanjutan, grafik *real-time*, kartu hasil akhir, dan cetak PDF) tetap berjalan 100% normal.
- Untuk kebutuhan penilaian dosen AI, seluruh penjelasan metode dan struktur kode tetap tercatat rapi di `README.md` (dan ke depannya bisa ditambah laporan/script evaluasi terpisah di luar tampilan web).
