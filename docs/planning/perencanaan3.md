# Perencanaan 3: Peningkatan Pemahaman Keluhan (NLP di Balik Layar) — CekSehat

Dokumen ini berisi rencana perbaikan fungsi pembacaan teks keluhan pengguna (`extractSymptomsWithNegation`) agar jauh lebih akurat memahami bahasa sehari-hari, **tanpa mengubah tampilan web yang sudah sederhana dan ramah awam**.

---

## 1. Tujuan
- Mengurangi kesalahan pembacaan gejala (positif/negatif tertukar) saat pengguna mengetik kalimat bebas.
- Tetap mengenali gejala meski pengguna melakukan salah ketik (*typo*) ringan.
- Menjaga antarmuka utama **tetap sederhana** — seluruh peningkatan bekerja murni di balik layar dan **100% offline**.

---

## 2. Masalah Utama yang Ditemukan (Hasil Pengujian Saat Ini)
1. **Negasi putus di kata penghubung (`dan` / `atau`):**
   - `"tidak batuk dan pilek, cuma pusing"` saat ini terbaca `+ flu` (salah, seharusnya `- flu`).
   - `"saya demam, batuk, sakit kepala tapi tidak diare dan mual"` saat ini terbaca `+ mual_muntah` (salah, seharusnya `- mual_muntah`).
2. **Negasi agak jauh terlewat:**
   - `"saya ga mengalami nyeri di bagian ulu hati"` saat ini terbaca `+ nyeri_ulu_hati` (salah, seharusnya `- nyeri_ulu_hati`).
3. **Salah ketik (*typo*) gagal total:**
   - `"saya demm, btuk, dan pusng"` saat ini terbaca kosong (`- / -`).
4. **Kata kunci terlalu umum / tanpa batas kata:**
   - `"punya masalah radang di kulit"` saat ini terbaca `+ sakit_tenggorokan` karena kata `"radang"` berdiri sendiri di `features.js`.
   - Pencocokan memakai `indexOf` tanpa batas kata sehingga rawan salah cocok di dalam kata lain.

---

## 3. Rancangan Solusi Teknis

### A. Pemisahan Klausa & Cakupan Negasi Berbasis Klausa
Alih-alih hanya mengecek 2 kata tepat sebelum kata kunci, teks dipecah terlebih dahulu menjadi **klausa** berdasarkan pemisah alami:
- Tanda baca pemisah: `,`, `;`, `.`, `!`, `?`
- Kata penghubung pembalik makna: `tapi`, `tetapi`, `namun`, `cuma`, `hanya`, `melainkan`, `sedangkan`, `kecuali`, `padahal`, `akan tetapi`

Aturan negasi per klausa:
- Kata negasi yang dikenali: `tidak`, `bukan`, `tanpa`, `gak`, `nggak`, `ga`, `ngga`, `tdk`, `belum`, `minus`, `tidak ada`, `tidak merasa`, `tidak mengalami`.
- Jika sebuah **klausa** mengandung kata negasi sebelum gejala (bisa diselingi kata seperti `merasa`, `mengalami`, `nyeri`, `di`, `bagian`, `dan`, `atau`, `serta`), maka semua gejala setelah kata negasi dalam klausa yang sama otomatis ditandai **negatif (`-`)**.
- Begitu bertemu pemisah klausa (misal `, cuma` atau `tapi`), status negasi **di-reset** sehingga gejala di klausa berikutnya tetap terbaca benar.
- Contoh:
  - `"tidak batuk dan pilek, cuma pusing"`
    - Klausa 1: `"tidak batuk dan pilek"` → `- batuk`, `- flu`
    - Klausa 2: `"pusing"` → `+ sakit_kepala`
  - `"saya demam, batuk, sakit kepala tapi tidak diare dan mual"`
    - Klausa 1–3: `+ demam`, `+ batuk`, `+ sakit_kepala`
    - Klausa 4: `"tidak diare dan mual"` → `- diare`, `- mual_muntah`
  - `"saya ga mengalami nyeri di bagian ulu hati"`
    - Klausa 1: `- nyeri_ulu_hati`

### B. Pencocokan dengan Batas Kata (*Word Boundary*)
- Ganti `indexOf(kw)` dengan pencocokan token kata atau regex batas kata `\b...\b` (untuk frasa multi-kata juga dicek per urutan token).
- Mencegah kata pendek cocok di dalam kata lain yang tidak berhubungan.

### C. Toleransi Salah Ketik (*Fuzzy Matching* Ringan)
- Tambahkan fungsi sederhana **Levenshtein distance** (murni JavaScript, tanpa *library* eksternal) sebagai cadangan jika pencocokan persis gagal.
- Aturan ambang aman agar tidak memicu *false positive*:
  - Kata **< 4 huruf** (misal `flu`, `bab`): hanya cocok persis (tidak di-*fuzzy*).
  - Kata **4–6 huruf** (misal `demam`, `batuk`, `pusing`): izinkan jarak edit maksimal **1 huruf** (`demm` → `demam`, `btuk` → `batuk`, `pusng` → `pusing`).
  - Kata **≥ 7 huruf** (misal `mencret`, `tenggorokan`): izinkan jarak edit maksimal **2 huruf**.
- Jangan *fuzzy-match* kata yang merupakan *stopword* / kata umum sehari-hari (misal `tidak`, `saya`, `juga`, `cuma`, `atau`, `yang`, `dari`, `akan`, `bisa`).

### D. Perapian Kata Kunci Ambigu di `js/data/features.js`
- Ganti kata kunci `'radang'` pada `sakit_tenggorokan` menjadi `'radang tenggorokan'` agar keluhan seperti *"radang di kulit"* tidak salah diklasifikasikan.
- Pertahankan struktur data & seluruh 16 fitur gejala tetap sama.

---

## 4. Rencana Perubahan File
| Status | File | Keterangan |
| :--- | :--- | :--- |
| **Ubah** | `js/core/text-extraction.js` | Perbarui `extractSymptomsWithNegation()` dengan pemecahan klausa, cakupan negasi baru, pencocokan batas kata, dan *fuzzy matching* Levenshtein |
| **Ubah** | `js/data/features.js` | Rapikan kata kunci ambigu `'radang'` → `'radang tenggorokan'` |
| **Tidak diubah** | `index.html`, `css/*`, `js/ui/*`, `js/core/naive-bayes.js`, `js/core/follow-up.js` | Tampilan sederhana & mesin Naive Bayes tetap utuh |

---

## 5. Kasus Uji Wajib (Regression Tests)
Dijalankan langsung via `node` terhadap kode asli (`js/data/features.js` + `js/core/text-extraction.js`):

| Input Uji | Hasil yang Diharapkan |
| :--- | :--- |
| `"saya demam dan batuk tapi tidak flu"` | `+ demam, batuk` / `- flu` |
| `"tidak batuk dan pilek, cuma pusing"` | `+ sakit_kepala` / `- batuk, flu` |
| `"saya demam, tidak merasa flu atau pilek"` | `+ demam` / `- flu` |
| `"saya demam, batuk, sakit kepala tapi tidak diare dan mual"` | `+ demam, batuk, sakit_kepala` / `- diare, mual_muntah` |
| `"saya ga mengalami nyeri di bagian ulu hati"` | `+ -` / `- nyeri_ulu_hati` |
| `"saya flu bukan batuk"` | `+ flu` / `- batuk` |
| `"saya demm, btuk, dan pusng"` | `+ demam, batuk, sakit_kepala` / `- -` |
| `"punya masalah radang di kulit"` | `+ -` / `- -` |
| `"saya tidak merasakan demam sama sekali"` | `+ -` / `- demam` |
| `"badan saya sedang panas"` | `+ demam` / `- -` |

---

## 6. Tahapan Implementasi
- [x] **Tahap 1:** Perbaiki kata kunci ambigu `'radang'` di `js/data/features.js`.
- [x] **Tahap 2:** Implementasikan pemecahan klausa, cakupan negasi, pencocokan batas kata, dan *fuzzy matching* Levenshtein di `js/core/text-extraction.js`.
- [x] **Tahap 3:** Jalankan cek sintaks (`node --check`) dan seluruh 10 kasus uji wajib di atas.
- [x] **Tahap 4:** Pastikan seluruh kasus uji lolos 100%, tidak merusak kasus yang sebelumnya sudah benar, dan tampilan web tetap tidak berubah.

---

## 7. Kriteria Keberhasilan
- Seluruh 10 kasus uji wajib menghasilkan gejala positif & negatif yang tepat.
- Tampilan web tetap polos, sederhana, dan ramah orang awam.
- Tetap 100% offline tanpa dependensi tambahan.
