# Perencanaan 6: Memperbaiki Pembacaan Keluhan dan Tanda Bahaya

Rencana ini memperbaiki cara CekSehat membaca kata-kata yang ditulis pengguna. Fokusnya adalah mengurangi gejala yang salah dikenali, memahami akhiran kata sehari-hari, dan memberi perhatian pada keluhan yang perlu diperiksa tenaga kesehatan.

## 1. Masalah yang Ditemukan

| Keluhan yang diketik | Hasil saat ini | Hasil yang diharapkan |
|---|---|---|
| `bab berdarah` | Batuk | Tidak dikenali sebagai batuk; tandai darah pada tinja sebagai tanda yang perlu diperiksa. |
| `mimisan dan gusi berdarah` | Batuk | Jangan tandai batuk; tampilkan peringatan tentang perdarahan dan anjurkan pemeriksaan. |
| `demamnya tinggi dan batuknya parah` | Tidak ada gejala | Kenali demam dan batuk. |
| `sakit kepalaku` | Tidak ada gejala | Kenali sakit kepala. |
| `napas saya bau` | Sesak napas | Jangan kenali sebagai sesak napas. |
| `cuaca panas` | Demam | Jangan kenali sebagai demam. |

## 2. Mengapa Ini Terjadi

Kode ekstraksi saat ini mencari kata kunci, lalu menggunakan pencocokan typo (*fuzzy matching*) jika tidak menemukan kata yang sama persis. Ada beberapa aturan yang terlalu longgar:

- Kata `napas` sendiri dianggap sebagai sesak napas, padahal kalimat `napas saya bau` tidak menyatakan sesak.
- Kata `panas` sendiri dianggap sebagai demam, padahal `cuaca panas` membicarakan cuaca.
- Pencocokan typo dapat menghubungkan kata berbeda yang bentuknya mirip, seperti `berdarah` dan `berdahak`.
- Akhiran percakapan seperti `-nya` dan `-ku` membuat kata `demamnya` atau `kepalaku` gagal cocok dengan kata dasar.

## 3. Rancangan Perbaikan

### A. Tangani akhiran kata dengan hati-hati

- Sebelum mencocokkan gejala, ubah akhiran kepemilikan/percakapan yang aman menjadi kata dasar, misalnya `demamnya` menjadi `demam`, `batuknya` menjadi `batuk`, dan `kepalaku` menjadi `kepala`.
- Terapkan perubahan hanya jika hasilnya cocok dengan kata kunci gejala. Jangan menghapus akhiran secara membabi buta dari semua kata.
- Pastikan tanda negasi tetap terbaca benar setelah kata dinormalisasi.

### B. Batasi kata kunci yang terlalu umum

- Hapus penggunaan kata `napas` sendirian sebagai tanda sesak.
- Gunakan frasa yang lebih jelas seperti `sesak napas`, `susah bernapas`, `sulit bernapas`, atau `napas terasa pendek`.
- Jangan anggap kata `panas` sendirian sebagai demam.
- Gunakan kata/frasa yang menunjukkan tubuh, misalnya `badan panas`, `tubuh terasa panas`, atau `suhu tinggi`.
- Pastikan `cuaca panas`, `udara panas`, dan `napas bau` tidak menghasilkan gejala palsu.

### C. Perketat pencocokan typo

- Pencocokan kata yang sama persis tetap didahulukan.
- Buat daftar pasangan kata yang tampak mirip tetapi maknanya berbeda dan tidak boleh saling cocok, terutama `berdarah` dan `berdahak`.
- Batasi pencocokan typo pada kata gejala yang memang aman dicocokkan; jangan menjalankan fuzzy matching secara bebas pada semua kata dalam kalimat.
- Jika kata tidak cukup jelas, lebih baik minta pengguna memilih gejala daripada menebak gejala yang salah.

### D. Pisahkan tanda bahaya dari prediksi kondisi

Kata tentang darah dan kesulitan bernapas tidak boleh dipaksakan masuk ke label batuk atau gejala lain hanya karena mirip. Buat pemeriksaan tanda bahaya terpisah dari pencocokan penyakit.

- Kenali frasa seperti `darah pada tinja`, `BAB berdarah`, `gusi berdarah`, `mimisan`, dan `muntah darah` sebagai tanda yang perlu ditanggapi dengan hati-hati.
- Beri peringatan umum agar pengguna menghubungi tenaga kesehatan, tanpa menebak penyebabnya.
- Pastikan sistem memahami negasi, misalnya `tidak mimisan`, agar tanda bahaya tidak muncul jika pengguna menyatakan tidak mengalaminya.
- Tingkat urgensi dan redaksi peringatannya harus ditinjau dengan sumber kesehatan dan pembimbing/tenaga kesehatan.

WHO menyarankan pemeriksaan tenaga kesehatan untuk diare yang disertai darah pada tinja atau tanda dehidrasi. Tanda peringatan dengue dapat mencakup perdarahan hidung/gusi, darah dalam muntah/tinja, nyeri perut berat, atau sulit bernapas. Kesulitan bernapas juga termasuk tanda berat COVID-19 yang perlu perhatian segera. Sumber: [WHO — Diare](https://www.who.int/en/news-room/fact-sheets/detail/diarrhoeal-disease), [WHO — Dengue](https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue), dan [WHO — COVID-19](https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-%28covid-19%29).

### E. Perbaiki respons ketika gejala tidak dikenali

Jika teks tidak menghasilkan gejala yang jelas, aplikasi sebaiknya meminta pengguna mencoba kata yang lebih sederhana atau memilih tombol gejala. Aplikasi tidak boleh menampilkan diagnosis hanya karena satu kata memiliki kemiripan huruf.

## 4. Berkas yang Direncanakan Berubah

| Berkas | Rencana perubahan |
|---|---|
| `js/core/text-extraction.js` | Normalisasi akhiran, pembatas fuzzy matching, pengecualian pasangan kata yang membingungkan, dan pemeriksaan tanda bahaya. |
| `js/data/features.js` | Ganti kata kunci terlalu umum dengan frasa yang lebih jelas, khususnya pada sesak napas dan demam. |
| `js/core/state.js` atau berkas UI yang sesuai | Tampilkan peringatan tanda bahaya tanpa mengubahnya menjadi prediksi penyakit. Pilih lokasi implementasi setelah struktur kode diperiksa. |
| `docs/planning/perencanaan6.md` | Catat hasil dan status pengerjaan setelah perbaikan diterapkan. |

## 5. Contoh Uji Wajib

| Input | Hasil yang harus terjadi |
|---|---|
| `bab berdarah` | Tidak ada label Batuk; peringatan terkait darah pada tinja ditampilkan. |
| `mimisan dan gusi berdarah` | Tidak ada label Batuk; peringatan perdarahan ditampilkan. |
| `demamnya tinggi dan batuknya parah` | Gejala positif: Demam dan Batuk. |
| `sakit kepalaku` | Gejala positif: Sakit Kepala. |
| `napas saya bau` | Tidak ada Sesak Napas. |
| `cuaca panas` | Tidak ada Demam. |
| `saya batuk berdahak` | Gejala positif: Batuk. |
| `saya tidak sesak napas` | Sesak Napas dicatat sebagai tidak dialami, bukan dialami. |
| `saya tidak mimisan` | Peringatan mimisan tidak ditampilkan. |

Setelah itu, ulangi kasus lama dari `perencanaan3.md` untuk memastikan negasi dan typo yang sebelumnya sudah ditangani tidak rusak.

## 6. Urutan Pelaksanaan

- [x] Tambahkan contoh uji di atas sebagai daftar pemeriksaan sebelum mengubah kode.
- [x] Perbaiki normalisasi akhiran `-nya` dan `-ku` dengan mencocokkan kata dasar hanya jika kata itu ada di daftar kata kunci.
- [x] Perbaiki kata kunci `napas` dan `panas` agar perlu konteks yang sesuai.
- [x] Batasi fuzzy matching dan cegah `berdarah` cocok dengan `berdahak`.
- [x] Tambahkan pemeriksaan tanda bahaya yang terpisah dari prediksi penyakit.
- [x] Jalankan contoh uji baru dan kasus negasi/typo lama yang tersedia.
- [x] Cek sintaks JavaScript.
- [ ] Coba alur dan tampilan peringatan langsung di browser.
- [x] Catat perubahan yang terlihat sebelum dan sesudah perbaikan.

## 8. Hasil Pelaksanaan

Pemeriksaan otomatis pada `tests/text-extraction.test.js` lulus **13 dari 13** kasus. Pemeriksaan sintaks untuk `text-extraction.js`, `features.js`, dan berkas uji juga berhasil.

| Input | Sebelum perbaikan | Sesudah perbaikan |
|---|---|---|
| `bab berdarah` | Salah dikenali sebagai Batuk | Tidak menjadi Batuk; muncul peringatan perdarahan. |
| `mimisan dan gusi berdarah` | Salah dikenali sebagai Batuk | Tidak menjadi Batuk; muncul satu peringatan perdarahan. |
| `demamnya tinggi dan batuknya parah` | Tidak menemukan gejala | Mengenali Demam dan Batuk. |
| `sakit kepalaku` | Tidak menemukan gejala | Mengenali Sakit Kepala. |
| `napas saya bau` | Salah dikenali sebagai Sesak Napas | Tidak dikenali sebagai Sesak Napas. |
| `cuaca panas` | Salah dikenali sebagai Demam | Tidak dikenali sebagai Demam. |

Peringatan untuk sesak napas juga ditampilkan terpisah dari pencocokan gejala. Pemeriksaan tampilan dan alur langsung di browser belum dilakukan; hasil di atas menguji fungsi pembacaan teks secara otomatis.

## 7. Kriteria Berhasil

- Keenam kesalahan pada tabel awal tidak terjadi lagi.
- `berdarah` tidak pernah menghasilkan Batuk hanya karena mirip dengan `berdahak`.
- `demamnya`, `batuknya`, dan `kepalaku` dapat dikenali.
- `napas bau` tidak dianggap sesak dan `cuaca panas` tidak dianggap demam.
- Negasi tetap bekerja.
- Tanda bahaya ditampilkan terpisah dan tidak digunakan untuk menebak diagnosis.
- Jika sistem ragu, aplikasi meminta penjelasan atau pilihan gejala daripada membuat tebakan.

## Pembaruan: Cakupan Kata “Tidak”

Pembacaan penyangkalan kemudian diperbaiki agar kata “tidak” tidak otomatis membatalkan semua gejala yang muncul setelahnya. Kata tersebut sekarang harus berada dalam ungkapan langsung dengan gejala; kata kerja atau keluhan lain di antaranya memutus cakupan. Pengecualian untuk gejala yang masih berlangsung juga mencakup contoh seperti `demam tidak kunjung turun`.

Tes tambahan memeriksa empat kalimat yang sebelumnya salah, penyangkalan langsung seperti `saya tidak demam`, bentuk gejala yang masih berlangsung, serta contoh negasi lama seperti `tidak batuk dan pilek`. Pemeriksaan `tests/text-extraction.test.js` sekarang mencakup 25 kelompok tes otomatis. Pemeriksaan tampilan langsung di browser belum dilakukan.

## Pembaruan: Tanda Bahaya dan Tombol

Peringatan sekarang juga mengenali sulit/tidak bisa bernapas, bibir membiru, nyeri dada, kejang, pingsan, perdarahan (termasuk `berak ada darahnya`), dan pikiran bunuh diri. Kata penyangkal diperiksa dekat dengan tanda yang disebut, sehingga `tidak bisa bernapas` tetap memunculkan peringatan, sedangkan `tidak sesak` tidak.

Tombol tanda bahaya tersedia dan tetap terlihat di bawah tombol gejala. Memilih tombol `Sesak Napas` juga langsung menampilkan peringatan. Ketika peringatan aktif, skrining dihentikan supaya pengguna melihat arahan keselamatan terlebih dahulu. Tanda bahaya tidak dimasukkan ke model untuk menebak penyakit.

Peringatan menyarankan menghubungi PSC 119 atau ke IGD untuk keadaan fisik yang mendesak. Pesan pikiran bunuh diri juga menyebut Healing119.id / 119 ekstensi 8. Ini adalah panduan keselamatan umum, bukan penilaian atau diagnosis medis.

Verifikasi: `node tests/text-extraction.test.js` (28 kelompok lulus, termasuk contoh tanda bahaya dan penyangkalan) dan `node tests/follow-up.test.js` (lulus). Tampilan browser belum diuji langsung.
