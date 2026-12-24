# Perencanaan 7: Membuat Chatbot Lebih Pintar Memahami Keluhan

Dokumen ini merencanakan cara agar CekSehat lebih baik memahami cara orang bercerita tentang gejala. Penjelasan dibuat sederhana supaya setiap tahap bisa dikerjakan dan diperiksa satu per satu.

## 1. Keadaan CekSehat Sekarang

- Aplikasi memiliki 16 jenis gejala dan 8 kondisi dalam data simulasi.
- Chatbot membaca teks dengan daftar kata kunci, variasi kata, aturan negasi, dan pencocokan typo.
- Cara ini bisa mengenali banyak kalimat yang sudah diperkirakan, tetapi masih bisa gagal jika susunan katanya berbeda.
- Contohnya, `kepala aku sakit banget` memakai susunan yang berbeda dari kata kunci `sakit kepala`.
- Kalimat seperti `batuk nggak` meletakkan kata penyangkalan setelah nama gejala. Aturan sederhana bisa keliru menganggap batuk itu dialami.

## 2. Tujuan

Meningkatkan kemampuan chatbot untuk:

1. memahami cara formal dan sehari-hari dalam menjelaskan 16 gejala yang tersedia;
2. membedakan gejala yang dialami dari gejala yang disangkal;
3. tidak mengarang gejala atau kondisi yang tidak ada di data simulasi;
4. memberi tahu pengguna jika gejala atau informasi penyakit yang diminta belum tersedia;
5. menunjukkan hasil pengujian agar perubahan kemampuan chatbot bisa dinilai.

Chatbot tidak perlu mengerti semua hal seperti ChatGPT untuk memenuhi tujuan tugas ini. Sasaran yang bisa diuji adalah memahami beragam kalimat tentang gejala yang memang tersedia di CekSehat.

## 3. Cara Kerja yang Direncanakan

1. Kumpulkan contoh kalimat yang mungkin ditulis pengguna.
2. Beri label gejala yang ada di setiap kalimat.
3. Tandai apakah tiap gejala dialami atau tidak dialami.
4. Latih atau atur cara pembacaan teks menggunakan contoh tersebut.
5. Uji chatbot memakai kalimat yang tidak dipakai saat menyusun atau melatih aturan.
6. Tampilkan hasil yang cocok, serta katakan dengan jelas jika tidak ada gejala yang dikenali.

Contoh:

| Kalimat pengguna | Gejala dialami | Gejala tidak dialami |
|---|---|---|
| `kepala aku sakit banget` | Sakit Kepala | — |
| `perut terasa nyeri setelah makan` | Nyeri Perut | — |
| `tenggorokan saya sakit saat menelan` | Sakit Tenggorokan | — |
| `saya batuk, tapi pilek nggak` | Batuk | Pilek / Flu |
| `saya tidak batuk, pilek juga tidak` | — | Batuk, Pilek / Flu |
| `besok saya pergi ke kampus` | — | — |

## 4. Tahap Pengerjaan

### Tahap 1 — Buat kumpulan kalimat berlabel

- Buat contoh untuk setiap 16 gejala yang sekarang ada.
- Mulai dengan sedikitnya 10 kalimat untuk setiap gejala. Tambah contoh jika ada cara bicara yang masih belum terwakili.
- Masukkan bahasa formal, percakapan sehari-hari, susunan kata berbeda, kata sambung, negasi, dan typo ringan.
- Tambahkan contoh yang bukan gejala, misalnya `cuaca panas` dan `saya mau pergi`, supaya bot belajar kapan harus menjawab belum ditemukan.
- Beri label manual. Jangan biarkan hasil chatbot menjadi satu-satunya penentu labelnya sendiri.
- Untuk tugas kuliah, contoh boleh dibuat sendiri, tetapi tulis bahwa data adalah contoh simulasi dan bukan data pasien.

Contoh perbedaan maksud yang harus dicatat:

| Kalimat | Label yang tepat |
|---|---|
| `saya batuk` | Batuk dialami |
| `saya nggak batuk` | Batuk tidak dialami |
| `batuk saya tidak parah` | Batuk dialami; tingkat beratnya ringan |
| `cuaca hari ini panas` | Tidak ada gejala Demam yang bisa disimpulkan |

### Tahap 2 — Susun data dengan format yang konsisten

Simpan setiap contoh sebagai satu baris data dengan bagian berikut:

| Nama bagian | Isi |
|---|---|
| `text` | Kalimat yang ditulis pengguna |
| `positive_symptoms` | Daftar gejala yang dialami |
| `negative_symptoms` | Daftar gejala yang disangkal |
| `source_type` | `simulasi`, jika kalimat dibuat untuk tugas |
| `note` | Alasan label jika kalimat berpotensi membingungkan |

Gunakan nama gejala yang sama dengan `key` di `js/data/features.js`, misalnya `sakit_kepala` dan `nyeri_perut`. Ini mencegah satu gejala ditulis dengan banyak nama label.

### Tahap 3 — Perbaiki pembacaan kalimat

- Tangani susunan seperti `kepala aku sakit`, `perut terasa nyeri`, dan `tenggorokan saya sakit`.
- Tangani penyangkalan sebelum dan sesudah gejala, seperti `tidak batuk` dan `batuk nggak`.
- Bedakan penyangkalan gejala dari keterangan tingkat berat, seperti `batuk tidak parah`.
- Pertahankan aturan untuk tidak salah menebak, misalnya `cuaca panas` bukan Demam dan `napas bau` bukan Sesak Napas.
- Jika kalimat masih ambigu, minta pengguna memperjelasnya.

### Tahap 4 — Bandingkan cara lama dan cara baru

- Simpan sebagian contoh sebagai data latihan atau bahan untuk menyusun aturan.
- Pisahkan sebagian contoh sebagai data uji yang tidak dipakai ketika membuat perbaikan.
- Jangan menaruh kalimat yang hampir sama di latihan dan pengujian, karena hasilnya bisa terlihat bagus hanya karena chatbot pernah melihat kalimat serupa.
- Jalankan kumpulan data uji setiap ada perubahan.
- Catat salah tebak positif, yaitu gejala dianggap ada padahal tidak, dan salah tebak negatif, yaitu gejala ada tetapi tidak dikenali.

Gunakan ukuran sederhana:

- **Berapa banyak gejala yang benar dikenali?**
- **Berapa kali chatbot menambahkan gejala yang sebenarnya disangkal?**
- **Berapa banyak kalimat tanpa gejala yang berhasil ditolak dengan jawaban belum ditemukan?**

Untuk laporan yang lebih teknis, hasil juga dapat diringkas memakai precision, recall, dan F1. Jelaskan dengan kalimat sederhana apa arti angka tersebut dan tunjukkan beberapa contoh yang salah.

### Tahap 5 — Pilih peningkatan AI setelah data siap

- Mulai dari memperbaiki aturan dan daftar variasi kata karena mudah dilihat dan dijelaskan.
- Setelah contoh berlabel cukup, bandingkan dengan model klasifikasi teks yang belajar dari contoh kalimat.
- Pakai data uji yang sama untuk membandingkan cara lama dan model baru.
- Pilih model berdasarkan lebih sedikit kesalahan berbahaya, bukan hanya satu angka skor.
- Model bahasa seperti ChatGPT dapat dipertimbangkan kemudian jika aplikasi memang perlu memahami kalimat yang sangat beragam.

Model ChatGPT membutuhkan layanan server, koneksi internet, biaya penggunaan, dan aturan perlindungan data. Jangan menaruh kunci API rahasia langsung di JavaScript yang dikirim ke browser. Untuk versi tugas saat ini, tidak perlu menghubungkan layanan itu dulu.

### Tahap 6 — Perjelas jawaban saat tidak menemukan kecocokan

Jika tidak ada gejala yang dikenali, chatbot harus mengatakan bahwa gejala belum ditemukan di daftar CekSehat dan meminta pengguna menjelaskan keluhannya dengan kata lain.

Jika pengguna menyebut nama penyakit yang tidak ada pada data kondisi aplikasi, chatbot harus mengatakan informasi penyakit tersebut belum tersedia. Chatbot tidak boleh membuat penjelasan atau prediksi tentang penyakit yang tidak ada di data.

Contoh jawaban:

> Gejala yang cocok belum ditemukan di data simulasi CekSehat. Jika Anda menanyakan nama penyakit, informasi penyakit itu mungkin belum tersedia di aplikasi. Coba ceritakan bagian tubuh yang tidak nyaman dan apa yang dirasakan.

## 5. Urutan Kerja yang Disarankan

1. Buat format data contoh dan daftar semua 16 gejala.
2. Tulis contoh kalimat sehari-hari dan formal untuk tiap gejala.
3. Tambahkan contoh penyangkalan, kalimat ambigu, typo, dan kalimat tanpa gejala.
4. Periksa label contoh satu per satu.
5. Bagi contoh menjadi kelompok latihan dan kelompok uji.
6. Perbaiki aturan pembacaan berdasarkan contoh latihan.
7. Uji lagi dan catat hasil serta contoh yang masih gagal.
8. Jika data sudah cukup, bandingkan aturan dengan model klasifikasi teks.
9. Pertimbangkan model bahasa/API hanya jika tujuan, biaya, dan perlindungan data sudah dibahas.

## 6. Kriteria Berhasil

- Semua 16 gejala memiliki contoh dengan bahasa formal dan sehari-hari.
- Ada contoh positif, negatif, dan kalimat yang tidak berisi gejala.
- Kalimat seperti `kepala aku sakit banget`, `perut aku nyeri`, dan `tenggorokan aku sakit` dikenali dengan benar.
- Kalimat seperti `batuk nggak` dan `pilek juga nggak` tidak membuat gejala aktif.
- Kalimat tanpa gejala yang cocok menghasilkan jawaban belum ditemukan.
- Nama penyakit di luar data tidak ditebak atau dijelaskan seolah-olah sudah diketahui aplikasi.
- Hasil uji memakai contoh yang tidak dipakai untuk menyusun aturan atau melatih model.
- Dokumentasi menyatakan data adalah simulasi dan hasilnya bukan diagnosis.

## 7. Daftar Pemeriksaan

- [x] Buat berkas data contoh kalimat berlabel.
- [x] Tambahkan sedikitnya 10 contoh positif untuk semua 16 gejala.
- [x] Tambahkan variasi formal, sehari-hari, susunan kata, negasi, dan typo.
- [x] Tambahkan contoh bukan gejala dan pertanyaan tentang penyakit yang belum didukung.
- [x] Periksa label setiap contoh dan tandai semuanya sebagai data simulasi.
- [x] Pisahkan contoh pengembangan dan contoh uji.
- [x] Perbaiki pembacaan chatbot menggunakan contoh pengembangan.
- [x] Pastikan gejala yang disangkal tidak tampil sebagai gejala aktif.
- [x] Catat jumlah jawaban benar dan jenis kesalahan pada data uji.
- [ ] Bandingkan aturan dengan model klasifikasi teks. Jumlah data simulasi masih kecil untuk perbandingan yang berarti; tahap ini perlu contoh tambahan dan rencana model tersendiri.
- [x] Tinjau risiko, biaya, koneksi, dan perlindungan data sebelum memakai API model bahasa; API belum dipasang karena aplikasi sekarang berjalan di browser tanpa server.

## 8. Batas Penggunaan

CekSehat adalah proyek skrining awal dengan data simulasi. Kemampuan mengenali kalimat tidak membuktikan bahwa prediksi penyakitnya akurat secara medis. Hasil tetap harus disampaikan sebagai informasi awal, bukan diagnosis.

## 9. Hasil Pelaksanaan

Contoh dan label tersimpan di `tests/data/symptom-examples.csv`. Ada **219 kalimat simulasi**: 179 contoh pengembangan dan 40 contoh uji. Setiap gejala memiliki sedikitnya 10 contoh positif. Contoh uji berisi 32 kalimat dengan gejala, 4 kalimat yang menyangkal gejala, dan 4 kalimat tanpa gejala yang didukung.

Pemeriksaan otomatis dengan `node tests/text-extraction.test.js` menghasilkan:

- **40 dari 40** kalimat uji cocok dengan label.
- Precision: **100%**, recall: **100%**, dan F1: **100%** pada kumpulan uji kecil ini.
- Penyangkalan yang diuji benar pada **4 dari 4** label.
- Kalimat tanpa gejala yang didukung ditolak pada **4 dari 4** kalimat.
- Semua **22 pemeriksaan** fungsi lulus, termasuk susunan seperti `kepala aku sakit`, `perut aku nyeri`, dan pertanyaan `apa itu DBD`.

Angka tersebut hanya menunjukkan kecocokan aturan dengan contoh simulasi buatan proyek ini. Angka itu **bukan bukti akurasi medis** dan belum menunjukkan kemampuan memahami kalimat yang belum pernah dicoba. Sebelum menyimpulkan kemampuan chatbot, minta orang lain membuat kumpulan kalimat uji baru yang belum dipakai untuk menambah kata kunci. Model klasifikasi teks belum dibuat atau dibandingkan karena data masih kecil dan seluruh labelnya simulasi.

## 10. Berkas yang Berubah

| Berkas | Perubahan |
|---|---|
| `tests/data/symptom-examples.csv` | Kumpulan 219 kalimat simulasi beserta label gejala, pembagian contoh, dan catatan. |
| `tests/text-extraction.test.js` | Pemeriksaan label, contoh uji, precision, recall, F1, penyangkalan, dan kalimat tanpa gejala. |
| `js/data/features.js` | Tambahan beberapa variasi kata dan frasa berdasarkan contoh pengembangan. |
| `js/core/text-extraction.js` | Susunan keluhan tubuh, penyangkalan setelah gejala, kata "belum" pada keluhan yang masih berlanjut, serta pertanyaan informasi penyakit. |
| `README.md` | Petunjuk menjalankan pemeriksaan dan lokasi kumpulan contoh. |
