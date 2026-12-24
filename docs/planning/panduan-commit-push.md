# Panduan Commit dan Push ke GitHub

Panduan ini untuk menyimpan perubahan CekSehat ke GitHub dari PowerShell. Commit menyimpan perubahan di komputer. Push mengirim commit itu ke GitHub.

## 1. Buka PowerShell di folder proyek

Pastikan PowerShell berada di folder proyek:

```powershell
cd "C:\Project Latihan\Kuliah\ceksehat"
```

## 2. Periksa perubahan

```powershell
git status
```

Perhatikan daftar file yang berubah. Jika ada perubahan yang tidak ingin disertakan, jangan lanjutkan dengan `git add -A`; tambahkan hanya file yang memang ingin disimpan.

Untuk melihat isi perubahan:

```powershell
git diff
```

## 3. Siapkan perubahan untuk commit

Jika semua perubahan yang terlihat memang ingin disimpan:

```powershell
git add -A
```

Jika hanya ingin menyimpan file tertentu, sebutkan nama filenya:

```powershell
git add README.md docs/planning/panduan-commit-push.md
```

Periksa lagi file yang sudah disiapkan:

```powershell
git status
git diff --cached
```

## 4. Buat commit

Tulis pesan singkat yang menjelaskan perubahan. Gunakan bahasa Indonesia:

```powershell
git commit -m "Jelaskan perubahan di sini"
```

Contoh:

```powershell
git commit -m "Rapikan dokumentasi proyek"
```

## 5. Kirim ke GitHub

Kirim commit pada branch `main`:

```powershell
git push origin main
```

Repositori yang dipakai CekSehat adalah:

```text
https://github.com/ferdyfedianap187/ceksehat
```

Jika GitHub meminta masuk atau autentikasi, ikuti petunjuk GitHub yang muncul. Jangan membagikan kata sandi atau token kepada siapa pun.

## 6. Pastikan push berhasil

```powershell
git status --short --branch
```

Jika berhasil dan semua perubahan sudah tersimpan, biasanya akan terlihat:

```text
## main...origin/main
```

Kamu juga dapat membuka repositori GitHub dan melihat apakah commit terbaru sudah muncul.

## Jika ada masalah

- **`nothing to commit`**: tidak ada perubahan baru yang sudah disiapkan. Periksa `git status`.
- **Push ditolak karena remote lebih baru**: jalankan `git pull --rebase origin main`, periksa hasilnya, lalu coba `git push origin main` lagi. Jika muncul konflik dan kamu bingung, berhenti dulu dan minta bantuan sebelum memilih perubahan.
- **Git meminta identitas pembuat commit**: atur nama dan email Git di komputer menggunakan petunjuk resmi Git. Gunakan email yang sesuai dengan akun GitHub jika ingin commit terhubung ke profilmu.

## Urutan singkat

```powershell
git status
git diff
git add -A
git status
git diff --cached
git commit -m "Pesan perubahan dalam bahasa Indonesia"
git push origin main
git status --short --branch
```
