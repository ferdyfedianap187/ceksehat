# Catatan Penerapan Dataset Indonesian Medical Complaint NER

## Sumber

- Dataset: [Indonesian Medical Complaint NER](https://huggingface.co/datasets/mfaruqi/indonesian-medical-ner)
- Pembuat yang tercantum: Muhammad Faruqi
- Isi menurut kartu dataset: tulisan keluhan kesehatan berbahasa Indonesia dari forum kesehatan publik, dengan anotasi kata gejala, penyakit, obat, tindakan, dan lokasi.
- Lisensi metadata Hugging Face: CC BY-NC 4.0. Kartu dataset juga menyuruh pengguna mematuhi ketentuan sumber asli dan membatasi tujuan pada pendidikan/penelitian.
- Akses yang diperiksa: 24 Desember 2026. Tampilan dataset menunjukkan 2.240 baris. Kartu dataset masih menyebut total 2.027 baris, jadi jumlahnya perlu dikonfirmasi sebelum dipakai untuk laporan penelitian formal.

## Cara Dipakai di CekSehat

Dataset dipakai terbatas untuk memperkaya pembacaan teks gejala. Anotasi gejala tidak dipakai sebagai diagnosis dan tidak digunakan untuk melatih Naive Bayes.

Istilah yang cocok dengan daftar CekSehat dan dipakai:

| Istilah pada anotasi | Jumlah anotasi di tampilan dataset | Label CekSehat | Cara penerapan |
|---|---:|---|---|
| `kram otot` | 9 | Nyeri Otot | Ditambahkan sebagai variasi kata. |
| `lemah` | 5 | Lemas | Ditambahkan sebagai variasi kata. |
| `nyeri` | 218 | Bergantung lokasi | Tidak dipetakan sendirian. Hanya dipetakan saat disertai lokasi yang ada di fitur CekSehat, misalnya `nyeri di perut` atau `nyeri pada kepala`. |

Istilah seperti `gatal`, `panas`, dan `merah` tidak ditambahkan sendirian karena terlalu umum. Istilah gejala yang tidak cocok dengan 16 fitur CekSehat dibiarkan tidak dikenali agar tidak berubah menjadi gejala lain secara keliru.

## Perlindungan Data dan Batas Penggunaan

- Teks keluhan asli dan alamat forum tidak disalin ke aplikasi atau repositori.
- Yang disimpan hanya variasi kata umum yang sudah dipetakan ke fitur CekSehat.
- Dataset berasal dari forum, sehingga tulisan atau nama penyakit di dalamnya tidak dianggap diagnosis dokter yang sudah dipastikan.
- Penggunaan dibatasi untuk proyek pendidikan nonkomersial sesuai metadata lisensi yang tercantum. Ketentuan sumber tulisan asli tetap perlu dipatuhi.
- Dataset ini membantu pembacaan bahasa pengguna; dataset ini tidak membuktikan ketepatan prediksi penyakit.

## Pemeriksaan

Tes pada `tests/text-extraction.test.js` memastikan bahwa:

- `nyeri di bagian bawah perut` dikenali sebagai Nyeri Perut;
- `otot terasa kram` dikenali sebagai Nyeri Otot;
- `badan terasa lemah` dikenali sebagai Lemas;
- `nyeri di dada` tidak dipetakan ke salah satu gejala yang tersedia.
