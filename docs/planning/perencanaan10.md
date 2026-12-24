# Perencanaan 10: Memahami Kalimat Pengguna dengan Lebih Luas

## Tujuan

Menentukan langkah yang realistis untuk membaca kalimat baru tentang 16 gejala tanpa menambah label sendiri, salah membaca penyangkalan, atau membocorkan keluhan pengguna.

## Hasil Pemeriksaan Model Lokal

Perencanaan 8 sudah membandingkan Naive Bayes teks lokal dengan pembaca aturan saat ini pada 40 kalimat uji yang sama. Aturan saat ini cocok dengan 40/40 contoh tersebut. Model lokal cocok dengan 25/40, salah membaca semua 4 contoh penyangkalan, dan mengeluarkan gejala pada 1 dari 4 kalimat kosong. Keduanya diuji dengan data simulasi buatan proyek, jadi hasil ini bukan bukti untuk percakapan pasien.

Karena hasil model lokal lebih rendah, model itu belum dipakai sebagai pengganti pembaca di aplikasi. Menambah model lokal saat ini justru akan menurunkan hasil pada kumpulan uji yang tersedia.

## Keputusan untuk Aplikasi Saat Ini

- Aplikasi utama tetap berjalan lokal/offline dengan aturan yang ada dan pemeriksaan tanda bahaya terpisah.
- Tidak ada penyedia model bahasa yang dipilih atau dipanggil dari browser.
- Perencanaan ini belum mengirim teks keluhan ke layanan luar. Penyedia, biaya, pemberitahuan privasi, tujuan pemrosesan, masa penyimpanan, dan cara mendapat izin belum ditentukan. Kunci API juga tidak boleh ditaruh di browser.
- Penghubung ke layanan luar baru bisa dipertimbangkan setelah hal-hal privasi dan penggunaan tersebut diputuskan oleh pemilik aplikasi. Sampai itu ada, prototipe hanya menyiapkan bentuk jawaban dan pemeriksaannya.

## Kontrak Jawaban Prototipe

`experiments/symptom-response-contract.js` memeriksa bentuk jawaban sebelum label bisa dipakai. Format yang diterima hanya:

```json
{
  "positive": ["demam"],
  "negative": ["batuk"],
  "needsClarification": false,
  "clarificationQuestion": null
}
```

Aturannya:

- `positive` dan `negative` hanya boleh berisi `key` gejala yang sudah ada di `features.js`.
- Satu gejala tidak boleh sekaligus positif dan negatif.
- Jika kalimat tidak jelas, jawaban boleh berisi dua daftar kosong, tetapi harus meminta klarifikasi dengan pertanyaan singkat.
- Bidang tambahan seperti nama penyakit, tingkat risiko, atau saran medis ditolak.
- Label tidak dikenal, duplikat, struktur rusak, atau jawaban kosong tanpa pertanyaan klarifikasi ditolak seluruhnya.
- Pemeriksaan tanda bahaya tetap menjadi tanggung jawab aturan yang terpisah di `text-extraction.js`.

Modul ini adalah prototipe validasi kontrak, bukan konektor model bahasa. Tidak ada data yang dikirim melalui jaringan.

## Pemeriksaan

Jalankan:

```powershell
node tests/symptom-response-contract.test.js
```

Tes memeriksa label yang sah, label di luar daftar, penyangkalan yang bertentangan, input ambigu, jawaban kosong, dan bidang tambahan. Tes pembacaan aturan lama tetap ada di `tests/text-extraction.test.js`.

## Status Pekerjaan

- [x] Periksa dan gunakan hasil uji model lokal dari Perencanaan 8.
- [x] Putuskan aplikasi utama tetap lokal/offline untuk saat ini.
- [x] Tentukan format jawaban yang dibatasi pada gejala positif, negatif, dan permintaan klarifikasi.
- [x] Buat prototipe pemeriksa jawaban yang terpisah dari aplikasi utama.
- [x] Uji label, penyangkalan yang saling bertentangan, input kosong/tidak jelas, dan bidang terlarang.
- [x] Pastikan pemeriksaan tanda bahaya tetap berdiri sendiri.
- [ ] Pilih dan hubungkan penyedia model server. Belum dilakukan karena penggunaan layanan, biaya, privasi, serta izin pengiriman teks keluhan belum ditentukan.
- [ ] Minta pembimbing meninjau privasi, batas kesehatan, dan penjelasan penggunaan sebelum prototipe jaringan dipakai.
- [ ] Buktikan model baru lebih baik pada kumpulan uji baru yang ditinjau independen. Hasil Perencanaan 8 belum membuktikannya.

## Batas dan Langkah Lanjut

Kontrak jawaban yang valid hanya memastikan model mengikuti format; itu tidak menjamin label gejalanya benar. Perbandingan yang tersedia masih kecil dan simulasi. Jika nanti pemilik aplikasi ingin memakai model server, tentukan dulu siapa penyedia dan pengelolaannya, apa yang diberitahukan kepada pengguna, apakah teks keluhan boleh dikirim, serta bagaimana data ditangani. Setelah itu, buat prototipe server terpisah dan uji dengan contoh yang belum dipakai untuk menyusun model sebelum menghubungkannya ke aplikasi utama.

