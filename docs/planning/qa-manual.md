# Daftar Pemeriksaan Manual CekSehat

Jalankan setelah `npm test`. Aplikasi harus dibuka di browser modern dengan JavaScript aktif. Tandai tanggal, browser, perangkat, dan hasil setiap langkah saat praktik.

## Desktop

- [ ] Buka `index.html`; dashboard mula-mula tidak menampilkan angka kecocokan.
- [ ] Ketik `batuk-batuk dari pagi`, lalu pastikan Batuk tercatat.
- [ ] Ketik `saya tidak batuk dan tidak demam`; pastikan keduanya tercatat di bagian tidak dialami.
- [ ] Ketik `demam tidak terlalu tinggi`; pastikan Demam tetap menjadi gejala yang dialami.
- [ ] Ketik `saya tidak bisa bernapas`; pastikan peringatan muncul dan tidak ada hasil prediksi.
- [ ] Mulai konsultasi baru, ketik keluhan biasa sampai pertanyaan lanjutan muncul, lalu coba kirim teks lain. Pastikan aplikasi meminta menjawab pertanyaan aktif dan tidak membuat pertanyaan kedua.
- [ ] Jawab pertanyaan dengan Ya, Tidak, dan Tidak yakin. Pastikan ringkasan mengikuti jawaban.
- [ ] Ketik keluhan yang menyebut `anak saya umur 3 tahun`, `lansia`, atau `sedang hamil`; pastikan pesan untuk menghubungi tenaga kesehatan tampil sebelum hasil akhir.
- [ ] Gunakan Tab, Shift+Tab, Enter, dan Space untuk berpindah serta mengaktifkan tombol gejala, tombol tanda bahaya, tombol pertanyaan, dan tindakan hasil.
- [ ] Setelah hasil muncul, pastikan fokus keyboard pindah ke judul kartu hasil.
- [ ] Gunakan Cetak / Simpan Ringkasan dan periksa tata letak cetak.

## Ponsel

- [ ] Ulangi alur ketik keluhan, tombol gejala, pertanyaan lanjutan, peringatan, dan hasil pada lebar layar ponsel.
- [ ] Pastikan teks, tombol, dan panel tidak bertumpuk atau terpotong; halaman bisa digulir.
- [ ] Pastikan tombol dapat disentuh tanpa harus memilih elemen yang terlalu kecil.

## Tanpa JavaScript

- [ ] Nonaktifkan JavaScript dan muat ulang halaman. Pastikan pesan `<noscript>` memberi tahu bahwa JavaScript diperlukan.

## Batas pemeriksaan

Tes otomatis tidak menguji tampilan lintas browser, pembaca layar, kontras terukur, atau dialog cetak. Catat pemeriksaan manual tersebut terpisah; jangan menganggap hasil simulasi sebagai validasi medis.
