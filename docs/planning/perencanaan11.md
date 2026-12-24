# Perencanaan 11: Membuat Pertanyaan Lanjutan Lebih Membantu

## Masalahnya

Bot sekarang bisa bertanya sampai tiga kali dengan pilihan “Ya” atau “Tidak”. Urutan pertanyaan dipilih dari perbedaan pola di data latihan. Cara ini belum bertanya kapan gejala mulai, apakah makin berat, atau informasi apa yang masih perlu diperjelas.

## Tujuan

Menggunakan pertanyaan lanjutan untuk melengkapi informasi gejala dan menjelaskan hasil dengan lebih baik. Pertanyaan tidak boleh membuat diagnosis pasti dan tidak boleh menunda arahan mencari pertolongan saat muncul tanda bahaya.

## Rancangan Pertanyaan

Kelompok pertanyaan yang dapat dipertimbangkan:

1. **Gejala utama:** memastikan pengguna memang mengalami gejala yang dikenali.
2. **Lama keluhan:** misalnya mulai kapan atau sudah berapa lama.
3. **Perubahan:** membaik, tetap, atau makin berat.
4. **Tanda bahaya:** pertanyaan khusus yang sudah ditinjau sumber kesehatan dan pembimbing.

Jangan menanyakan semuanya kepada setiap pengguna. Pilih yang paling berguna untuk keluhan yang sudah disebut dan jangan mengulang pertanyaan yang sudah dijawab.

## Urutan Kerja

1. Catat informasi apa saja yang sudah diketahui dari teks dan tombol gejala.
2. Tentukan pertanyaan mana yang paling membantu membedakan kondisi berdasarkan data yang tersedia.
3. Tambahkan pilihan selain “Ya/Tidak” bila diperlukan, seperti “tidak yakin” atau jawaban lama keluhan.
4. Batasi jumlah pertanyaan supaya alur tetap ringan, tetapi jangan menganggap tiga pertanyaan selalu cukup.
5. Jika ada tanda yang perlu perhatian segera, tampilkan arahan keselamatan yang sudah diperiksa sebelum melanjutkan skrining.
6. Setelah tiap jawaban, hitung ulang hasil dan pastikan jawaban lama tidak terhapus atau bertentangan tanpa penjelasan.
7. Uji alur pendek, alur dengan jawaban “tidak”, dan alur saat keluhan makin berat.

## Berkas yang Mungkin Berubah

| Berkas | Perubahan |
|---|---|
| `js/core/follow-up.js` | Aturan memilih dan menampilkan pertanyaan lanjutan. |
| `js/core/state.js` | Menyimpan jawaban durasi, perubahan keluhan, atau tingkat berat jika diperlukan. |
| `js/data/features.js` atau berkas data baru | Pertanyaan yang terkait dengan gejala. |
| `js/ui/` dan `css/` | Tampilan jawaban tambahan. |
| `tests/` | Uji urutan pertanyaan, jawaban, dan perhitungan ulang. |

## Kriteria Selesai

- Pertanyaan mengikuti gejala yang sudah disebut pengguna.
- Bot tidak menanyakan gejala yang sama berulang kali.
- Jawaban “tidak” tetap dicatat sebagai tidak dialami.
- Informasi waktu atau perubahan keluhan tidak dianggap sebagai gejala baru.
- Arahan tanda bahaya tidak bergantung pada skor penyakit saja.
- Pengguna tetap diberi tahu bahwa hasilnya adalah skrining awal, bukan diagnosis.

## Langkah Berikutnya

- [ ] Tinjau pertanyaan lanjutan yang sekarang dan catat bagian yang membingungkan.
- [ ] Tentukan pertanyaan waktu dan perubahan keluhan yang paling berguna.
- [ ] Tinjau kata-kata tanda bahaya dengan sumber dan pembimbing.
- [ ] Rancang aturan agar pertanyaan tidak berulang.
- [ ] Uji berbagai alur jawaban dan pastikan hasil diperbarui dengan benar.
- [ ] Catat apa yang berubah dan batas kemampuan skrining.
