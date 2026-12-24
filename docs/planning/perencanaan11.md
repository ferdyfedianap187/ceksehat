# Perencanaan 11: Membuat Pertanyaan Lanjutan Lebih Membantu

## Tujuan

Pertanyaan lanjutan perlu membantu pengguna melengkapi gejala tanpa membuat mereka memilih jawaban tertentu, mengulang pertanyaan, atau mengira jawaban tentang lama keluhan sebagai gejala baru.

## Perubahan yang Diterapkan

- Urutan pertanyaan tetap memilih gejala yang paling membantu membedakan tiga kondisi teratas menurut pola data latihan.
- Kalimat pertanyaan sekarang menyebut bahwa tujuannya membandingkan keluhan yang sudah diceritakan, lalu menanyakan kondisi saat ini dengan nada netral.
- Jawaban tersedia dalam tiga pilihan: **Ya, saya alami**, **Tidak**, dan **Tidak yakin**.
- Jawaban “Tidak” disimpan sebagai gejala yang disangkal. “Tidak yakin” tidak dianggap positif atau negatif, tetapi dicatat agar gejala yang sama tidak ditanyakan lagi.
- Gejala yang sudah disebut pengguna, disangkal, atau belum diyakini tidak muncul lagi di daftar pertanyaan.
- Batas pertanyaan otomatis tetap maksimal tiga. Jika pertanyaan habis atau batas tercapai, aplikasi melanjutkan ke hasil skrining dengan keterangan bahwa hasil bukan diagnosis.
- Jika pengguna menjawab “Ya” untuk sesak napas pada pertanyaan lanjutan, aplikasi menampilkan peringatan keselamatan dan menghentikan pertanyaan skrining. Tanda bahaya tidak ditentukan dari skor penyakit.
- Pertanyaan tentang durasi dan perubahan keluhan belum ditambahkan ke penilaian. Data latihan tidak memuat informasi tersebut, sehingga jawaban seperti “sudah tiga hari” atau “makin berat” tidak boleh dihitung sebagai gejala baru atau mengubah skor tanpa dasar data yang sesuai.

## Pemeriksaan

Jalankan:

```powershell
node tests/follow-up.test.js
node tests/text-extraction.test.js
```

Tes `follow-up.test.js` memeriksa bahwa gejala yang sudah dijawab tidak ditanyakan ulang, jawaban Ya/Tidak/Tidak yakin masuk ke tempat yang benar, dan tanda sesak dari pertanyaan lanjutan memicu peringatan sebelum alur berhenti. Tes pembacaan teks juga memastikan lama/perubahan keluhan tidak menambah gejala baru.

## Status

- [x] Tinjau alur pertanyaan lama yang hanya memberi pilihan Ya/Tidak.
- [x] Pertahankan pemilihan pertanyaan yang berhubungan dengan gejala dan data yang sudah tersedia.
- [x] Tambahkan jawaban “Tidak yakin”.
- [x] Cegah pertanyaan yang sama muncul lagi setelah jawaban positif, negatif, atau tidak yakin.
- [x] Pastikan informasi durasi/perubahan tidak menjadi gejala baru.
- [x] Tampilkan peringatan keselamatan dan hentikan pertanyaan lanjutan saat sesak napas terkonfirmasi.
- [x] Uji jawaban Ya, Tidak, Tidak yakin, pengulangan, dan tanda bahaya.
- [ ] Minta pembimbing meninjau kembali kata-kata tanda bahaya. Tidak ada teks tanda bahaya baru selain penggunaan aturan yang sudah tersedia.

## Batas dan Langkah Lanjut

Urutan pertanyaan masih ditentukan dari contoh simulasi, bukan hasil penelitian klinis. Jawaban durasi dan perubahan keluhan belum memengaruhi hasil penyakit. Untuk memakai informasi itu dalam penilaian, perlu data dan sumber yang sesuai serta pemeriksaan pembimbing. Hasil CekSehat tetap skrining awal dan bukan diagnosis.
