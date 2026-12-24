# Perencanaan 10: Memahami Kalimat Pengguna dengan Lebih Luas

## Masalahnya

Pembaca teks sekarang memakai daftar kata, variasi kata, penyangkalan, dan pencocokan typo. Ini mudah dilihat dan cocok untuk awal tugas, tetapi tidak benar-benar memahami semua kalimat seperti ChatGPT. Kalimat yang memakai ungkapan baru atau membahas banyak hal sekaligus masih bisa salah dibaca.

## Tujuan

Memilih cara yang aman dan bisa dijelaskan untuk memahami kalimat baru tentang 16 gejala. Chatbot hanya boleh mengeluarkan label gejala yang ada di aplikasi. Ia tidak boleh mengarang gejala, diagnosis, atau saran medis.

## Pilihan yang Perlu Dibandingkan

### Pilihan A — Model klasifikasi lokal

Model dilatih dari kumpulan kalimat berlabel, kemudian dijalankan bersama aplikasi. Kelebihan: bisa berjalan tanpa mengirim keluhan ke layanan luar. Kekurangan: perlu cukup contoh yang beragam dan cara memasang model di browser.

### Pilihan B — Model bahasa melalui server

Kalimat dikirim ke server yang memanggil layanan model bahasa. Server meminta jawaban dalam bentuk label terbatas, misalnya gejala positif, gejala negatif, dan bagian yang tidak dimengerti. Kelebihan: dapat memahami susunan bahasa yang jauh lebih beragam. Kekurangan: perlu internet, biaya, server, perlindungan data, serta pengujian respons.

Jangan menaruh kunci API di JavaScript browser karena pengguna dapat melihatnya. Jangan mengirim teks keluhan ke layanan luar sebelum cara penggunaan, pemberitahuan privasi, dan izin yang dibutuhkan ditentukan.

## Alur yang Aman

1. Minta model hanya memilih dari daftar 16 `key` gejala yang tersedia.
2. Minta model membedakan gejala yang dialami, disangkal, dan tidak jelas.
3. Jika kalimat tidak jelas, model harus meminta penjelasan; jangan menebak.
4. Validasi jawaban agar label yang tidak dikenal dibuang atau ditolak.
5. Jalankan pemeriksaan tanda bahaya dengan aturan yang bisa diperiksa, terpisah dari tebakan model.
6. Kirim hanya data seperlunya dan jangan menyimpan identitas atau riwayat keluhan tanpa kebutuhan yang jelas.
7. Bandingkan model baru dengan aturan lama pada kumpulan uji yang sama.

## Tahapan Pekerjaan

- Selesaikan pengumpulan dan pemeriksaan contoh kalimat pada Perencanaan 8.
- Tentukan apakah model lokal cukup atau model melalui server memang diperlukan.
- Buat rancangan teknis kecil dan hitung kebutuhan biaya serta koneksi.
- Buat prototipe yang hanya mengubah teks menjadi label gejala.
- Uji penyangkalan, kalimat ambigu, typo, pertanyaan tentang penyakit, dan kalimat tanpa gejala.
- Periksa apakah jawaban model selalu mengikuti bentuk data yang diizinkan.
- Minta pembimbing meninjau privasi, batas kesehatan, dan penjelasan penggunaan.
- Baru pertimbangkan menghubungkan prototipe ke aplikasi utama.

## Berkas yang Mungkin Berubah

| Berkas | Perubahan |
|---|---|
| `js/core/text-extraction.js` | Menjadi pembanding atau mengirim teks ke modul yang dipilih. |
| `js/data/features.js` | Menyediakan daftar gejala yang boleh dipilih model. |
| Berkas server baru | Hanya diperlukan jika memakai layanan model bahasa; simpan kunci rahasia di server. |
| `tests/` | Uji label, penyangkalan, input tak dikenal, dan bentuk jawaban model. |
| `README.md` | Jelaskan cara kerja, koneksi, dan batas pemakaian. |

## Kriteria Selesai

- Model tidak dapat menambahkan label gejala di luar daftar CekSehat.
- Kalimat ambigu atau di luar cakupan menghasilkan permintaan penjelasan atau jawaban belum ditemukan.
- Gejala yang disangkal tidak keluar sebagai gejala aktif.
- Kunci API tidak tersimpan di kode browser.
- Risiko privasi, biaya, koneksi, serta batas kesehatan sudah ditinjau sebelum dipakai.
- Model baru terbukti lebih baik pada contoh uji yang belum dipakai untuk membuatnya.

## Langkah Berikutnya

- [ ] Lengkapi dan periksa data kalimat berlabel.
- [ ] Bandingkan model lokal dan layanan server dari sisi kebutuhan proyek.
- [ ] Tentukan format jawaban gejala yang dibatasi.
- [ ] Buat prototipe terpisah sebelum mengubah aplikasi utama.
- [ ] Uji keselamatan dan privasi.
- [ ] Putuskan berdasarkan hasil uji, biaya, dan kemampuan merawat sistem.
