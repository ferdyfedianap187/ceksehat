# Perencanaan 9: Menjelaskan Angka Persentase dengan Jujur

## Masalahnya

Model Naive Bayes memberi skor pada 8 kondisi, lalu skor tersebut diubah menjadi persentase dengan jumlah akhir 100%. Persentase itu mudah disangka sebagai peluang seseorang terkena penyakit, padahal data yang digunakan hanya 48 contoh simulasi.

Saat belum ada gejala, aplikasi sekarang menampilkan 0% di grafik awal. Itu hanya cara tampilan. Setelah pengguna memberi gejala, angka yang dihitung model tetap merupakan hasil perbandingan dengan data latihan, bukan kepastian medis.

## Tujuan

Membuat pengguna paham apa arti angka, kapan angka belum layak ditampilkan, dan kapan aplikasi perlu mengatakan bahwa informasi belum cukup.

## Rancangan Perbaikan

1. Gunakan istilah **“kecocokan dengan data simulasi”**, bukan “peluang terkena penyakit”.
2. Tampilkan keadaan awal tanpa skor penyakit: ajak pengguna memasukkan gejala.
3. Setelah ada gejala, tampilkan skor hanya bersama penjelasan bahwa angka membandingkan pola dengan contoh simulasi.
4. Jika dua atau lebih kondisi mendapat skor yang berdekatan, katakan bahwa hasil belum jelas. Jangan menulis satu kondisi seolah-olah pasti.
5. Jika data atau gejala belum cukup, minta informasi tambahan atau katakan bahwa sistem belum bisa membandingkan dengan baik.
6. Jangan menyebut skor sebagai “akurasi”, “risiko pribadi”, atau peluang nyata.
7. Evaluasi apakah skor dapat dipercaya memakai kumpulan uji yang sesuai. Kalibrasi tidak dapat dibuktikan hanya dengan data yang sama dengan data latihan.

## Contoh Teks

**Sebelum ada gejala:**

> Masukkan atau pilih gejala dulu untuk melihat kecocokan dengan contoh simulasi.

**Sesudah ada gejala:**

> Angka ini menunjukkan kecocokan dengan contoh latihan CekSehat. Angka ini bukan peluang medis atau diagnosis.

**Jika hasil berdekatan:**

> Beberapa kondisi memiliki kecocokan yang mirip. Informasi yang ada belum cukup untuk membedakannya.

## Berkas yang Mungkin Berubah

| Berkas | Perubahan |
|---|---|
| `js/core/naive-bayes.js` | Pastikan cara menghitung dan nama skor sesuai maknanya. |
| `js/ui/live-dashboard.js` | Tampilkan keadaan awal dan skor saat ada masukan. |
| `js/ui/result-card.js` | Jelaskan skor dan hasil yang tidak pasti. |
| `css/` | Rapikan tampilan kosong atau pesan belum cukup. |
| `tests/` | Uji keadaan awal, hasil berdekatan, dan hasil setelah input. |

## Kriteria Selesai

- Tidak ada angka yang tampak seperti hasil penyakit sebelum pengguna memasukkan gejala.
- Penjelasan skor terlihat dekat dengan skor.
- Hasil yang mirip atau belum cukup data tidak dipaksa menjadi kesimpulan pasti.
- Pengujian mencakup keadaan kosong dan beberapa contoh input.
- Tidak ada klaim peluang medis tanpa evaluasi dan data yang mendukung.

## Langkah Berikutnya

- [ ] Tinjau semua tempat aplikasi menampilkan persentase.
- [ ] Samakan istilah yang dipakai di grafik, kartu hasil, dan penjelasan.
- [ ] Tentukan batas untuk menampilkan pesan “hasil belum jelas” berdasarkan evaluasi, bukan tebakan.
- [ ] Uji tampilan tanpa gejala, dengan gejala, dan saat hasil berdekatan.
- [ ] Minta orang lain membaca penjelasan dan menyampaikan arti angka menurut mereka.
