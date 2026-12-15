<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/wordmark-dark.svg">
    <img src="assets/wordmark-light.svg" width="420" alt="killslop-anything">
  </picture>
</h1>

Temukan AI slop di tulisan Anda, rapikan, lalu buktikan hasilnya dengan perbandingan sebelum dan sesudah.

[English](README.md) · Bahasa Indonesia

[![ci](https://img.shields.io/github/actions/workflow/status/fajarhide/killslop-anything/ci.yml?branch=main&style=flat-square&label=ci&labelColor=0b1220)](https://github.com/fajarhide/killslop-anything/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/killslop-anything?style=flat-square&color=b6ff3b&labelColor=0b1220&logo=npm&logoColor=white)](https://www.npmjs.com/package/killslop-anything)
[![Node.js](https://img.shields.io/badge/Node.js-18.3%2B-b6ff3b?style=flat-square&labelColor=0b1220&logo=node.js&logoColor=white)](#mulai-cepat)
[![MIT license](https://img.shields.io/badge/license-MIT-b6ff3b?style=flat-square&labelColor=0b1220)](LICENSE)

</div>

<p align="center"><img src="assets/poster.png" width="840" alt="Sebelum: showcase/prose-en/2/before.md berskor 100 dengan 11 temuan yang ditandai dan diberi nomor. Sesudah: hasil tulis ulang berskor 0 dengan 11 temuan selesai diperbaiki. Di sampingnya wordmark killslop-anything dan ringkasan 47 aturan."></p>

killslop-anything memeriksa prosa Inggris dan Indonesia, pesan commit, dan isi PR untuk frasa yang membuat tulisan terasa buatan mesin: `Mari kita selami`, `Di era digital`, `memainkan peran penting`, `Semoga bermanfaat!`, em dash, atau paragraf penutup `Kesimpulannya,`. Tiap temuan menyebut baris, nama aturan, dan frasanya. Penulisan ulang diserahkan ke coding agent yang sudah Anda pakai, jadi alat ini berjalan offline, tidak pernah memanggil model, dan gratis.

[Mulai cepat](#mulai-cepat) · [Contoh](#sebelum-dan-sesudah) · [Perintah](#perintah) · [Pakai di CI](#pakai-di-ci) · [Skill agen](#skill-agen) · [Aturan](#aturan) · [Tanya jawab](#tanya-jawab) · [Roadmap](#roadmap) · [Changelog](CHANGELOG.md)

## Mulai cepat

Tidak perlu instal. Arahkan ke file Markdown atau teks apa saja:

```sh
npx killslop-anything check draft.md
```

```text
draft.md:1:1 warn prose.id.emoji-heading emoji in heading "# 🚀 Mengenal Antrean Tugas"
draft.md:3:1 warn prose.id.di-era di era digital "Di era digital"
draft.md:3:43 warn prose.id.puffery peran penting "memainkan peran yang sangat penting"
draft.md:3:80 warn prose.id.mari-kita mari kita selami "Mari kita selami"
...
draft.md:7:1 warn prose.id.summary-ending summary ending "Kesimpulannya,"
draft.md:7:44 warn prose.id.sycophancy basa-basi asisten "Semoga bermanfaat!"
draft.md: score 100 (prose-id, 12 findings)
```

Skornya dari 0 (bersih) sampai 100. Setelah itu rapikan:

1. `npx killslop-anything fix --write draft.md` menerapkan perbaikan mekanis yang aman, misalnya mengganti em dash dan en dash.
2. Minta coding agent Anda menulis ulang sisanya dengan [skill](#skill-agen): "Rapikan AI slop di draft.md lalu tampilkan diff-nya".
3. `npx killslop-anything diff sebelum.md sesudah.md` menampilkan perubahannya dan diakhiri penurunan skor, misalnya `score 100 -> 0 (12 findings fixed)`.

Butuh Node.js 18.3 atau lebih baru. Untuk perintah pendek `killslop`, jalankan `npm install -g killslop-anything`.

## Sebelum dan sesudah

Tiap pasangan adalah file nyata di [showcase/](showcase/), dan rangkaian tes memastikan tiap versi "sesudah" berskor lebih rendah dari versi "sebelum".

### Prosa Indonesia

<p align="center"><img src="assets/compare-prose-id.png" width="100%" alt="Perbandingan prosa Indonesia. Sebelum: skor 100 dengan 12 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan."></p>

### Pesan commit

<p align="center"><img src="assets/compare-commit.png" width="100%" alt="Perbandingan pesan commit. Sebelum: skor 100 dengan 9 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan."></p>

<details>
<summary>Contoh lain: prosa Inggris, isi PR, README proyek</summary>

### Prosa Inggris

<p align="center"><img src="assets/compare-prose.png" width="100%" alt="Perbandingan prosa Inggris. Sebelum: skor 100 dengan 11 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan."></p>

### Isi PR

<p align="center"><img src="assets/compare-pr.png" width="100%" alt="Perbandingan isi PR. Sebelum: skor 100 dengan 13 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan, langsung menjelaskan alasan perubahan, fallback, dan hasil uji."></p>

### README proyek (Inggris)

<p align="center"><img src="assets/compare-readme-en.png" width="100%" alt="Perbandingan README proyek versi Inggris. Sebelum: skor 100 dengan 11 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan."></p>

### README proyek (Indonesia)

<p align="center"><img src="assets/compare-readme-id.png" width="100%" alt="Perbandingan README proyek versi Indonesia. Sebelum: skor 100 dengan 8 temuan (emoji-heading, di-era, binary-contrast, stock-words, puffery, em-dash, summary-ending, sycophancy). Sesudah: skor 0 dengan 0 temuan, langsung menyebut metrik cache dan rasio hit."></p>

</details>

## Yang diperiksa

| Pack | Untuk | Aturan |
| --- | --- | --- |
| `prose-en` | Dokumen, README, dan tulisan berbahasa Inggris | 20 |
| `prose-id` | Prosa berbahasa Indonesia | 17 |
| `commit` | Pesan commit git | 13 |
| `pr` | Deskripsi pull request | 10 |

Pack dipilih otomatis: pesan git memakai `commit`, teks lain memakai `prose-en` atau `prose-id` sesuai bahasanya. Pakai `--pack pr` untuk isi PR karena isi PR tidak punya baris subjek git. Daftar lengkap aturan ada di bagian [Aturan](#aturan).

Blok kode, inline code, URL, target tautan, dan komentar HTML tidak pernah diperiksa, jadi contoh kode yang menyebut `utilize` tetap utuh.

## Perintah

```sh
killslop check catatan.md docs/*.md        # temuan dan skor dari 0 sampai 100
killslop check --max-score 10 docs/*.md    # exit 1 jika ada file berskor di atas 10
killslop check --git HEAD                  # periksa pesan commit terakhir
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix catatan.md                    # cetak perbaikan aman sebagai diff
killslop fix --write catatan.md            # tulis perbaikannya ke file
killslop diff sebelum.md sesudah.md        # diff beserta perubahan skor
killslop rules --pack prose-id             # daftar aturan di satu pack
```

<details>
<summary>Exit code, keluaran JSON, dan rumus skor</summary>

- **Exit code**: `0` jika bersih, `1` jika ada temuan bertingkat `error` (saat ini em dash dan en dash) atau skor melebihi `--max-score`, `2` jika argumen salah, file tidak ada, file biner, atau bukan UTF-8 valid.
- **JSON**: `--json` mencetak array objek `{ path, pack, score, findings }`.
- **Skor**: `min(100, round(sum * 1000 / max(50, wordCount)))`, dengan bobot `error = 10`, `warn = 4`, `info = 1`. Batas bawah 50 kata mencegah satu temuan langsung membuat skor commit pendek mentok.
- **Warna**: `fix` dan `diff` berwarna di terminal kecuali `NO_COLOR` disetel.

</details>

## Pakai di CI

Tambahkan satu langkah di job GitHub Actions supaya build gagal saat dokumentasi mulai bertele-tele:

```yaml
- run: npx killslop-anything check --max-score 10 README.md docs/*.md
```

Repo ini menjalankan pemeriksaan yang sama pada README, CHANGELOG, dan file skill-nya sendiri di tiap push.

## Hook commit

```sh
killslop hook install           # beri peringatan pada pesan commit yang bertele-tele
killslop hook install --block   # tolak commit jika ada temuan bertingkat error
killslop hook uninstall
```

Hook mengikuti `core.hooksPath` dan memakai `npx --yes killslop-anything` bila `killslop` belum terinstal. Hook yang bukan buatannya tidak akan ditimpa kecuali Anda memberi `--force`; hook lama itu lalu disimpan sebagai `commit-msg.killslop-backup` dan dipulihkan oleh `hook uninstall`.

## Skill agen

CLI menemukan masalahnya. Coding agent Anda menulis ulang, dipandu resep tiap pack.

- **Claude Code**: salin [skill/killslop](skill/killslop/SKILL.md) ke `~/.claude/skills/`.
- **Codex, Cursor, dan agen lain**: membaca [AGENTS.md](AGENTS.md).

Lalu minta dengan kalimat biasa:

```text
Rapikan AI slop di README.id.md lalu tampilkan diff-nya
Bersihkan pesan commit terakhir tanpa mengubah riwayat git
Periksa isi PR #12 dengan --pack pr dan rapikan bagian yang kena
```

Agen menjalankan `check`, menulis ulang hanya bagian yang ditandai (kode, URL, dan kutipan tetap persis), menjalankan `check` lagi sampai tidak ada error, lalu menampilkan diff beserta perubahan skornya. Untuk commit, agen mencetak pesan baru dan menyerahkan amend ke Anda.

## Cara kerja

<p align="center"><img src="assets/how-it-works.svg" width="900" alt="Alur kerja killslop-anything: 1 Mask menutupi blok kode, inline code, URL, dan komentar HTML; 2 Check memilih satu pack dan memberi skor 0 sampai 100 per 1.000 kata; 3 Fix menjalankan perbaikan mekanis atau agen menulis ulang rentang yang ditandai lalu menghasilkan diff sebelum dan sesudah."></p>

1. **Masking**: kode, URL, target tautan, dan komentar HTML dikosongkan di tempat, jadi nomor baris dan kolom tetap tepat.
2. **Pilih satu pack**: `--pack` diprioritaskan, pesan git memakai `commit`, teks lain memakai `prose-en` atau `prose-id` dari detektor bahasa.
3. **Periksa dan beri skor**: tiap aturan melaporkan rentang yang tepat sebagai `error`, `warn`, atau `info`, dan file mendapat skor per 1.000 kata.
4. **Perbaiki atau tulis ulang**: `fix` menerapkan penggantian yang aman; agen Anda menangani kalimat dan struktur, lalu `diff` memastikan skornya turun.

## Aturan

Rilis 1 berisi 47 aturan unik. `commit` meminjam tiga aturan bersama dari `prose-en`, dan `pr` sama dengan `commit` tanpa tiga aturan baris subjek.

<details>
<summary>Daftar lengkap 47 aturan per pack</summary>

#### `prose-en` (20 aturan)

| ID Aturan | Tingkat | Autofix | Yang diperiksa |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | ya | Tanda pisah em dash sebagai penopang ritme kalimat |
| `prose.en.en-dash` | `error` | ya | Tanda pisah en dash di teks berjalan |
| `prose.en.banned-words` | `warn` | sebagian | Kosakata klise AI (`delve`, `leverage`, `utilize`, `facilitate`, `robust`, `meticulous`, ...) |
| `prose.en.binary-contrast` | `warn` | tidak | Pola kontras `not X, but Y` / `not just X, it's Y` |
| `prose.en.throat-clearing` | `warn` | tidak | Pembuka basa-basi (`Here's the thing`, `Let me be clear`, `The truth is`) |
| `prose.en.faux-insight` | `warn` | tidak | Pembuka sok tahu (`what most people miss`, `nobody tells you`) |
| `prose.en.empty-phrase` | `warn` | tidak | Frasa kosong (`it's worth noting`, `in today's landscape`, `let's dive in`) |
| `prose.en.in-order-to` | `info` | ya | `in order to` padahal cukup `to` |
| `prose.en.superficial-ing` | `warn` | tidak | Klausa belakang `, highlighting/underscoring/showcasing ...` |
| `prose.en.puffery` | `warn` | tidak | Pujian bombastis (`stands as a testament`, `plays a crucial role`, `pivotal milestone`) |
| `prose.en.weasel` | `info` | tidak | Klaim tanpa sumber (`experts agree`, `studies show`, `research shows`) |
| `prose.en.summary-ending` | `warn` | tidak | Paragraf penutup `In conclusion`, `Overall,`, `In summary` |
| `prose.en.colon-reveal` | `info` | tidak | Label + titik dua dramatis (`The key takeaway: ...`) |
| `prose.en.rhetorical-setup` | `warn` | tidak | Pancingan retoris (`What if I told you`, `Think about it:`, `Let that sink in`) |
| `prose.en.negative-listing` | `warn` | tidak | Susunan klise `Not a X. Not a Y.` |
| `prose.en.sycophancy` | `warn` | tidak | Basa-basi asisten (`Great question!`, `Certainly!`, `I hope this helps`) |
| `prose.en.emoji-heading` | `warn` | tidak | Emoji dekoratif di judul Markdown |
| `prose.en.bold-sprinkle` | `info` | tidak | Lebih dari dua frasa tebal dalam satu paragraf non-daftar |
| `prose.en.fake-strong-verb` | `info` | tidak | `serves as a` / `stands as a` alih-alih `is` |
| `prose.en.transition-opener` | `info` | tidak | Awal kalimat `Additionally,`, `Furthermore,`, `Moreover,` |

#### `prose-id` (17 aturan)

| ID Aturan | Tingkat | Autofix | Yang diperiksa |
| --- | --- | --- | --- |
| `prose.id.em-dash` | `error` | ya | Em dash di prosa Indonesia |
| `prose.id.en-dash` | `error` | ya | En dash di prosa Indonesia |
| `prose.id.sycophancy` | `warn` | tidak | `Tentu saja!`, `Pertanyaan yang bagus`, `Semoga bermanfaat!`, `Semoga membantu ya` |
| `prose.id.mari-kita` | `warn` | tidak | `Mari kita selami/jelajahi/telusuri/kupas` |
| `prose.id.di-era` | `warn` | tidak | `di era digital/modern/saat ini`, `di dunia yang terus berkembang` |
| `prose.id.binary-contrast` | `info` | tidak | `bukan hanya X(,) melainkan Y` / `ini bukan soal X, melainkan Y` |
| `prose.id.empty-phrase` | `warn` | tidak | `perlu dicatat bahwa`, `penting untuk diingat`, `tidak dapat dipungkiri` |
| `prose.id.summary-ending` | `warn` | tidak | Paragraf penutup `Pada akhirnya,`, `Kesimpulannya,`, `Singkatnya,` |
| `prose.id.puffery` | `warn` | tidak | `memainkan peran penting`, `menjadi bukti nyata`, `tonggak penting` |
| `prose.id.stock-words` | `warn` | tidak | Kata serapan klise seperti `krusial`, `esensial`, `holistik`, `lanskap` |
| `prose.id.superficial-analysis` | `warn` | tidak | `Hal ini menunjukkan/mencerminkan/menegaskan bahwa` |
| `prose.id.weasel` | `info` | tidak | `para ahli sepakat` atau `studi menunjukkan` tanpa tahun di dekatnya |
| `prose.id.transition-opener` | `info` | tidak | Awal kalimat `Selain itu,`, `Lebih lanjut,`, `Tidak hanya itu,`, `Tak hanya itu,`; awal paragraf `Dengan demikian,`, `Oleh karena itu,` |
| `prose.id.filler` | `info` | tidak | `dalam hal ini`, `terkait dengan hal tersebut`, `Adapun` |
| `prose.id.listicle-opener` | `info` | tidak | `Berikut adalah beberapa/daftar` |
| `prose.id.promo-words` | `info` | tidak | `menghadirkan`, `hadir untuk`, `kian`, `ekosistem`, `sinergi`, `optimal`, `memanfaatkan`, `mulus` |
| `prose.id.emoji-heading` | `warn` | tidak | Emoji dekoratif di judul Markdown |

#### `commit` (13 aturan) dan `pr` (10 aturan)

| ID Aturan | Tingkat | Di `pr` | Yang diperiksa |
| --- | --- | --- | --- |
| `prose.en.em-dash` | `error` | ya | Em dash di pesan commit atau isi PR (autofix) |
| `prose.en.en-dash` | `error` | ya | En dash di pesan commit atau isi PR (autofix) |
| `prose.en.banned-words` | `warn` | ya | Kosakata klise AI (`utilize`, `leverage`, `robust`, ...) |
| `commit.subject-length` | `warn` | tidak | Baris subjek melebihi 72 karakter |
| `commit.subject-period` | `info` | tidak | Baris subjek diakhiri tanda titik |
| `commit.generic-subject` | `warn` | tidak | Subjek kabur (`Update`, `fix bug`, `WIP`, `refactor`) |
| `commit.restates-diff` | `warn` | ya | `This commit/PR adds/updates/introduces ...` |
| `commit.summary-section` | `warn` | ya | `## Summary` berpasangan dengan `## Changes`, atau `In summary` |
| `commit.key-changes` | `warn` | ya | Heading template `## Key Changes` / `Key improvements:` |
| `commit.emoji-bullets` | `warn` | ya | Butir daftar yang diawali emoji template |
| `commit.filler-adjectives` | `warn` | ya | `comprehensive`, `seamless`, `seamlessly`, `enhanced` |
| `commit.hedging` | `info` | ya | `should hopefully`, `might potentially`, `could possibly` |
| `commit.empty-section` | `warn` | ya | Heading dengan isi kosong, `None`, `N/A`, atau `-` |

</details>

## Akurasi

Menandai tulisan yang bagus lebih buruk daripada melewatkan satu ciri, jadi saat aturan berbenturan dengan tulisan nyata, aturannya dipersempit. Rangkaian tes menjaganya:

| Pemeriksaan | Cakupan | Standar lolos |
| --- | --- | --- |
| Fixture aturan | 47 aturan, 133 file fixture (`56` EN, `52` ID, `25` commit) | Tiap aturan menandai contoh `flag*` dan membiarkan contoh mirip `clean*` |
| Korpus bersih | 40 tulisan manusia (`10` EN, `10` ID, `20` commit) | Nol temuan `error` maupun `warn` |
| Showcase | 7 pasang sebelum dan sesudah | Tiap versi "sesudah" berskor lebih rendah, tanpa temuan `error` |

## Tanya jawab

- **Apakah alat ini membantu tulisan lolos detektor AI?** Tidak, dan tidak akan. Aturannya menandai kebiasaan yang membuat tulisan kabur, yang bisa dicek pembaca baris demi baris. Alat ini tidak menebak siapa penulisnya.
- **Apakah teks saya dikirim ke luar?** Tidak. `check`, `fix`, `diff`, dan hook berjalan lokal dan offline.
- **Apakah `fix` menyentuh blok kode atau URL?** Tidak. Keduanya di-mask sebelum aturan atau perbaikan berjalan.
- **Kenapa `--pack commit` menandai baris pertama deskripsi PR saya?** `commit` membaca baris 1 sebagai baris subjek git. Pakai `--pack pr` untuk isi PR.
- **Bahasanya salah tebak pada draf pendek.** Pakai `--pack prose-en` atau `--pack prose-id`. Draf campur bahasa menjalankan satu pack prosa, tidak pernah keduanya.
- **Bagaimana cara memperbarui?** `npx killslop-anything@latest check ...` atau `npm update -g killslop-anything`.

## Roadmap

"Anything" berarti sepuluh wilayah. Rilis 1 mencakup tiga yang pertama; sisanya direncanakan dengan urutan ini:

| Wilayah | Status |
| --- | --- |
| Prosa Inggris, prosa Indonesia, pesan commit, dan isi PR | rilis 1, sudah tersedia |
| Kode dan web UI | rilis 2 |
| Dokumentasi, diagram, dan GitHub Action | rilis 3 |
| Leaderboard model dan demo web | rilis 4 |
| Ekstensi browser, motion, dan video | rilis 5 |

Isi tiap rilis, dan alasan wilayah lain belum keluar, ada di [ROADMAP.md](ROADMAP.md).

## Proyek sejenis

[kill-ai-slop](https://github.com/yetone/kill-ai-slop) dan [unslop-anything](https://github.com/erkamyaman/unslop-anything) berfokus pada copy UI dan produk, sedangkan skill seperti [stop-slop](https://github.com/hardikpandya/stop-slop) dan [no-ai-slop](https://github.com/petergyang/no-ai-slop) berupa prompt untuk diikuti agen. killslop-anything berbentuk CLI dengan aturan deterministik yang teruji, skor terukur, serta diff sebelum dan sesudah lintas sepuluh wilayah rencana, termasuk pack bahasa Indonesia, pesan commit, dan isi PR sejak rilis 1.

## Kredit

Ide aturan berasal dari proyek berikut, seluruhnya berlisensi MIT atau Apache-2.0. Aturan di sini ditulis ulang dari awal.

- [no-ai-slop](https://github.com/petergyang/no-ai-slop) (MIT): daftar kata dan sebagian besar pola Inggris
- [stop-slop](https://github.com/hardikpandya/stop-slop) (MIT)
- [impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0)
- [hallmark](https://github.com/Nutlope/hallmark) (MIT)
- [anti-slop oleh miqdadbadjuber](https://github.com/miqdadbadjuber/anti-slop) (MIT)
- [unprompted](https://github.com/mocasus/unprompted) (MIT)
- [unslop-anything](https://github.com/erkamyaman/unslop-anything) (MIT)
- [anti-slop oleh dmmulroy](https://github.com/dmmulroy/anti-slop) (MIT)
- [humanizer-indonesia](https://github.com/adhiprib/humanizer-indonesia) (MIT): sikap menolak penghindaran detektor

## Lisensi

MIT: [LICENSE](LICENSE)
