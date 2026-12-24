# Perencanaan 8: Memakai Contoh Kalimat untuk Melatih Pembaca Gejala

## Masalahnya

Kumpulan 219 kalimat di `tests/data/symptom-examples.csv` dipakai untuk memeriksa pembacaan teks. Aplikasi belum memakai kumpulan itu untuk belajar. Model penyakit juga tidak memakai kalimat tersebut; model penyakit membaca 16 tanda gejala berbentuk angka.

Artinya, menambah kalimat di berkas tes saja tidak otomatis membuat chatbot lebih pintar.

## Tujuan

Mencoba model klasifikasi teks sederhana yang bisa mengubah kalimat menjadi daftar gejala **yang dialami** dan **yang disangkal**. Bandingkan hasilnya dengan aturan kata kunci yang sekarang dipakai.

Contoh:

| Kalimat | Hasil yang diharapkan |
|---|---|
| `kepala aku sakit banget` | Sakit Kepala dialami |
| `batuk nggak, pilek juga nggak` | Batuk dan Pilek tidak dialami |
| `cuaca di luar panas` | Tidak ada gejala yang dipilih |

## Rancangan Data

Setiap baris perlu berisi kalimat, daftar gejala positif, daftar gejala negatif, dan catatan bahwa contoh adalah simulasi. Gunakan nama label yang sama dengan `key` pada `features.js`.

- Pastikan tiap gejala memiliki contoh formal dan sehari-hari.
- Sertakan kalimat gabungan, penyangkalan, pertanyaan, typo, dan kalimat tanpa gejala.
- Periksa label sebelum dipakai. Label yang salah akan mengajari model hal yang salah.
- Tambahkan contoh baru dari orang lain secara sukarela dan tanpa informasi pribadi. Jangan mengumpulkan riwayat kesehatan pengguna tanpa kebutuhan dan perlindungan yang jelas.

## Cara Membandingkan

1. Simpan satu kumpulan untuk menyusun atau melatih model dan kumpulan lain untuk tes.
2. Pastikan kalimat yang hampir sama tidak tersebar di dua kumpulan. Kalau `kepala aku sakit` ada di latihan, jangan gunakan versi yang hanya beda satu kata sebagai satu-satunya bukti pengujian.
3. Jalankan aturan yang sekarang dan model klasifikasi pada kalimat uji yang sama.
4. Hitung gejala yang benar, gejala yang keliru ditambahkan, dan gejala yang terlewat.
5. Lihat contoh gagal satu per satu. Jangan memilih model hanya karena satu nilai persentasenya lebih tinggi.
6. Pertahankan aturan khusus tanda bahaya terpisah dari model yang belajar dari kalimat.

Model awal dapat berupa klasifikasi teks multi-label: satu kalimat bisa punya beberapa gejala. Jika teknologi pelatihan memakai Python, rencanakan dengan jelas cara memakai hasil model di aplikasi JavaScript. Jangan menaruh layanan pelatihan atau kunci rahasia di halaman browser.

## Berkas yang Mungkin Berubah

| Berkas | Perubahan |
|---|---|
| `tests/data/symptom-examples.csv` | Tambah dan rapikan contoh berlabel. |
| `js/core/text-extraction.js` | Bisa tetap menjadi pembanding atau diganti bertahap setelah model baru diuji. |
| `js/data/features.js` | Tetap menjadi sumber nama dan pertanyaan untuk 16 gejala. |
| `tests/` | Bandingkan aturan dan model pada kumpulan uji yang sama. |
| `README.md` | Jelaskan teknologi, cara menjalankan, dan batas hasil model. |

## Kriteria Selesai

- Model menerima kalimat dan mengembalikan label gejala positif/negatif yang dikenal aplikasi.
- Ada contoh uji yang tidak dipakai untuk melatih model.
- Hasil model dan hasil aturan lama dibandingkan berdampingan.
- Tanda bahaya dan kalimat tak dikenal tidak dipaksa menjadi gejala.
- Cara kerja serta keterbatasan model diterangkan dengan bahasa sederhana.

## Langkah Berikutnya

- [ ] Periksa lagi 219 contoh dan labelnya.
- [ ] Tambahkan variasi kalimat tanpa menyalin contoh yang hampir sama ke data uji.
- [ ] Pilih teknologi model klasifikasi teks yang bisa dijelaskan di tugas kuliah.
- [ ] Latih model untuk membaca gejala, bukan untuk memberi diagnosis langsung.
- [ ] Bandingkan model dengan aturan lama memakai data uji yang sama.
- [ ] Tinjau contoh yang salah sebelum memilih cara yang akan dipakai aplikasi.
