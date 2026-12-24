# Perencanaan 8: Memakai Contoh Kalimat untuk Melatih Pembaca Gejala

## Tujuan

Mencoba model klasifikasi teks yang belajar dari contoh kalimat, lalu membandingkannya dengan aturan kata kunci CekSehat pada kumpulan uji yang sama. Model teks hanya diminta membaca gejala positif dan yang disangkal; model tidak menebak penyakit.

## Data yang Digunakan

`tests/data/symptom-examples.csv` berisi 219 kalimat simulasi: 179 untuk latihan dan 40 untuk uji. Labelnya memakai 16 `key` gejala dari `js/data/features.js`. Semua contoh dan label ditulis untuk proyek, bukan berasal dari rekam medis.

Sebelum evaluasi, kalimat uji diperiksa terhadap kalimat latihan. Kemiripan dihitung dari kata yang sama dengan rumus Jaccard sederhana. Pasangan paling mirip mendapat nilai 50%; tidak ada kalimat uji yang sama persis atau terlalu mirip dengan kalimat latihan menurut batas 60% yang dipakai pemeriksaan ini. Pemeriksaan ini membantu mengurangi kebocoran contoh, tetapi tidak membuktikan bahwa contoh uji mewakili percakapan pengguna sungguhan.

## Model Percobaan

`experiments/symptom-text-model.js` berisi Naive Bayes teks sederhana. Untuk tiap gejala, model membandingkan tiga label: gejala dialami, gejala disangkal, atau tidak ada label untuk gejala tersebut. Model belajar dari kata-kata di 179 contoh latihan dan mengembalikan daftar gejala positif dan negatif.

Model ini belum dipasang sebagai pembaca utama di halaman aplikasi. Berkas itu digunakan sebagai percobaan yang bisa dijalankan di Node.js. Tanda bahaya tetap diperiksa oleh aturan keselamatan yang terpisah di `js/core/text-extraction.js`.

## Hasil Perbandingan

Jalankan:

```powershell
node tests/symptom-model-comparison.test.js
```

Kedua cara membaca diuji pada 40 kalimat yang sama:

| Hasil | Aturan kata kunci saat ini | Naive Bayes teks |
|---|---:|---:|
| Seluruh label kalimat tepat | 40/40 | 25/40 |
| Precision gejala positif | 100,0% | 88,0% |
| Recall gejala positif | 100,0% | 68,8% |
| F1 gejala positif | 100,0% | 77,2% |
| Penyangkalan benar | 4/4 | 0/4 |
| Kalimat tanpa gejala tetap kosong | 4/4 | 3/4 |

Nilai ini hanya berlaku untuk kumpulan simulasi kecil ini. Hasil 40/40 pada aturan kata kunci tidak berarti aplikasi 100% akurat untuk semua kalimat; contoh uji juga disusun oleh proyek dan jumlahnya terbatas.

## Contoh Kegagalan Model Teks

- Kata negasi seperti `tidak` atau `nggak` sering tidak cukup kuat untuk membuat model menandai gejala sebagai disangkal.
- Istilah singkat seperti `mencret`, `loyo`, dan `heartburn` terlewat ketika contoh sejenisnya jarang ada di data latihan.
- Kalimat `saya lapar ingin makan` keliru dianggap sebagai mual. Ini menunjukkan model kadang mengeluarkan gejala meskipun input tidak membicarakannya.
- Beberapa kalimat tanpa gejala mendapat label gejala.

Penyebab utamanya adalah data latihan yang sedikit dan kata-kata yang jarang muncul. Naive Bayes yang dicoba hanya belajar pola kata sederhana; model ini belum memahami arti kalimat seperti manusia.

## Keputusan

- [x] Periksa kembali jumlah, format, dan label 219 contoh.
- [x] Pastikan contoh uji terpisah dari latihan dan tidak memiliki pasangan kata yang terlalu mirip menurut pemeriksaan sederhana.
- [x] Pilih model yang dapat dijelaskan: Naive Bayes teks dengan tiga keadaan per gejala.
- [x] Latih model untuk memberi label gejala, bukan nama penyakit.
- [x] Bandingkan model dan aturan lama pada 40 contoh uji yang sama.
- [x] Tinjau contoh yang salah.
- [x] Pertahankan aturan saat ini sebagai pembaca utama karena hasil percobaan teks lebih rendah dan penyangkalannya belum baik.
- [x] Pastikan pemeriksaan tanda bahaya tetap terpisah dari model klasifikasi.
- [x] Jelaskan cara menjalankan dan keterbatasan percobaan.

## Berkas Terkait

- `tests/data/symptom-examples.csv`: kalimat simulasi latihan dan uji.
- `experiments/symptom-text-model.js`: model percobaan.
- `tests/symptom-model-comparison.test.js`: pembandingan model dan aturan lama.
- `js/core/text-extraction.js`: pembaca yang tetap dipakai aplikasi serta pemeriksaan tanda bahaya.

## Batas dan Langkah Selanjutnya

Model percobaan belum layak menggantikan aturan lama. Untuk mengujinya lagi, perlu lebih banyak contoh beragam yang diberi label dengan teliti, terutama kalimat penyangkalan dan kalimat tanpa gejala. Hindari menyalin kalimat pribadi yang memuat informasi kesehatan. Sebelum hasilnya dipakai sebagai evaluasi formal, mintalah pembimbing memeriksa label simulasi.

