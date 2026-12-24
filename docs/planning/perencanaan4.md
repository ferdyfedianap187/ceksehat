# Perencanaan 4: Cegah Hasil "Sok Yakin" & Hapus Tombol "Langsung Analisis" — CekSehat

Dokumen ini berisi rencana agar **CekSehat** tidak langsung menunjuk 1 penyakit ketika keluhan masih terlalu umum atau peluangnya masih seri, serta menghapus tombol **"Langsung Analisis"** supaya pengguna diarahkan menyelesaikan pertanyaan singkat terlebih dahulu.

---

## 1. Tujuan
- Mencegah pengguna panik karena gejala umum (misal `"demam"` saja) langsung diarahkan ke penyakit berat seperti **DBD** padahal nilainya sebenarnya seri (`18,4%`).
- Menghapus tombol **"Langsung Analisis"** pada pertanyaan lanjutan agar hasil akhir hanya keluar setelah informasi lebih lengkap.
- Tetap menjaga tampilan **sederhana, jujur, dan ramah orang awam**.

---

## 2. Aturan Sederhana "Belum Cukup Data / Hampir Seri"
Kita buat satu fungsi helper bersama (misal `isPredictionUncertain(results, totalActive)`) di `js/core/state.js` agar dipakai seragam oleh panel kanan dan kartu hasil akhir:

Hasil dianggap **belum cukup yakin (`true`)** jika salah satu kondisi berikut terpenuhi:
1. Total gejala yang diketahui (dialami + tidak dialami) **kurang dari 2**, **atau**
2. Persentase tertinggi masih **di bawah 30%**, **atau**
3. Selisih antara peringkat #1 dan #2 **kurang dari 5%** (hampir seri).

Jika semua syarat sudah terpenuhi (`false`), barulah hasil ditampilkan normal mengarah ke 1 penyakit utama.

---

## 3. Perubahan per File

### A. `js/core/state.js`
- Tambahkan fungsi helper `isPredictionUncertain(results, totalActive)` menggunakan 3 aturan di atas.

### B. `js/core/follow-up.js`
- **Hapus tombol `"Langsung Analisis"`** pada tampilan pertanyaan lanjutan — tersisa tombol **`Ya`** dan **`Tidak`** yang lebih bersih.
- Hapus fungsi `skipToResult()` yang sudah tidak digunakan.
- Alur pertanyaan lanjutan tetap berjalan normal hingga maksimal 3 pertanyaan, lalu otomatis menampilkan hasil akhir.

### C. `js/ui/live-dashboard.js`
- Sebelum menampilkan `"Mengarah ke [Nama Penyakit]"` + badge urgensi, panggil `isPredictionUncertain(results, totalActive)`:
  - Jika **`true`** (belum cukup / hampir seri):
    - Warna kartu: **Netral** (tidak merah/kuning/hijau dulu).
    - Judul: **`Butuh Gejala Tambahan`**
    - Subjudul: **`Keluhan masih terlalu umum. Ceritakan atau jawab pertanyaan agar hasilnya lebih jelas.`**
    - Badge kanan: **`Belum Cukup`**
  - Jika **`false`** (sudah cukup jelas): tampilkan seperti biasa (`Mengarah ke ...` + `Urgensi Rendah/Sedang/Tinggi`).

### D. `js/ui/result-card.js`
- Sebagai pengaman di akhir, jika setelah pertanyaan lanjutan selesai ternyata `isPredictionUncertain(...)` masih **`true`**:
  - Jangan memaksakan 1 penyakit sebagai *Indikasi Utama*.
  - Tampilkan kartu hasil ramah berjudul **`Belum Bisa Dikerucutkan`** yang berisi:
    - Penjelasan singkat: *Keluhan yang Anda sebutkan masih mirip dengan beberapa kondisi sekaligus.*
    - Daftar **3 kemungkinan terdekat** beserta persentasenya.
    - Saran praktis: periksa ke tenaga kesehatan bila keluhan mengganggu/memberat, atau mulai ulang dengan menambahkan gejala lain yang dirasakan.
    - Tombol **`Mulai Konsultasi Baru`** dan **`Cetak / Simpan Ringkasan (PDF)`**.
- Jika **`false`**, tampilkan kartu hasil lengkap seperti sekarang.

---

## 4. Yang Tidak Diubah
- Mesin Naive Bayes (`js/core/naive-bayes.js`) dan dataset (`js/data/training-data.js`).
- Ekstraksi teks & *fuzzy matching* yang sudah ditingkatkan (`js/core/text-extraction.js`).
- *Loading screen* spinner → ceklis dan desain visual tema dashboard.

---

## 5. Tahapan Implementasi
- [ ] **Tahap 1:** Tambahkan helper `isPredictionUncertain()` di `js/core/state.js`.
- [ ] **Tahap 2:** Hapus tombol `"Langsung Analisis"` dan fungsi `skipToResult()` di `js/core/follow-up.js`.
- [ ] **Tahap 3:** Perbarui status kotak urgensi di `js/ui/live-dashboard.js` untuk kondisi `Belum Cukup`.
- [ ] **Tahap 4:** Tambahkan tampilan kartu **`Belum Bisa Dikerucutkan`** di `js/ui/result-card.js`.
- [ ] **Tahap 5:** Uji sintaks JS (`node --check`) dan uji skenario `"demam"` saja, hasil seri, serta gejala lengkap via `node`.
- [ ] **Tahap 6:** Verifikasi langsung di browser.

---

## 6. Kriteria Keberhasilan
- Saat pengguna baru mengetik `"demam"` saja, panel kanan menampilkan **`Butuh Gejala Tambahan`** / **`Belum Cukup`** (bukan langsung **DBD Urgensi Tinggi**).
- Tombol **`Langsung Analisis`** sudah tidak ada di pertanyaan lanjutan (hanya ada **`Ya`** dan **`Tidak`**).
- Jika di akhir hasilnya tetap seri/tipis, kartu hasil menampilkan **`Belum Bisa Dikerucutkan`** dengan 3 kemungkinan terdekat.
- Jika gejala sudah spesifik dan jelas, hasil akhir tetap tampil lengkap seperti biasa.
