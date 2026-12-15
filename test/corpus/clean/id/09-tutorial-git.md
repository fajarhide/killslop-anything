# Membatalkan commit terakhir di Git

Kadang kita commit terlalu cepat: ada file yang lupa ditambahkan, atau pesan commit salah ketik. Panduan ini menjelaskan cara memperbaikinya, selama commit tersebut belum di-push.

Kalau cuma pesan commit yang salah, jalankan:

```sh
git commit --amend -m "Pesan yang benar"
```

Perintah ini mengganti commit terakhir dengan commit baru yang isinya sama tapi pesannya berbeda.

Kalau ada file yang lupa ditambahkan, tambahkan dulu file itu, lalu amend tanpa mengubah pesan:

```sh
git add file-yang-lupa.txt
git commit --amend --no-edit
```

Kalau ingin membatalkan commit tapi tetap menyimpan perubahannya di working directory, gunakan:

```sh
git reset --soft HEAD~1
```

Setelah ini, perubahan kembali ke status staged, dan kita bisa commit ulang dengan susunan yang lebih rapi.

Hati-hati dengan `git reset --hard`. Perintah itu membuang commit sekaligus perubahannya, dan perubahan yang belum pernah di-commit tidak bisa dikembalikan. Saya pernah kehilangan pekerjaan setengah hari karena perintah ini, jadi sekarang saya selalu cek `git status` dulu sebelum menjalankannya.

Kalau commit sudah telanjur di-push ke repositori bersama, jangan pakai amend atau reset, karena riwayat teman satu tim akan berbeda dengan riwayat di server. Gunakan `git revert`, yang membuat commit baru untuk membatalkan perubahan lama. Riwayatnya jadi lebih panjang, tapi tidak ada yang rusak.

Untuk latihan, buat repositori kosong, commit beberapa file, lalu coba ketiga perintah di atas. Lebih baik belajar di repositori percobaan daripada di proyek yang sedang dikerjakan.
