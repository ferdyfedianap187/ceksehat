# Perencanaan 5: Pengembangan CekSehat Selanjutnya

Dokumen ini menjadi panduan sederhana untuk mengembangkan CekSehat sebagai tugas Kecerdasan Buatan. Pekerjaan dimulai dari data, karena hasil AI sangat bergantung pada contoh yang dipakai untuk belajar.

## 1. Kondisi Aplikasi Saat Ini

- CekSehat berjalan di browser.
- Aplikasi menggunakan metode Naive Bayes untuk mencocokkan gejala dengan kondisi.
- Data saat ini berisi 48 contoh yang dibuat sendiri.
- Aplikasi mengenali 16 jenis gejala dan 8 kondisi.
- Data tersebut adalah **data simulasi**, bukan catatan pasien nyata.

Data simulasi masih bisa digunakan untuk belajar dan menunjukkan cara kerja AI. Namun, hasilnya belum membuktikan bahwa aplikasi akurat untuk pasien sungguhan.

## 2. Tujuan Pengembangan

Mengembangkan skrining awal yang:

- memakai informasi gejala dengan sumber yang dapat diperiksa;
- dapat mempertimbangkan sekitar 15–20 kondisi secara bertahap;
- mengajukan pertanyaan sederhana untuk memperjelas keluhan;
- menunjukkan beberapa kemungkinan dan alasan singkatnya;
- menjelaskan bahwa hasilnya bukan diagnosis dokter.

## 3. Tahapan Pengerjaan

### Tahap 1 — Periksa data yang sudah ada

Buat tabel untuk 8 kondisi saat ini. Untuk setiap kondisi, catat:

| Bagian | Yang dicatat |
|---|---|
| Nama kondisi | Nama yang dipakai di aplikasi |
| Gejala | Gejala yang berhubungan dengan kondisi itu |
| Sumber | Tautan ke sumber kesehatan yang menjelaskan gejala |
| Jenis data | Tulis bahwa contoh saat ini adalah simulasi |
| Catatan | Hal yang belum pasti atau perlu diperiksa |

Jangan mengubah contoh simulasi menjadi seolah-olah data pasien.

### Hasil pemeriksaan awal

Sumber di bawah dipakai untuk memeriksa apakah gejala umum yang disebut di aplikasi masuk akal. **Sumber ini tidak mengesahkan 48 contoh buatan kita satu per satu dan tidak memberi tahu peluang suatu penyakit.**

| Kondisi di CekSehat | Gejala umum yang didukung sumber | Sumber | Catatan sederhana |
|---|---|---|---|
| Influenza | Demam, batuk, sakit tenggorokan, nyeri badan, lelah | [WHO: Influenza musiman](https://www.who.int/news-room/fact-sheets/detail/influenza-%28seasonal%29) | Gejala bisa mirip dengan infeksi pernapasan lain. |
| ISPA | Batuk, pilek, sakit tenggorokan, demam, bersin, sakit kepala, pegal, lemas | [Kemenkes: Gejala dan pencegahan ISPA](https://keslan.kemkes.go.id/view_artikel/4405/jangan-anggap-sepele-kenali-gejala-dan-cara-mencegah-ispa) | Sesak napas atau bibir kebiruan perlu perhatian medis segera. |
| Demam Berdarah (DBD) | Demam tinggi, sakit kepala, nyeri otot/sendi, mual, muntah, ruam | [WHO: Dengue](https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue) | Gejala saja tidak memastikan DBD; pemeriksaan tenaga kesehatan dapat diperlukan. |
| Tipes (Demam Tifoid) | Demam, sakit kepala, mual, sakit perut, gangguan buang air besar | [Kemenkes: Pedoman tifoid dewasa 2026](https://www.kemkes.go.id/id/clinical-guidelines-typhoid-fever-management-adults-2026) | Sumber ini adalah pedoman untuk orang dewasa. Diagnosis perlu pemeriksaan klinis/laboratorium. |
| GERD / Maag Akut | Rasa terbakar/nyeri di dada atau ulu hati, isi lambung naik, mual, sulit/nyeri menelan | [NIDDK: Gejala GERD](https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults/symptoms-causes) | “Maag” dan GERD bukan istilah yang selalu berarti kondisi yang sama; nama label perlu ditinjau. |
| Diare Akut | Buang air besar encer/lebih sering; muntah dan kehilangan cairan dapat menyertai | [WHO: Diare](https://www.who.int/en/news-room/fact-sheets/detail/diarrhoeal-disease) | Dehidrasi penting, tetapi belum menjadi salah satu dari 16 fitur aplikasi. |
| Rinitis Alergi | Bersin, hidung gatal/berair/tersumbat, mata gatal dan berair | [NHS: Rinitis alergi](https://www.nhs.uk/conditions/allergic-rhinitis/) | Gejalanya dapat menyerupai pilek biasa; pertanyaan tentang pemicu bisa membantu. |
| COVID-19 | Demam, batuk, lelah, nyeri badan, sesak, hidung berair/tersumbat, perubahan penciuman/perasa | [WHO: COVID-19](https://www.who.int/news-room/fact-sheets/detail/coronavirus-disease-%28covid-19%29) | Gejala berubah-ubah dan dapat mirip influenza atau ISPA. |

Status: sumber awal untuk 8 kondisi sudah dicatat. Tabel ini belum merupakan pemeriksaan dokter terhadap dataset latihan.

### Tahap 2 — Tambah kondisi sedikit demi sedikit

- Target akhirnya adalah sekitar 15–20 kondisi.
- Jangan menambahkan semuanya sekaligus.
- Tambahkan kondisi hanya setelah informasi gejalanya punya sumber dan sudah diperiksa.
- Catat kondisi yang gejalanya mirip, supaya aplikasi tidak memaksakan satu jawaban.
- Dataset dari GitHub boleh dipelajari sebagai contoh kalimat, tetapi jangan dianggap bukti akurasi pada pasien nyata.

### Tahap 3 — Perjelas pertanyaan kepada pengguna

Selain menanyakan gejala, aplikasi dapat menanyakan hal sederhana seperti:

- Sejak kapan keluhan mulai terasa?
- Apakah keluhan makin berat?
- Apakah ada gejala lain yang dirasakan?

Pertanyaan lanjutan harus membantu membedakan kemungkinan kondisi dan mudah dipahami pengguna.

### Tahap 4 — Uji kemampuan AI

- Siapkan beberapa contoh baru yang tidak dipakai untuk melatih model.
- Periksa apakah hasil AI sesuai dengan label pada contoh tersebut.
- Catat contoh yang salah atau sulit dibedakan.
- Jelaskan bahwa hasil pengujian hanya berlaku untuk data simulasi yang digunakan.
- Jangan menyatakan aplikasi terbukti akurat untuk pasien nyata tanpa pengujian menggunakan data pasien yang berizin dan diagnosis yang sudah diperiksa tenaga kesehatan.

### Tahap 5 — Rapikan cara aplikasi menampilkan hasil

Hasil skrining sebaiknya:

- menampilkan beberapa kemungkinan, bukan memaksa satu jawaban;
- menjelaskan gejala yang cocok secara singkat;
- menyebutkan jika informasi yang diberikan belum cukup;
- mengingatkan pengguna bahwa hasilnya bukan diagnosis;
- memberi arahan mencari tenaga kesehatan jika keluhan berat atau memburuk.

## 4. Urutan Prioritas

Urutan kerja yang disarankan:

1. Periksa dan beri sumber pada informasi gejala dari 8 kondisi saat ini.
2. Rapikan data simulasi dan dokumentasikan cara pembuatannya.
3. Tambahkan kondisi secara bertahap sampai cakupan yang dituju tercapai.
4. Perbaiki pertanyaan lanjutan.
5. Uji model dengan contoh yang tidak dipakai untuk latihan.
6. Perbaiki tampilan hasil berdasarkan temuan pengujian.

## 5. Kriteria Berhasil

- Sumber informasi gejala untuk kondisi yang digunakan tercatat.
- Data simulasi disebut sebagai data simulasi.
- Kondisi baru ditambahkan setelah informasi dan gejalanya diperiksa.
- Hasil AI diuji dengan contoh yang tidak dipakai untuk latihan.
- Aplikasi menampilkan ketidakpastian dengan jelas.
- Dokumentasi tidak mengklaim CekSehat sebagai alat diagnosis atau menyatakan akurasi klinis tanpa bukti yang sesuai.

## 6. Langkah Berikutnya

1. Jalankan aplikasi dan perhatikan judul grafik serta catatan baru tentang persentase.
2. Coba masukkan keluhan yang sama sebelum dan sesudah perubahan untuk melihat bahwa skor model tetap sama, tetapi artinya dijelaskan lebih jujur.
3. Setelah itu, periksa setiap baris data latihan dan tandai gejala yang belum cocok dengan sumber.
4. Minta dosen/pembimbing atau tenaga kesehatan meninjau tabel sebelum mengubah angka pada data latihan.

## 7. Kemajuan Praktik

- [x] Mencatat sumber awal untuk gejala pada 8 kondisi yang sudah ada.
- [x] Menjelaskan di aplikasi bahwa persentase berasal dari perbandingan dengan data simulasi.
- [x] Menambahkan keterangan di kode bahwa 48 contoh bukan data pasien.
- [ ] Memeriksa satu per satu semua 48 contoh bersama sumber gejala.
- [ ] Meminta dosen/pembimbing atau tenaga kesehatan meninjau isi data.
- [ ] Memilih dan menambahkan kondisi berikutnya.
- [ ] Membuat contoh uji terpisah untuk mengukur hasil model.
- [ ] Menambah pertanyaan tentang lama dan tingkat berat keluhan.

Perubahan yang sudah dibuat dapat dicoba dengan membuka `index.html`. Cara membandingkan sebelum dan sesudah dijelaskan pada catatan praktik di bawah:

| Sebelum | Sesudah |
|---|---|
| Grafik bertajuk “Kemungkinan Sementara”. | Grafik bertajuk “Kecocokan pada Data Simulasi”. |
| Angka persentase dapat disalahpahami sebagai peluang seseorang memiliki penyakit. | Ada keterangan bahwa persentase hanya membandingkan keluhan dengan contoh latihan. |
| Catatan hasil menyebut skrining awal, tetapi tidak menjelaskan asal angka. | Kartu hasil menyebut contoh dibuat untuk simulasi dan bukan data pasien. |

Angka yang dihitung model belum diubah. Perubahan ini memperjelas arti angka tersebut, bukan membuat model lebih akurat.
