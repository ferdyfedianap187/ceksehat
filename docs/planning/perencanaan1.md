# Perencanaan Penambahan Loading Screen — CekSehat

Dokumen ini berisi rencana desain dan implementasi *loading screen* untuk aplikasi **CekSehat**, dengan tampilan yang selaras dengan tema dashboard (**Clinical & Editorial Clean**) dan tetap berjalan **100% offline**.

---

## 1. Tujuan
- Memberikan pengalaman awal (*first impression*) yang rapi, profesional, dan konsisten dengan identitas visual CekSehat saat aplikasi pertama kali dibuka.
- Menghindari *flash* konten yang belum siap sebelum JavaScript selesai menginisialisasi tampilan chat dan dashboard.

---

## 2. Konsep Desain (Menyesuaikan Tema Dashboard)
Seluruh warna, tipografi, sudut, dan bayangan mengikuti *design tokens* yang sudah ada di `css/base.css` agar terasa sebagai satu kesatuan:

| Elemen | Token / Nilai (dari `css/base.css`) | Penerapan pada Loading Screen |
| :--- | :--- | :--- |
| **Latar Belakang** | `--bg-page` (`#F4F6F8`) | Latar penuh (*full-viewport overlay*) yang sama dengan halaman dashboard |
| **Kartu / Kontainer** | `--bg-card` (`#FFFFFF`), `--border` (`#E2E8F0`), `--radius-lg` (`14px`), `--shadow-md` | Opsional kartu tengah minimalis agar serasi dengan kartu di kolom kanan |
| **Warna Utama** | `--primary` (`#0F766E`) | Ikon logo CekSehat, *spinner* / indikator *progress*, dan aksen utama |
| **Warna Pendukung** | `--primary-light` (`#F0FDFA`), `--primary-border` (`#CCFBF1`) | Latar *track* atau efek *pulse* halus di sekitar logo |
| **Teks Judul** | `--text-main` (`#1E293B`), `Plus Jakarta Sans` Bold | Teks brand **"CekSehat"** |
| **Teks Subjudul / Status** | `--text-muted` (`#64748B`), `Plus Jakarta Sans` Medium | Pesan singkat berupa loading") |

### Elemen Visual di Dalam Loading Screen
1. **Logo CekSehat** (SVG ikon tanda tambah `+` yang sama dengan `header` di `index.html`) dengan animasi *pulse* lembut.
2. **Judul & Subjudul:** `CekSehat` + `Asisten Skrining & Dashboard Analisis Penyakit`.
3. **Indikator Pemuatan (Spinner Lingkaran → Ceklis):**
   - Menggunakan *loading indicator* berbentuk **lingkaran (*ring spinner*)** berwarna `--primary` di atas *track* `--primary-border` yang **terus berputar** selama proses pemuatan berlangsung.
   - Setelah waktu/proses pemuatan selesai, lingkaran berhenti berputar dan **berubah menjadi ikon ceklis (✓)** berwarna `--primary` / `--green` (dengan latar `--green-bg` dan animasi *draw* / *pop* singkat) sebelum *loading screen* menutup.
4. **Teks Status Dinamis (ringkas):**
   - *Mohon Tunggu*
   - *"Siap digunakan!"* (muncul bersamaan dengan transisi lingkaran menjadi ceklis)
5. **Label Kecil di Bawah:** `Naive Bayes • 100% Offline` (serasi dengan header panel chat).

---

## 3. Alur & Perilaku Teknis
1. **Saat `index.html` pertama kali dimuat:**
   - Elemen `#loadingScreen` tampil paling atas (`position: fixed; inset: 0; z-index: 9999;`).
   - Scroll halaman dikunci sementara (`overflow: hidden` pada `body`) selama *loading screen* aktif.
2. **Selama Inisialisasi (`window.onload` di `js/core/state.js`):**
   - Sistem menjalankan `trainNaiveBayes(TRAINING_DATASET)`, merender *symptom chips*, dan memanggil `resetConsultation()`.
   - Spinner lingkaran terus berputar sambil teks status *Mohon Tunggu* ditampilkan.
3. **Durasi, Animasi Ceklis & Transisi Keluar:**
   - Selama ±1.0–1.2 detik awal, *ring spinner* terus berputar menampilkan proses pemuatan.
   - Setelah waktu selesai, tambahkan *class* `.is-done` untuk menghentikan putaran lingkaran dan memunculkan **ikon ceklis (✓)** dengan animasi *stroke-dashoffset* / *scale* selama **±450–600 ms** bersamaan dengan status *"Siap digunakan!"*.
   - Setelah ceklis tampil singkat, tambahkan *class* `.is-hidden` untuk animasi *fade-out* (`opacity: 0` + sedikit `transform: scale(0.98)`) selama **350–400 ms**.
   - Total durasi tetap nyaman: sekitar **1.6 – 1.9 detik** dari awal sampai tertutup penuh.
   - Setelah transisi selesai, sembunyikan penuh (`display: none`) dan aktifkan kembali *scroll* halaman.
4. **Pertimbangan Khusus:**
   - **Aksesibilitas:** Mendukung `@media (prefers-reduced-motion: reduce)` dengan mengurangi/menonaktifkan animasi *pulse*.
   - **Atribut ARIA:** Gunakan `role="status"` dan `aria-live="polite"` pada kontainer loading.
   - **Mode Cetak PDF:** Sembunyikan `#loadingScreen` di dalam `@media print` (`css/responsive-print.css`).
   - **Fallback Aman:** Jika terjadi kendala pada *event* animasi, pastikan ada pengaman `setTimeout` agar *loading screen* tidak pernah tersangkut (*stuck*).

---

## 4. Rencana Perubahan File
Mengikuti struktur folder modular yang sudah ada di proyek:

| Status | File | Keterangan |
| :--- | :--- | :--- |
| **Baru** | `css/loading-screen.css` | Style *overlay*, kartu/logo, animasi *pulse*, *ring spinner* berputar, transisi ceklis (`.is-done`), *fade-out*, dan *reduced-motion* |
| **Baru** | `js/ui/loading-screen.js` | Fungsi pengatur teks status, perpindahan *state* spinner ke ceklis (`markDone()`), durasi minimum, transisi keluar, dan *cleanup* |
| **Ubah** | `index.html` | Tambahkan `<link rel="stylesheet" href="css/loading-screen.css">`, markup `#loadingScreen` (termasuk *spinner* lingkaran + SVG ikon ceklis), dan `<script src="js/ui/loading-screen.js"></script>` |
| **Ubah** | `js/core/state.js` | Hubungkan `window.onload` untuk memanggil fungsi selesai dari `loading-screen.js` setelah model siap |
| **Ubah** | `css/responsive-print.css` | Tambahkan aturan `#loadingScreen { display: none !important; }` pada blok `@media print` |
| **Ubah** | `README.md` | Tambahkan `css/loading-screen.css` dan `js/ui/loading-screen.js` ke dokumentasi struktur folder |

> **Catatan urutan script:** Pastikan `js/ui/loading-screen.js` dimuat sebelum `js/core/state.js` atau dipastikan sudah tersedia saat `window.onload` berjalan.

---

## 5. Tahapan Implementasi
- [x] **Tahap 1 — Styling:** Buat `css/loading-screen.css` dengan seluruh token dari `css/base.css`.
- [x] **Tahap 2 — Markup HTML:** Tambahkan struktur HTML `#loadingScreen` dan link CSS/JS di `index.html`.
- [x] **Tahap 3 — Logika JS:** Buat `js/ui/loading-screen.js` untuk animasi *progress bar*, perubahan teks status, dan transisi penutupan otomatis.
- [x] **Tahap 4 — Integrasi:** Sambungkan inisialisasi di `js/core/state.js` dan pastikan *scroll* halaman kembali normal setelah *loading* selesai.
- [x] **Tahap 5 — Mode Cetak & Responsif:** Pastikan tampilan rapi di desktop/mobile dan tersembunyi saat dicetak ke PDF.
- [x] **Tahap 6 — Pengujian & Dokumentasi:** Uji langsung di browser lalu perbarui `README.md`.
- [x] **Tahap 7 — Pembaruan Spinner Lingkaran → Ceklis:** Ganti *progress bar* horizontal di `index.html`, `css/loading-screen.css`, dan `js/ui/loading-screen.js` menjadi *ring spinner* yang terus berputar lalu berubah menjadi ikon ceklis (✓) saat waktu pemuatan selesai.

---

## 6. Kriteria Keberhasilan / Pengujian
- Tampilan *loading screen* langsung muncul tanpa jeda putih/berantakan saat membuka `index.html`.
- Warna, logo, dan font terlihat konsisten dengan dashboard CekSehat.
- *Loading screen* tertutup mulus dalam ~1.2–1.6 detik dan tidak pernah macet.
- Setelah tertutup, chatbot, tombol gejala, dan dashboard kanan langsung bisa dipakai seperti biasa.
- Tampilan tetap rapi di layar mobile (lebar < 768px).
- Saat menekan **Cetak / Simpan Ringkasan (PDF)**, *loading screen* tidak ikut tercetak.
- Tetap berjalan normal tanpa koneksi internet (kecuali font Google Fonts yang sudah memiliki *fallback*).

---

## 7. Pengembangan Opsional (Jika Dibutuhkan Nanti)
- Menambahkan opsi **Skip** kecil atau langsung menutup saat pengguna menekan klik (jika tidak ingin menunggu).
- Menampilkan *loading* singkat yang jauh lebih cepat (misal 400–600 ms) saat tombol **"Konsultasi Baru"** ditekan, atau tetap instan seperti sekarang agar tidak menghambat pengguna.
