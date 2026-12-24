# Perencanaan 9: Menjelaskan Angka Persentase dengan Jujur

## Tujuan

Menampilkan angka hanya setelah pengguna memasukkan gejala dan menjelaskan bahwa angka itu membandingkan pola keluhan dengan contoh latihan simulasi. Angka tersebut bukan peluang seseorang terkena penyakit, bukan diagnosis, dan bukan ukuran akurasi medis.

## Perubahan yang Diterapkan

- Sebelum pengguna memasukkan atau memilih gejala, grafik menampilkan ajakan untuk memasukkan gejala. Nama kondisi, batang grafik, dan persentase belum ditampilkan.
- Sesudah ada input, grafik menunjukkan lima skor tertinggi. Keterangan tepat di bawah grafik menyebut bahwa skor membandingkan pola dengan contoh latihan, bukan peluang medis atau diagnosis.
- Istilah di kartu hasil diseragamkan menjadi **kecocokan tertinggi pada data simulasi**. Label seperti “Kecocokan Tinggi” dihapus karena sebelumnya memakai batas angka yang belum diuji.
- Kartu hasil dan kartu “Belum Cukup Data” menjelaskan arti angka dekat dengan skor yang ditampilkan.
- Hasil tidak dikerucutkan jika jumlah gejala yang dimasukkan kurang dari dua atau dua skor tertinggi tampil sama setelah dibulatkan satu angka desimal.
- Ambang selisih skor tertentu tidak dipakai. Data simulasi yang ada belum cukup untuk membuktikan batas “dekat” yang bermakna. Nilai seri hanya berarti tampilan model tidak menunjukkan pembedaan.
- Judul kartu urgensi memakai “Kecocokan tertinggi”, bukan kalimat yang terdengar seperti kepastian.

## Berkas yang Berubah

- `js/ui/live-dashboard.js`: tampilan kosong dan daftar skor setelah input.
- `js/ui/result-card.js`: penjelasan skor pada kartu hasil dan penghapusan label tingkat kecocokan yang memakai ambang tidak tervalidasi.
- `js/core/state.js`: kondisi hasil belum cukup menggunakan jumlah input minimum dan seri skor yang terlihat.
- `index.html` dan `css/live-dashboard.css`: teks serta tampilan keadaan awal.
- `tests/score-display.test.js`: pemeriksaan grafik kosong, grafik berisi skor, dan seri.

## Cara Memeriksa

```powershell
node tests/score-display.test.js
```

Pemeriksaan ini memastikan bahwa:

- saat belum ada input, tidak ada angka persentase dan pengguna mendapat petunjuk;
- setelah ada input, skor tampil bersama keterangan yang sesuai;
- dua skor teratas yang sama ditandai belum jelas;
- tidak ada ambang selisih persentase yang dibuat tanpa dasar evaluasi.

## Daftar Pekerjaan

- [x] Tinjau tampilan persentase di grafik langsung, kartu hasil, dan kartu hasil yang belum jelas.
- [x] Samakan istilah dan penjelasan skor.
- [x] Hindari membuat ambang “hasil dekat” tanpa evaluasi yang mendukung.
- [x] Uji keadaan kosong, input, dan skor seri.
- [ ] Minta orang lain membaca keterangan angka dan menjelaskan kembali artinya. Pemeriksaan langsung oleh pembaca lain belum dilakukan.

## Batas Penggunaan

Model dan data latihan CekSehat masih berupa simulasi. Uji urutan penyakit di Perencanaan 7 juga menggunakan contoh simulasi buatan, sehingga tidak dapat dipakai untuk mengkalibrasi peluang medis. Sampai ada data evaluasi yang layak, persentase harus dijelaskan sebagai perbandingan internal dengan contoh latihan saja.
