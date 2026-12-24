# Perencanaan 7: Menguji Hasil Tebakan Penyakit

## Tujuan

Memeriksa apakah model Naive Bayes menaruh kondisi simulasi yang dituju pada urutan teratas atau tiga teratas. Pemeriksaan ini hanya mengukur hasil pada contoh buatan proyek, bukan kemampuan mendiagnosis pasien.

## Arti Data Latihan

`js/data/training-data.js` berisi 48 contoh simulasi: 6 contoh untuk masing-masing 8 kondisi. Setiap array `v` memiliki 16 angka. Urutan posisi sudah dicatat di komentar berkas tersebut dan mengikuti `SYMPTOM_FEATURES` di `js/data/features.js`:

| Posisi | Fitur |
|---:|---|
| 0 | demam |
| 1 | flu |
| 2 | batuk |
| 3 | sakit_tenggorokan |
| 4 | sesak_napas |
| 5 | nyeri_otot |
| 6 | sakit_kepala |
| 7 | mual_muntah |
| 8 | nyeri_ulu_hati |
| 9 | diare |
| 10 | nyeri_perut |
| 11 | bintik_merah |
| 12 | lidah_kotor |
| 13 | bersin |
| 14 | hilang_penciuman |
| 15 | lemas |

Angka `1` berarti gejala dicentang pada contoh simulasi; `0` berarti tidak dicentang. Itu tidak berarti gejala tersebut terbukti tidak dialami pasien. Seluruh 48 baris merupakan data simulasi buatan untuk proyek, bukan rekam medis. Referensi gejala umum untuk delapan kondisi dicatat di [Perencanaan 5](perencanaan5.md); referensi tersebut tidak memvalidasi setiap baris latihan atau label kondisinya. Label simulasi untuk data uji di bawah juga disusun untuk pemeriksaan proyek dan belum ditinjau tenaga kesehatan atau pembimbing.

## Data Uji Terpisah

`tests/data/disease-ranking.csv` berisi 24 contoh simulasi yang tidak dimasukkan ke data latihan: 3 contoh untuk masing-masing kondisi. Kolom gejala positif menjadi input model. Kolom gejala negatif disediakan untuk penyangkalan eksplisit; saat ini kosong karena contoh uji ini hanya menyebut gejala positif. Gejala yang tidak ditulis tidak boleh dianggap sebagai informasi klinis bahwa pasien tidak mengalaminya.

Tes membandingkan vektor tiap contoh dengan semua vektor latihan dan memastikan tidak ada contoh uji yang identik. Tes juga memastikan 16 fitur, 8 kondisi, dan jumlah contoh per kondisi tetap sesuai.

## Hasil Pengukuran

Perintah untuk menjalankan pengukuran:

```powershell
node tests/disease-ranking.test.js
```

Hasil pada 24 contoh simulasi:

| Ukuran | Hasil |
|---|---:|
| Kondisi berlabel berada di urutan pertama | 17 dari 24 (70,8%) |
| Kondisi berlabel berada di tiga teratas | 23 dari 24 (95,8%) |

Lima contoh tidak menempatkan label simulasi di urutan pertama:

| Label simulasi | Tebakan pertama | Jumlah |
|---|---|---:|
| ISPA | COVID-19 | 2 |
| Diare Akut | Tipes (Demam Tifoid) | 2 |
| Rinitis Alergi | Influenza | 3 |

Satu contoh Rinitis Alergi juga tidak masuk tiga teratas. Hasil lengkap per contoh dicetak oleh perintah tes agar salah urut dapat ditelusuri.

Ini menunjukkan bahwa gejala pada contoh latihan membuat beberapa kondisi sulit dibedakan. Angka 79,2% dan 100% hanya berlaku untuk kumpulan simulasi kecil ini. Karena label dan gejalanya disusun untuk tugas, angka tersebut bukan ukuran akurasi untuk orang sungguhan dan tidak boleh ditampilkan sebagai peluang terkena penyakit.

## Perubahan yang Dibuat

- Menambahkan penjelasan urutan 16 fitur ke komentar `js/data/training-data.js`.
- Membuat data uji penyakit terpisah di `tests/data/disease-ranking.csv`.
- Membuat `tests/disease-ranking.test.js` untuk memeriksa pemetaan fitur, jumlah data, pemisahan vektor, peringkat pertama, tiga teratas, dan pasangan kondisi yang tertukar.
- Mencatat hasil serta keterbatasannya di dokumen ini.

## Daftar Pemeriksaan

- [x] Periksa pemetaan 16 fitur ke angka pada data latihan.
- [x] Catat sumber gejala umum dan jelaskan bahwa label baris simulasi buatan proyek, bukan diagnosis pasien. Referensi untuk gejala umum tercatat di Perencanaan 5.
- [x] Siapkan data uji penyakit terpisah dari 48 contoh latihan.
- [x] Hitung hasil peringkat pertama dan tiga teratas.
- [x] Catat contoh yang salah urut dan pasangan kondisi yang tertukar.
- [ ] Minta pembimbing meninjau kewajaran label simulasi. Ini perlu dilakukan oleh pembimbing; hasil tinjauan belum tersedia.
- [x] Tulis hasil dan batas penggunaannya di dokumen proyek.

## Batasan dan Langkah Lanjut

Sebelum angka pengujian dipakai dalam laporan kuliah sebagai evaluasi formal, minta pembimbing memeriksa apakah contoh dan label simulasi cukup masuk akal. Jika tujuan tugas adalah mengukur performa model secara lebih kuat, susun data uji yang ditinjau terpisah dan jangan mengubah data setelah melihat hasil. Data ini tidak boleh disebut data pasien atau bukti akurasi klinis.
# Catatan verifikasi lanjutan

Pagar tes `tests/test-config.js` ditetapkan pada baseline yang sudah terukur, yaitu 17 dari 24 contoh simulasi (70,8%) pada peringkat pertama. Ini bukan target medis atau klaim akurasi; perubahan yang menurunkan hasil pada kumpulan kecil ini membuat tes gagal agar perlu ditinjau.

Tes `tests/leave-one-out.test.js` juga menjalankan validasi silang leave-one-out pada 48 contoh: setiap giliran melatih model memakai 47 baris lalu menguji satu baris yang ditahan. Hasil saat ini 44/48 (91,7%) benar di peringkat pertama. Semua contoh dibuat oleh tim proyek yang sama, jadi hasil ini hanya pemeriksaan konsistensi internal dan tidak menggambarkan kinerja pada pengguna atau pasien.
