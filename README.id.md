<div align="center">

<h1><img src="assets/wordmark.svg" width="440" alt="killslop-anything"></h1>

Temukan AI slop di tulisan Anda, rapikan, lalu buktikan hasilnya dengan perbandingan sebelum dan sesudah.

[English](README.md) · Bahasa Indonesia · [简体中文](README.zh.md) · [日本語](README.ja.md)

[![ci](https://img.shields.io/github/actions/workflow/status/fajarhide/killslop-anything/ci.yml?branch=main&style=flat-square&label=ci&labelColor=0b1220)](https://github.com/fajarhide/killslop-anything/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/killslop-anything?style=flat-square&color=b6ff3b&labelColor=0b1220&logo=npm&logoColor=white)](https://www.npmjs.com/package/killslop-anything)
[![Node.js](https://img.shields.io/badge/Node.js-18.3%2B-b6ff3b?style=flat-square&labelColor=0b1220&logo=node.js&logoColor=white)](#mulai-cepat)
[![MIT license](https://img.shields.io/badge/license-MIT-b6ff3b?style=flat-square&labelColor=0b1220)](LICENSE)

</div>

<p align="center"><img src="assets/poster.png" width="840" alt="Sebelum: showcase/prose-en/2/before.md berskor 100 dengan 11 temuan yang ditandai dan diberi nomor. Sesudah: hasil tulis ulang berskor 0 dengan 11 temuan selesai diperbaiki. Di sampingnya wordmark killslop-anything dan ringkasan 109 aturan untuk prosa Inggris, Indonesia, Mandarin, dan Jepang, commit, PR, kode, dan web UI."></p>

killslop-anything memeriksa prosa Inggris dan Indonesia, pesan commit, dan isi PR untuk frasa yang membuat tulisan terasa buatan mesin: `Mari kita selami`, `Di era digital`, `memainkan peran penting`, `Semoga bermanfaat!`, em dash, atau paragraf penutup `Kesimpulannya,`. Sejak 0.2.0 alat ini juga memeriksa komentar dan sisa kode yang ditinggalkan asisten AI di kode sumber Go, Rust, PHP, JavaScript, TypeScript, shell, dan Terraform. Sejak 0.3.0 prosa Mandarin juga diperiksa, baik aksara sederhana maupun tradisional: `值得注意的是`, `首先` `其次` `最后`, atau kalimat penutup `希望这些内容对你有帮助`. Sejak 0.5.0 prosa Jepang untuk blog dan dokumentasi juga diperiksa: `近年、〜が注目を集めています`, `重要な役割を果たします`, atau penutup `いかがでしたか？`. Sejak 0.6.0 kode web UI (CSS, class Tailwind, HTML, JSX, TSX, Vue, Svelte, dan Astro) juga diperiksa untuk tampilan bawaan landing page buatan generator: gradien ungu, teks bergradien, pill pengumuman di atas judul, dan grid kartu ikon yang seragam. Tiap temuan menyebut baris, nama aturan, dan frasanya. Penulisan ulang diserahkan ke coding agent yang sudah Anda pakai, jadi alat ini berjalan offline, tidak pernah memanggil model, dan gratis.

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

### Kode sumber

<p align="center"><img src="assets/compare-code.png" width="100%" alt="Perbandingan kode TypeScript. Sebelum: skor 100 dengan 11 temuan (banner, change-narration, swallowed-error, debug-leftover, placeholder, debug-output, emoji-output, assistant-signoff, dash). Sesudah: skor 0 dengan 0 temuan, catch kosong kini melempar ulang semua error kecuali file yang tidak ada."></p>

### Web UI

<p align="center"><img src="assets/compare-ui.png" width="100%" alt="Perbandingan landing page sebelum dan sesudah, dirender dengan killslop shot. Sebelum: halaman gelap dengan gradien ungu ke pink, judul bergradien, pill pengumuman, tiga tombol berpanah, deretan angka besar, dan enam kartu kaca seragam berikon sparkle dan roket; skor ui 100 dengan 44 temuan, satu di antaranya warn ui.cluster. Sesudah: teks yang sama dengan latar biru pucat seperti peta pelabuhan, judul biru tua, satu tombol utama kuning dan aksi lain sebagai link biasa, denah tambatan Pontoon A di samping judul, angka dalam satu kalimat biasa di antara dua garis cokelat dermaga, panel perencanaan tambatan, tabel pasang surut, dan empat fitur di bawah garis cokelat; skor ui 0 dengan 0 temuan. Diff: score 100 -> 0 (44 findings fixed)."></p>

Halaman sesudah mengikuti [showcase/ui/1/DESIGN.md](showcase/ui/1/DESIGN.md), panduan desain singkat untuk merek fiktif ini.

<details>
<summary>Contoh lain: prosa Inggris, Mandarin, dan Jepang, isi PR, README proyek, Go dan Terraform</summary>

### Prosa Inggris

<p align="center"><img src="assets/compare-prose.png" width="100%" alt="Perbandingan prosa Inggris. Sebelum: skor 100 dengan 11 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan."></p>

### Prosa Mandarin

<p align="center"><img src="assets/compare-zh.png" width="100%" alt="Perbandingan prosa Mandarin. Sebelum: skor 100 dengan 12 temuan (emoji-heading, era-opener, inflated-significance, stock-phrase, first-second-last, assistant-leftover). Sesudah: skor 0 dengan 0 temuan, langsung menyebut dua tugas lambat, tiga worker, dan respons 40 ms saat ada 1.000 permintaan."></p>

### Prosa Jepang

<p align="center"><img src="assets/compare-ja.png" width="100%" alt="Perbandingan prosa Jepang. Sebelum: skor 78 dengan 14 temuan (emoji-heading, era-opener, inflated-significance, first-second-last, stock-phrase, seo-closer, helpful-closer). Sesudah: skor 0 dengan 0 temuan, langsung menyebut tiga aturan review dan bug produksi yang turun dari 8 ke 3 per bulan."></p>

### Isi PR

<p align="center"><img src="assets/compare-pr.png" width="100%" alt="Perbandingan isi PR. Sebelum: skor 100 dengan 13 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan, langsung menjelaskan alasan perubahan, fallback, dan hasil uji."></p>

### README proyek (Inggris)

<p align="center"><img src="assets/compare-readme-en.png" width="100%" alt="Perbandingan README proyek versi Inggris. Sebelum: skor 100 dengan 11 temuan yang ditandai. Sesudah: skor 0 dengan 0 temuan."></p>

### README proyek (Indonesia)

<p align="center"><img src="assets/compare-readme-id.png" width="100%" alt="Perbandingan README proyek versi Indonesia. Sebelum: skor 100 dengan 8 temuan (emoji-heading, di-era, binary-contrast, stock-words, puffery, em-dash, summary-ending, sycophancy). Sesudah: skor 0 dengan 0 temuan, langsung menyebut metrik cache dan rasio hit."></p>

### Go dan Terraform

[showcase/code/2](showcase/code/2) berisi fungsi Go dengan gaya obrolan, langkah bernomor, dan `if err != nil {}` yang kosong. [showcase/code/3](showcase/code/3) berisi modul Terraform yang deskripsinya hanya mengulang nama variabel. Skor keduanya turun dari 100 ke 0.

</details>

## Yang diperiksa

| Pack | Untuk | Aturan |
| --- | --- | --- |
| `prose-en` | Dokumen, README, dan tulisan berbahasa Inggris | 20 |
| `prose-id` | Prosa berbahasa Indonesia | 17 |
| `prose-zh` | Prosa berbahasa Mandarin, aksara sederhana dan tradisional | 11 |
| `prose-ja` | Tulisan blog dan dokumentasi berbahasa Jepang | 14 |
| `commit` | Pesan commit git | 13 |
| `pr` | Deskripsi pull request | 10 |
| `code` | Komentar dan sisa kode di Go, Rust, PHP, JavaScript, TypeScript, shell, dan Terraform | 19 |
| `ui` | CSS, class Tailwind, dan markup di file HTML, JSX, TSX, Vue, Svelte, dan Astro | 18 |

Pack dipilih otomatis: pesan git memakai `commit`, file UI (`.css`, `.scss`, `.html`, `.vue`, `.svelte`, `.astro`) memakai `ui`, file `.jsx` dan `.tsx` memakai `code` dan `ui` dengan satu hasil untuk masing-masing, file kode lain memakai `code` sesuai ekstensinya (`.go`, `.rs`, `.php`, `.js`, `.ts`, `.sh`, `.tf` dan variannya, atau baris `#!` shell), teks lain memakai `prose-en`, `prose-id`, `prose-zh`, atau `prose-ja` sesuai bahasanya. Pakai `--pack pr` untuk isi PR karena isi PR tidak punya baris subjek git, dan `--lang` saat mengirim kode lewat stdin. Daftar lengkap aturan ada di bagian [Aturan](#aturan).

Blok kode, inline code, URL, target tautan, dan komentar HTML tidak pernah diperiksa, jadi contoh kode yang menyebut `utilize` tetap utuh. Di file kode, pack `code` membaca komentar, dan beberapa aturan membaca kode untuk panggilan debug, blok `catch` kosong, dan emoji di teks yang dicetak. Autofix-nya hanya menghapus komentar banner dan penanda akhir blok serta mengganti dash di dalam komentar, jadi perilaku program tidak pernah berubah. Di file `.jsx` dan `.tsx` tidak ada yang diperbaiki, hanya dilaporkan, karena scanner belum bisa membaca teks JSX.

## Perintah

```sh
killslop check catatan.md docs/*.md        # temuan dan skor dari 0 sampai 100
killslop check --max-score 10 docs/*.md    # exit 1 jika ada file berskor di atas 10
killslop check --git HEAD                  # periksa pesan commit terakhir
killslop check src/                        # semua file kode dan Markdown di src/
killslop check --files-from changed.txt    # path dari file, satu per baris, path:3-7,12 untuk rentang baris
killslop check --format github docs/       # anotasi GitHub plus ringkasan job
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix catatan.md                    # cetak perbaikan aman sebagai diff
killslop fix --write catatan.md            # tulis perbaikannya ke file
killslop diff sebelum.md sesudah.md        # diff beserta perubahan skor
killslop rules --pack prose-id             # daftar aturan di satu pack
killslop shot sebelum.html sesudah.html    # screenshot, gambar berdampingan, dan cek kontras
```

`shot` menerima dua file HTML atau URL dan menulis `before.png`, `after.png`, dan `compare.png` (`--out dir`, `--width 1280`, `--full-page`). Teks dengan kontras di bawah WCAG AA juga dilaporkan sebagai `info`. Perintah ini butuh Playwright, yang bukan dependensi paket: `npm i -D playwright && npx playwright install chromium`.

<details>
<summary>Exit code, keluaran JSON, dan rumus skor</summary>

- **Exit code**: `0` jika bersih, `1` jika ada temuan bertingkat `error` (saat ini em dash dan en dash) atau skor melebihi `--max-score`, `2` jika argumen salah, file tidak ada, file biner, atau bukan UTF-8 valid.
- **JSON**: `--json` (atau `--format json`) mencetak array objek `{ path, pack, score, findings }`. Tiap objek juga punya `older`, jumlah temuan di luar rentang baris `--files-from` (0 tanpa rentang). Ada satu objek per file dan pack, jadi path `.tsx` muncul dua kali, sekali untuk `code` dan sekali untuk `ui`.
- **Skor**: `min(100, round(sum * 1000 / max(50, wordCount)))`, dengan bobot `error = 10`, `warn = 4`, `info = 1`. Batas bawah 50 kata mencegah satu temuan langsung membuat skor commit pendek mentok. Skor `ui` bernilai 0 kecuali `ui.cluster` muncul, dan saat itu nilainya `min(100, 20 * D)`, dengan D jumlah aturan `ui` berbeda di dalam cluster, jadi catatan `info` di template bawaan tidak pernah menaikkannya.
- **Warna**: `fix` dan `diff` berwarna di terminal kecuali `NO_COLOR` disetel.

</details>

## Pakai di CI

GitHub Action ini memeriksa isi PR dengan pack `pr` dan baris yang ditambahkan pull request dengan pack yang cocok untuk tiap file. Temuan muncul sebagai anotasi di tab "Files changed" dan sebagai laporan lengkap di ringkasan job. Secara bawaan alat ini hanya melapor, dan langkahnya tetap lolos. Checkout ke sha head membuat nomor baris cocok dengan diff PR.

```yaml
name: killslop
on:
  pull_request:
    types: [opened, synchronize, reopened, edited]
permissions:
  contents: read
  pull-requests: read
jobs:
  killslop:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - uses: fajarhide/killslop-anything@v0
```

| input | bawaan | arti |
| --- | --- | --- |
| `pr-body` | `true` | Periksa isi PR dengan pack `pr`. Dilewati jika penulis PR adalah bot. |
| `files` | `changed` | `changed` memeriksa baris yang ditambahkan PR; `none` melewati file. |
| `fail-on` | `none` | `none` tidak pernah gagal karena temuan. `error` gagal jika ada temuan bertingkat error. `score` gagal jika ada skor di atas `max-score` atau ada temuan bertingkat error. |
| `max-score` | `30` | Hanya dipakai dengan `fail-on: score`. |
| `comment` | `false` | Kirim atau perbarui satu komentar PR berisi ringkasan. |
| `version` | (kosong) | Versi npm yang dijalankan. Jika kosong, dipakai versi di `package.json` pada ref action. |
| `exclude` | (kosong) | Glob (`*`, `**`, `?`) path yang dilewati, satu per baris. |

Hanya baris yang ditambahkan PR yang dinilai. Temuan lama di file yang berubah muncul di ringkasan sebagai jumlah saja dan tidak dihitung untuk `fail-on`. File yang diff-nya terlalu besar untuk dikirim GitHub dilewati dan disebut namanya di ringkasan.

`comment: true` butuh `permissions: pull-requests: write`. Pada pull request dari fork, token-nya hanya bisa membaca. Anotasi dan ringkasan tetap jalan, komentar dilewati dengan pesan notice, dan langkahnya tetap lolos. Pakai event `pull_request`. Action ini tidak pernah butuh `pull_request_target`.

Sistem CI lain bisa menjalankan CLI-nya langsung:

```yaml
- run: npx killslop-anything check --max-score 10 README.md docs/*.md
```

Repo ini menjalankan action tersebut di pull request-nya sendiri, dan pemeriksaan yang sama pada README, CHANGELOG, dan file skill-nya di tiap push, ditambah pack `code` pada kodenya sendiri dan pack `ui` pada file UI-nya sendiri.

## Hook commit

```sh
killslop hook install           # beri peringatan pada pesan commit yang bertele-tele
killslop hook install --block   # tolak commit jika ada temuan bertingkat error
killslop hook uninstall
```

Hook mengikuti `core.hooksPath` dan memakai `npx --yes killslop-anything` bila `killslop` belum terinstal. Hook yang bukan buatannya tidak akan ditimpa kecuali Anda memberi `--force`; hook lama itu lalu disimpan sebagai `commit-msg.killslop-backup` dan dipulihkan oleh `hook uninstall`.

## Skill agen

CLI menemukan masalahnya. Coding agent Anda menulis ulang, dipandu resep tiap pack.

- **Agen apa pun yang mendukung skill**: `npx skills add fajarhide/killslop-anything`.
- **Claude Code**: atau salin [skill/killslop](skill/killslop/SKILL.md) ke `~/.claude/skills/`.
- **Codex, Cursor, dan agen lain**: membaca [AGENTS.md](AGENTS.md).

Lalu minta dengan kalimat biasa:

```text
Rapikan AI slop di README.id.md lalu tampilkan diff-nya
Bersihkan pesan commit terakhir tanpa mengubah riwayat git
Hapus AI slop dari komentar di src/ tanpa mengubah kodenya
Periksa isi PR #12 dengan --pack pr dan rapikan bagian yang kena
```

Agen menjalankan `check`, menulis ulang hanya bagian yang ditandai (kode, URL, dan kutipan tetap persis), menjalankan `check` lagi sampai tidak ada error, lalu menampilkan diff beserta perubahan skornya. Untuk commit, agen mencetak pesan baru dan menyerahkan amend ke Anda.

## Cara kerja

<p align="center"><img src="assets/how-it-works.svg" width="900" alt="Alur kerja killslop-anything: 1 Mask menutupi blok kode, inline code, URL, dan komentar HTML; 2 Check memilih pack untuk input (file .tsx mendapat code dan ui) dan memberi skor 0 sampai 100 per 1.000 kata; 3 Fix menjalankan perbaikan mekanis atau agen menulis ulang rentang yang ditandai lalu menghasilkan diff sebelum dan sesudah."></p>

1. **Masking**: kode, URL, target tautan, dan komentar HTML dikosongkan di tempat, jadi nomor baris dan kolom tetap tepat.
2. **Pilih pack**: `--pack` diprioritaskan, pesan git memakai `commit`, file UI memakai `ui`, `.jsx` dan `.tsx` memakai `code` dan `ui`, file kode lain memakai `code` sesuai ekstensinya, teks lain memakai `prose-en`, `prose-id`, `prose-zh`, atau `prose-ja` dari detektor bahasa.
3. **Periksa dan beri skor**: tiap aturan melaporkan rentang yang tepat sebagai `error`, `warn`, atau `info`, dan file mendapat skor per 1.000 kata.
4. **Perbaiki atau tulis ulang**: `fix` menerapkan penggantian yang aman; agen Anda menangani kalimat dan struktur, lalu `diff` memastikan skornya turun.

## Aturan

Ada 109 aturan unik: 47 dari rilis 1, 19 di pack `code`, 11 di `prose-zh`, 14 di `prose-ja`, dan 18 di `ui`. `commit` meminjam tiga aturan bersama dari `prose-en`, dan `pr` sama dengan `commit` tanpa tiga aturan baris subjek.

<details>
<summary>Daftar lengkap 109 aturan per pack</summary>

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

#### `prose-zh` (11 aturan)

Aturan kepadatan baru menandai jika satu file punya minimal 3 kecocokan dan kepadatannya mencapai angka di tabel per 1.000 kata. Kata Mandarin dihitung dengan `Intl.Segmenter`.

| ID Aturan | Tingkat | Autofix | Yang diperiksa |
| --- | --- | --- | --- |
| `prose.zh.assistant-leftover` | `warn` | sebagian | Sisa balasan obrolan: `当然可以！`, `你说得对`, `作为一个AI模型`; perbaikannya menghapus kalimat penutup `希望这些内容对你有帮助` |
| `prose.zh.citation-artifact` | `warn` | ya | `?utm_source=chatgpt.com` di tautan dan token sitasi `turn0search0` dari jawaban chatbot yang ditempel |
| `prose.zh.emoji-heading` | `warn` | tidak | Emoji dekoratif di judul Markdown |
| `prose.zh.era-opener` | `info` | tidak | Pembuka paragraf `在当今这个数字化时代`, `在科技飞速发展的今天` |
| `prose.zh.first-second-last` | `info` | tidak | Urutan `首先`, `其次`, `最后` dalam satu paragraf |
| `prose.zh.not-but` | `info` | tidak | `不是X，而是Y`, `不只是X，更是Y`, `与其说X，不如说Y` (kepadatan, 4) |
| `prose.zh.stock-phrase` | `info` | tidak | `值得注意的是`, `综上所述`, `总的来说`, `不难看出` (kepadatan, 4) |
| `prose.zh.inflated-significance` | `info` | tidak | `至关重要`, `具有重要意义`, `发挥关键作用`, `重塑`, `开启新篇章` (kepadatan, 1,5) |
| `prose.zh.connector-opener` | `info` | tidak | Minimal 3 paragraf, dan minimal 40% dari semua paragraf, dibuka dengan `此外`, `然而`, `因此`, `与此同时` |
| `prose.zh.dash-density` | `info` | tidak | Tanda pisah sebagai kebiasaan ritme; deretan U+2014 dihitung satu (kepadatan, 10,5) |
| `prose.zh.bold-label` | `info` | tidak | Baris yang dibuka label tebal dan titik dua, misalnya `**更快的同步：**` (kepadatan, 4) |

`prose-zh` tidak punya temuan dash bertingkat `error`, karena dua tanda pisah berturut-turut adalah tanda baca baku dalam bahasa Mandarin. Aturannya disetel pada korpus bersih dan masih menunggu peninjau penutur asli.

#### `prose-ja` (14 aturan)

Aturan kepadatan baru menandai jika satu file punya minimal 3 kecocokan dan minimal 4 per 1.000 kata, keduanya wajib. Kata Jepang dihitung dengan `Intl.Segmenter`.

| ID aturan | Tingkat | Autofix | Yang diperiksa |
| --- | --- | --- | --- |
| `prose.ja.assistant-leftover` | `warn` | tidak | Sisa balasan chat: `もちろんです！` di awal baris, `素晴らしい質問ですね`, `AI言語モデルとして`, `私の知識は…時点` |
| `prose.ja.citation-artifact` | `warn` | ya | `?utm_source=chatgpt.com` di tautan dan token sitasi `turn0search0` dari jawaban chatbot yang ditempel |
| `prose.ja.emoji-heading` | `warn` | tidak | Emoji hiasan di dalam heading Markdown |
| `prose.ja.helpful-closer` | `info` | tidak | Paragraf yang ditutup `参考になれば幸いです`, `お役に立てれば幸いです`, atau `ご不明な点があれば…` |
| `prose.ja.seo-closer` | `info` | tidak | Paragraf yang dibuka `いかがでしたか？` |
| `prose.ja.era-opener` | `info` | tidak | Paragraf yang dibuka `現代社会において` atau `近年…が注目を集めています` |
| `prose.ja.first-second-last` | `info` | tidak | Rangka `まず`, `次に`, `最後に` dalam satu paragraf |
| `prose.ja.stock-phrase` | `info` | tidak | `と言えるでしょう`, `と言えます`, `重要なのは`, `注目すべきは`, `することが大切です`, `結論として`, `総じて` (kepadatan) |
| `prose.ja.inflated-significance` | `info` | tidak | `重要な役割を果たす`, `欠かせない存在`, `大きな可能性を秘めている`, `不可欠です` (kepadatan) |
| `prose.ja.not-but` | `info` | tidak | `単なるXではなくY`, `XではなくYこそ`, `というよりも` (kepadatan) |
| `prose.ja.connector-opener` | `info` | tidak | 3 paragraf atau lebih, dan minimal 40% dari semua paragraf, dibuka `さらに`, `加えて`, `一方で`, `そのため`, `結論として`, `総じて`, `また、` |
| `prose.ja.ending-repeat` | `info` | tidak | 4 kalimat berturut-turut atau lebih dalam satu paragraf dengan 5 karakter akhir yang sama, misalnya `しています。` |
| `prose.ja.dash-density` | `info` | tidak | Tanda pisah sebagai kebiasaan ritme; deretan seperti `――` dihitung satu (kepadatan) |
| `prose.ja.bold-label` | `info` | tidak | Baris yang dibuka label tebal dan titik dua, misalnya `**場所：**` (kepadatan) |

`prose-ja` tidak punya temuan dash bertingkat `error`, karena `――` adalah tanda baca baku dalam bahasa Jepang, dan `いかがでしたか` hanya `info` karena blog Jepang sudah memakainya jauh sebelum ada AI. Aturannya disetel pada korpus bersih dan masih menunggu peninjau penutur asli.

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

#### `code` (19 aturan)

| ID Aturan | Tingkat | Autofix | Yang diperiksa |
| --- | --- | --- | --- |
| `code.placeholder` | `error` | tidak | Kode yang belum ditulis: `// ... rest of code`, `// existing code here`, `// your code here` |
| `code.todo-macro` | `warn` | tidak | `todo!()` di Rust di luar kode tes |
| `code.assistant-signoff` | `warn` | tidak | Balasan obrolan di komentar: `Hope this helps`, `let me know if`, `as you can see` |
| `code.restating-comment` | `warn` | tidak | Komentar yang mengulang baris berikutnya, misalnya `// increment counter` di atas `counter++` |
| `code.dash` | `warn` | ya | Em dash atau en dash di komentar |
| `code.debug-leftover` | `warn` | tidak | `debugger`, `console.debug`, `console.log("here")`, `dbg!`, `var_dump`, `dd(`, `spew.Dump` |
| `code.emoji-output` | `warn` | tidak | Emoji di teks yang dicetak: `echo "✅ Done!"` |
| `code.tf-restating-description` | `warn` | tidak | `description = "The instance type"` pada variabel Terraform `instance_type` |
| `code.change-narration` | `info` | tidak | Cerita perubahan: `// Added retry to handle timeout`, `// Updated as requested` |
| `code.assistant-voice` | `info` | tidak | `Let's`, `Note that`, `This function is responsible for`, `robust`, `seamless`, `leverage` |
| `code.swallowed-error` | `info` | tidak | `catch (e) {}`, `Err(_) => {}`, `if err != nil {}` kosong tanpa komentar di dalamnya |
| `code.debug-output` | `info` | tidak | Keluaran yang mungkin sisa debug: `console.log` biasa, `fmt.Print*("DEBUG` di Go, `set -x` |
| `code.banner` | `info` | ya | Komentar pemisah: `// ===== Helpers =====` |
| `code.end-marker` | `info` | ya | `// end if`, `} // end for` |
| `code.empty-label` | `info` | tidak | `// Main logic`, `# Helper functions`, `// Variables` |
| `code.step-narration` | `info` | tidak | `// Step 1: ...`, `// Step 2: ...` |
| `code.vague-todo` | `info` | tidak | `// TODO: improve this`, `# FIXME later` |
| `code.emoji-comment` | `info` | tidak | Emoji di komentar |
| `code.ts-escape-hatch` | `info` | tidak | `@ts-ignore`, `@ts-nocheck`, `as any` |

`change-narration`, `assistant-voice`, dan `swallowed-error` bertingkat `info` karena kode buatan manusia yang rapi juga memakai bentuk yang sama ("Note that", `catch` kosong yang disengaja). Temuannya tetap muncul di laporan, tetapi tidak menggagalkan build.

#### `ui` (18 aturan)

Tiap pola sendirian bertingkat `info`, karena template bawaan seperti Bootstrap, Flowbite, dan shadcn/ui memakai sebagian pola ini apa adanya. `ui.cluster` satu-satunya `warn`: aturan ini muncul saat satu file memuat minimal 4 aturan `ui` yang berbeda dan salah satunya aturan kuat (gradien ungu, teks bergradien, glow tanpa offset, krem dan terakota, meta bertitik tengah, label dengan dash berspasi). Tidak ada aturan `ui` yang punya autofix.

| ID aturan | Tingkat | Yang diperiksa |
| --- | --- | --- |
| `ui.cluster` | `warn` | 4 pola `ui` berbeda atau lebih dalam satu file, minimal satu pola kuat |
| `ui.purple-gradient` | `info` | Gradien dari ungu, violet, atau indigo ke pink, biru, atau cyan (`from-purple-600 to-pink-500`, `linear-gradient`) |
| `ui.gradient-text` | `info` | Teks yang dipotong ke gradien (`bg-clip-text text-transparent`) |
| `ui.glow-shadow` | `info` | Bayangan berwarna pekat tanpa offset, atau class bayangan berwarna seperti `shadow-purple-500/50` |
| `ui.cream-terracotta` | `info` | Latar krem dengan aksen terakota atau tanah liat |
| `ui.middle-dot-meta` | `info` | Tiga item atau lebih yang digabung dengan titik tengah berspasi |
| `ui.spaced-dash-label` | `info` | Label huruf kapital diikuti em dash atau en dash berspasi |
| `ui.emoji-icons` | `info` | Emoji sebagai ikon judul, item daftar, link navigasi, atau tombol |
| `ui.placeholder-people` | `info` | `John Doe`, `Jane Doe`, `+1 (555)` di luar story, fixture, dan test |
| `ui.glass-stack` | `info` | Tiga panel buram tembus pandang atau lebih dalam satu file |
| `ui.eyebrow-caps` | `info` | Label kecil huruf kapital berjarak lebar tepat sebelum judul |
| `ui.hero-pill` | `info` | Pill bulat bergaris tepat sebelum `h1` |
| `ui.arrow-buttons` | `info` | Tiga tombol atau link atau lebih yang diakhiri panah |
| `ui.icon-card-grid` | `info` | Grid 3 atau 6 kartu dengan class yang sama, masing-masing berikon |
| `ui.uniform-card-kit` | `info` | Tiga kartu bersebelahan atau lebih dengan radius besar dan bayangan yang sama |
| `ui.stat-banner` | `info` | Deretan 3 atau 4 angka besar dengan label pendek (`99.9%`, `10K+`) |
| `ui.fake-terminal` | `info` | Titik merah, kuning, dan hijau yang meniru bingkai jendela |
| `ui.sparkle-icons` | `info` | Tiga atau lebih dari `Sparkles`, `Zap`, `Rocket`, `Bot`, `Wand2` sebagai ikon fitur |

</details>

## Akurasi

Menandai tulisan yang bagus lebih buruk daripada melewatkan satu ciri, jadi saat aturan berbenturan dengan tulisan nyata, aturannya dipersempit. Rangkaian tes menjaganya:

| Pemeriksaan | Cakupan | Standar lolos |
| --- | --- | --- |
| Fixture aturan | 109 aturan, 427 file fixture (`58` EN, `52` ID, `53` ZH, `62` JA, `25` commit, `110` kode, `67` UI) | Tiap aturan menandai contoh `flag*` dan membiarkan contoh mirip `clean*` |
| Korpus bersih | 40 tulisan manusia (`10` EN, `10` ID, `20` commit), 51 teks Mandarin (`23` dokumen resmi, `20` dokumentasi, `8` sastra), 35 teks Jepang (`27` dokumentasi dan Wikipedia, `8` esai dan undang-undang), dan 74 file kode dari 15 proyek open source, semuanya dari sebelum 2022 | Nol temuan `error` maupun `warn`; untuk Mandarin dan Jepang nol temuan di semua tingkat |
| Korpus UI | 43 file UI buatan manusia dari 7 proyek, semuanya dari sebelum 2021-06-29, dan 27 file template bawaan (Bootstrap, Start Bootstrap, Flowbite, Tailwind Labs, shadcn/ui) | Nol `warn` maupun `error` dari `ui` dan skor ui 0; catatan `info` boleh ada dan dihitung |
| Showcase | 15 pasang sebelum dan sesudah | Tiap versi "sesudah" berskor lebih rendah, tanpa temuan `error` |

Sebelum 0.2.0, pack `code` juga dijalankan pada 27.540 file dari 21 proyek open source besar (tiga per bahasa, di tag sebelum 2022). Hasilnya nol temuan `error` di ketujuh bahasa.

## Tanya jawab

- **Apakah alat ini membantu tulisan lolos detektor AI?** Tidak, dan tidak akan. Aturannya menandai kebiasaan yang membuat tulisan kabur, yang bisa dicek pembaca baris demi baris. Alat ini tidak menebak siapa penulisnya.
- **Apakah teks saya dikirim ke luar?** Tidak. `check`, `fix`, `diff`, dan hook berjalan lokal dan offline.
- **Apakah `fix` menyentuh blok kode atau URL?** Tidak. Keduanya di-mask sebelum aturan atau perbaikan berjalan.
- **Apakah `fix` mengubah kode sumber saya?** Tidak. Di file kode, `fix` hanya menghapus komentar banner dan penanda akhir blok serta mengganti dash di dalam komentar, dan di file `.jsx` dan `.tsx` tidak mengubah apa pun. Sisanya dikerjakan agen Anda lewat resep.
- **Kenapa `--pack commit` menandai baris pertama deskripsi PR saya?** `commit` membaca baris 1 sebagai baris subjek git. Pakai `--pack pr` untuk isi PR.
- **Bahasanya salah tebak pada draf pendek.** Pakai `--pack prose-en`, `--pack prose-id`, `--pack prose-zh`, atau `--pack prose-ja`. Draf campur bahasa menjalankan satu pack prosa, tidak pernah keduanya.
- **Apakah pack `ui` menggagalkan build saya di halaman Bootstrap atau shadcn/ui?** Tidak. Template bawaan yang dipakai apa adanya paling banyak mendapat catatan `info` dan skor ui 0. Hanya file yang menumpuk banyak pola yang mendapat warn `ui.cluster`.
- **Bagaimana cara memperbarui?** `npx killslop-anything@latest check ...` atau `npm update -g killslop-anything`.

## Roadmap

"Anything" berarti sepuluh wilayah. Rilis 1 mencakup tiga yang pertama, 0.2.0 menambah kode, 0.3.0 menambah prosa Mandarin, 0.4.0 menambah GitHub Action, 0.5.0 menambah prosa Jepang, dan 0.6.0 menambah web UI; sisanya direncanakan dengan urutan ini:

| Wilayah | Status |
| --- | --- |
| Prosa Inggris, prosa Indonesia, pesan commit, dan isi PR | rilis 1, sudah tersedia |
| Kode | rilis 2, sudah tersedia di 0.2.0 |
| Prosa Mandarin (`prose-zh`) | sudah tersedia di 0.3.0; aturannya menunggu peninjau penutur asli |
| GitHub Action | sudah tersedia di 0.4.0 |
| Prosa Jepang (`prose-ja`) | sudah tersedia di 0.5.0; aturannya menunggu peninjau penutur asli |
| Web UI (`ui`) | sudah tersedia di 0.6.0 |
| Dokumentasi dan diagram | rilis 3 |
| Leaderboard model dan demo web | rilis 4 |
| Ekstensi browser, motion, dan video | rilis 5 |

Isi tiap rilis, dan alasan wilayah lain belum keluar, ada di [ROADMAP.md](ROADMAP.md).

## Proyek sejenis

[kill-ai-slop](https://github.com/yetone/kill-ai-slop) dan [unslop-anything](https://github.com/erkamyaman/unslop-anything) berfokus pada copy UI dan produk, sedangkan skill seperti [stop-slop](https://github.com/hardikpandya/stop-slop) dan [no-ai-slop](https://github.com/petergyang/no-ai-slop) berupa prompt untuk diikuti agen. killslop-anything berbentuk CLI dengan aturan deterministik yang teruji, skor terukur, serta diff sebelum dan sesudah lintas sepuluh wilayah rencana, termasuk pack bahasa Indonesia, pesan commit, dan isi PR sejak rilis 1.

## Kredit

Ide aturan berasal dari proyek berikut. Aturan di sini ditulis ulang dari awal.

- [no-ai-slop](https://github.com/petergyang/no-ai-slop) (MIT): daftar kata dan sebagian besar pola Inggris
- [stop-slop](https://github.com/hardikpandya/stop-slop) (MIT)
- [impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0)
- [hallmark](https://github.com/Nutlope/hallmark) (MIT)
- [anti-slop oleh miqdadbadjuber](https://github.com/miqdadbadjuber/anti-slop) (MIT)
- [unprompted](https://github.com/mocasus/unprompted) (MIT)
- [unslop-anything](https://github.com/erkamyaman/unslop-anything) (MIT)
- [anti-slop oleh dmmulroy](https://github.com/dmmulroy/anti-slop) (MIT)
- [humanizer-indonesia](https://github.com/adhiprib/humanizer-indonesia) (MIT): sikap menolak penghindaran detektor
- [desloppify](https://github.com/peteromallet/desloppify) (lisensi khusus): hanya ide untuk pack `code`, tanpa menyalin kode atau daftar frasa
- [Wikipedia:AI生成文的特徵](https://zh.wikipedia.org/wiki/Wikipedia:AI生成文的特徵) (CC BY-SA): hanya ide untuk pack `prose-zh`
- [humanizer-zh oleh ninggui](https://github.com/ninggui/humanizer-zh) dan [humanizer-zh oleh deedeekong07-alt](https://github.com/deedeekong07-alt/humanizer-zh) (MIT): hanya ide untuk pack `prose-zh`
- [Wikipedia:Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (CC BY-SA): hanya ide untuk sisa chat dan artefak sitasi di `prose-ja`

## Lisensi

MIT: [LICENSE](LICENSE)
