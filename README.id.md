<div align="center">

# killslop-anything

Temukan AI slop, rapikan, lalu lihat perbandingan sebelum dan sesudahnya.

<code>npx killslop-anything check README.id.md</code>

[English](README.md) · Bahasa Indonesia

[Cakupan](#cakupan) · [Sebelum dan sesudah](#sebelum-dan-sesudah) · [Cara kerja](#cara-kerja) · [Instalasi](#instalasi) · [Perintah](#perintah) · [Aturan](#aturan) · [Skill agen](#skill-agen) · [Terukur](#terukur) · [Batasan](#batasan) · [Tanya jawab](#tanya-jawab) · [Changelog](CHANGELOG.md)

[![ci](https://img.shields.io/github/actions/workflow/status/fajarhide/killslop-anything/ci.yml?branch=main&style=flat-square&label=ci)](https://github.com/fajarhide/killslop-anything/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/killslop-anything?style=flat-square&color=f5a623&logo=npm&logoColor=white)](https://www.npmjs.com/package/killslop-anything)
[![Node.js](https://img.shields.io/badge/Node.js-18.3%2B-339933?style=flat-square&logo=node.js&logoColor=white)](#instalasi)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

</div>

---

Aturannya deterministik. Pemeriksaan berjalan offline, di CI atau di git hook, dan tiap temuan menyebut baris beserta nama aturan yang bisa diperiksa ulang. Penulisan ulang bagian yang ditandai diserahkan ke coding agent yang sudah Anda pakai (Claude Code, Codex, Cursor) lewat skill di repo ini, jadi CLI-nya tidak pernah memanggil model dan gratis dijalankan.

<p align="center"><img src="assets/poster.png" width="840" alt="Sebelum: draft.md berskor 100 dengan frasa pengisi yang ditandai. Sesudah: prosa lugas berskor 0 dengan 11 temuan selesai diperbaiki."></p>

## Cakupan

"Anything" mencakup sepuluh wilayah. Rilis 1 berisi tiga wilayah pertama dalam empat pack (`prose-en`, `prose-id`, `commit`, `pr`) lewat CLI, hook `commit-msg`, dan skill agen; bagian inti sudah menyiapkan tipe lokasi yang dibutuhkan wilayah lain.

| Wilayah | Titik masuk | Status |
| --- | --- | --- |
| Prosa Inggris | `prose-en` (20 aturan), CLI, skill | rilis 1 |
| Prosa Indonesia | `prose-id` (17 aturan), CLI, skill | rilis 1 |
| Pesan commit dan isi PR | `commit` (13 aturan), `pr` (10 aturan), hook `commit-msg`, skill | rilis 1 |
| Web UI | diff kode sumber dan tampilan halaman | direncanakan, rilis 2 |
| Kode | aturan AST dan code diff | direncanakan, rilis 2 |
| Dokumentasi | aturan struktur Markdown, GitHub Action | direncanakan, rilis 3 |
| Diagram | diff Mermaid dan diagram lain | direncanakan, rilis 3 |
| Model | leaderboard slop pada kumpulan prompt tetap | direncanakan, rilis 4 |
| Halaman web yang dibaca | ekstensi browser, demo web | direncanakan, rilis 4 hingga 5 |
| Motion dan video | aturan timeline, diff klip | direncanakan, rilis 5 |

Isi tiap rilis yang direncanakan ada di [ROADMAP.md](ROADMAP.md).

## Sebelum dan sesudah

Tiap pasangan di bawah berasal dari folder [showcase/](showcase/prose-id/2/before.md). `killslop check` menunjuk baris dan aturan yang kena; `killslop diff` mencetak patch beserta perubahan skornya.

### README proyek (Inggris)

<p align="center"><img src="assets/compare-readme-en.png" width="100%" alt="Perbandingan README proyek versi Inggris. Sebelum: skor 100 dengan 11 temuan. Sesudah: skor 0 dengan 0 temuan."></p>

### README proyek (Indonesia)

<p align="center"><img src="assets/compare-readme-id.png" width="100%" alt="Perbandingan README proyek versi Indonesia. Sebelum: skor 100 dengan 10 temuan (emoji-heading, di-era, binary-contrast, stock-words, mari-kita, puffery, em-dash, summary-ending, sycophancy). Sesudah: skor 0 dengan 0 temuan, langsung menyebut metrik cache dan rasio hit."></p>

### Prosa Inggris

<p align="center"><img src="assets/compare-prose.png" width="100%" alt="Perbandingan prosa Inggris. Sebelum: skor 100 dengan 11 temuan. Sesudah: skor 0 dengan 0 temuan."></p>

### Prosa Indonesia

<p align="center"><img src="assets/compare-prose-id.png" width="100%" alt="Perbandingan prosa Indonesia. Sebelum: skor 100 dengan 13 temuan. Sesudah: skor 0 dengan 0 temuan."></p>

### Pesan commit

<p align="center"><img src="assets/compare-commit.png" width="100%" alt="Perbandingan pesan commit. Sebelum: skor 100 dengan 9 temuan. Sesudah: skor 0 dengan 0 temuan."></p>

### Isi PR

<p align="center"><img src="assets/compare-pr.png" width="100%" alt="Perbandingan isi PR. Sebelum: skor 100 dengan 13 temuan. Sesudah: skor 0 dengan 0 temuan, langsung menjelaskan alasan perubahan, fallback, dan hasil uji."></p>

## Cara kerja

<p align="center"><img src="assets/how-it-works.svg" width="900" alt="Alur kerja killslop-anything: 1 Mask menutupi blok kode, inline code, URL, dan komentar HTML; 2 Check memilih satu pack dan memberi skor 0 sampai 100 per 1.000 kata; 3 Fix menjalankan perbaikan mekanis atau agen menulis ulang rentang yang ditandai lalu menghasilkan diff sebelum dan sesudah."></p>

1. **Masking**: Blok kode berpagar maupun terindentasi, inline code, URL, target tautan/gambar Markdown, definisi referensi, dan komentar HTML dikosongkan sementara supaya posisi karakter tetap sejajar dan kode tidak pernah dinilai sebagai prosa.
2. **Pilih satu pack**: `--pack` diprioritaskan; `--git <ref>` dan `COMMIT_EDITMSG` memakai `commit`; teks lain memakai `prose-en` atau `prose-id` dari detektor bahasa. Satu input tidak pernah menjalankan dua pack prosa sekaligus.
3. **Periksa dan beri skor**: Aturan melaporkan baris dan kolom persis (`error`, `warn`, atau `info`) serta skor `0` sampai `100` yang dinormalisasi per 1.000 kata.
4. **Perbaiki atau tulis ulang**: `killslop fix` menjalankan perbaikan mekanis yang aman (tanda pisah em/en dash, `utilize`, `facilitate`, `in order to`). Urusan gaya bahasa dan struktur ditulis ulang oleh coding agent memakai resep pack, lalu diverifikasi dengan `killslop diff`.

## Instalasi

Jalankan langsung lewat `npx`:

```sh
npx killslop-anything check README.id.md
```

Atau pasang sekali untuk memakai perintah singkat `killslop`:

```sh
npm install -g killslop-anything
killslop check README.id.md
```

Membutuhkan Node.js 18.3 atau lebih baru.

## Perintah

```sh
killslop check catatan.md docs/*.md        # temuan dan skor dari 0 sampai 100
killslop check --max-score 10 docs/*.md    # gagalkan CI jika skor melewati 10
killslop check --git HEAD                  # periksa pesan commit terakhir
gh pr view 12 --json body -q .body | killslop check --pack pr -
killslop fix catatan.md                    # perbaikan mekanis aman, dicetak sebagai diff
killslop fix --write catatan.md            # sama, langsung ditulis ke file
killslop diff sebelum.md sesudah.md        # perbandingan sebelum dan sesudah beserta skor
killslop rules                             # daftar semua aturan di semua pack
killslop rules --pack prose-id             # daftar aturan di satu pack
```

<details>
<summary>Pemilihan pack, exit code, rumus skor, dan masking</summary>

- **Pemilihan pack**: Tiap input mendapat satu pack (`prose-en`, `prose-id`, `commit`, atau `pr`). Pakai `--pack pr` untuk isi PR karena isi PR tidak punya baris subjek git.
- **Exit code**: `check` keluar dengan `0` jika bersih, `1` jika ada temuan bertingkat `error` (saat ini em dash dan en dash) atau skor melebihi `--max-score N`, dan `2` jika argumen salah, file tidak ada, file biner, atau bukan UTF-8 valid.
- **Mode JSON**: `--json` mencetak array objek `{ path, pack, score, findings }` untuk skrip dan CI.
- **Skor**: `min(100, round(sum * 1000 / max(50, wordCount)))`, dengan bobot `error = 10`, `warn = 4`, `info = 1`. Batas bawah 50 kata mencegah pesan commit pendek langsung melonjak karena satu temuan.
- **Warna**: `fix` dan `diff` mewarnai keluaran di TTY kecuali `NO_COLOR` disetel.

</details>

## Hook commit

```sh
killslop hook install           # memberi peringatan pada pesan commit yang bertele-tele
killslop hook install --block   # menolak commit jika ada temuan bertingkat error
killslop hook uninstall
```

`hook install` menulis hook `commit-msg` (menghormati `core.hooksPath`) yang menjalankan `killslop check --pack commit "$1"`, atau jatuh ke `npx --yes killslop-anything` bila `killslop` tidak ada di `PATH`. Installer menolak menimpa hook yang bukan buatannya kecuali diberi `--force`, dan `hook uninstall` membiarkan hook pihak lain tetap utuh.

## Skill agen

Salin [skill/killslop](skill/killslop/SKILL.md) ke `~/.claude/skills/` untuk Claude Code. Codex dan Cursor membaca [AGENTS.md](AGENTS.md).

Minta agen Anda dengan kalimat biasa:

```text
Rapikan AI slop di README.id.md lalu tampilkan diff-nya
Bersihkan pesan commit terakhir tanpa mengubah riwayat git
Periksa isi PR #12 dengan --pack pr dan rapikan bagian yang kena
```

Alur skill-nya berjalan dalam lima langkah:

1. Jalankan `npx killslop-anything check --json <file>` (atau `--pack pr -` / `--git HEAD`).
2. Tulis ulang hanya bagian yang ditandai memakai resep pack tersebut, tanpa mengubah makna, suara penulis, blok kode, inline code, URL, maupun kutipan.
3. Jalankan `check` lagi sampai tidak ada temuan `error`.
4. Tampilkan `npx killslop-anything diff <before> <after>` beserta perubahan skornya.
5. Untuk commit, cetak pesan baru dan biarkan pengguna melakukan amend sendiri.

## Aturan

Rilis 1 berisi 47 aturan unik di empat pack (`commit` meminjam tiga aturan bersama dari `prose-en`; `pr` sama dengan `commit` tanpa tiga aturan baris subjek).

| Pack | Aturan | Autofix | Catatan |
| --- | --- | --- | --- |
| `prose-en` | 20 | 5 aturan | Prosa Inggris (`2 error`, `12 warn`, `6 info`) |
| `prose-id` | 17 | 2 aturan | Prosa Indonesia (`2 error`, `9 warn`, `6 info`) |
| `commit` | 13 | 3 bersama | 10 aturan commit + `em-dash`, `en-dash`, `banned-words` bersama |
| `pr` | 10 | 3 bersama | Sama seperti `commit` tanpa `subject-length`, `subject-period`, `generic-subject` |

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

## Presisi lebih dulu

Tiap aturan punya fixture yang wajib ditandai dan contoh mirip yang harus dibiarkan lolos. Kumpulan tulisan manusia yang bersih dalam bahasa Inggris, bahasa Indonesia, dan pesan commit harus menghasilkan nol peringatan. Satu ciri yang terlewat jauh lebih murah daripada menandai tulisan bagus sebagai slop, jadi saat aturan dan korpus berbenturan, aturannya dipersempit.

## Terukur

Diperiksa otomatis dalam rangkaian tes ([test/packs/fixtures.test.ts](test/packs/fixtures.test.ts), [test/corpus.test.ts](test/corpus.test.ts), [test/showcase.test.ts](test/showcase.test.ts)):

| Pemeriksaan | Cakupan | Standar lolos |
| --- | --- | --- |
| Fixture aturan | 47 aturan unik di 133 file fixture (`56` EN, `52` ID, `25` commit) | Tiap aturan menandai `flag*`, menghasilkan `.fixed` yang persis, dan membiarkan `clean*` bersih |
| Korpus tulisan bersih | 40 sampel (`10` Inggris, `10` Indonesia, `20` pesan commit) | `0` temuan `error` maupun `warn` di seluruh korpus |
| Pasangan showcase | 7 pasang (`2` prosa EN, `2` prosa ID, `2` commit, `1` isi PR) | `after` selalu berskor lebih rendah dari `before` dengan `0` temuan `error` |
| Pemeriksaan mandiri di CI | `README.md`, `README.id.md`, `CHANGELOG.md`, `AGENTS.md`, `skill/killslop/SKILL.md` | Harus lolos `killslop check` (exit 0) dan `check-dashes.ts` di tiap push |

## Batasan

- Alat ini tidak mencoba mengakali detektor AI, dan tidak menebak siapa penulis sebuah teks. Sebuah temuan hanya menyatakan "frasa ini pola yang sering muncul", yang bisa diperiksa pembaca sendiri.
- `fix` hanya mengerjakan penggantian mekanis (em dash, en dash, `utilize`, `facilitate`, `in order to`). Nada tulisan, struktur, dan paragraf pengisi ditulis ulang oleh agen Anda lewat skill.
- Deteksi bahasa otomatis menganggap teks berbahasa Inggris kecuali penanda bahasa Indonesia cukup banyak muncul di teks non-kode; draf campur bahasa hanya menjalankan satu pack prosa, tidak pernah keduanya. Pakai `--pack prose-id` atau `--pack prose-en` bila teks pendek salah tebak.
- Baru wilayah rilis 1 (prosa Inggris, prosa Indonesia, pesan commit, dan isi PR) yang sudah berjalan saat ini. Web UI, kode, dokumentasi, diagram, demo web, leaderboard model, ekstensi browser, dan motion/video direncanakan untuk rilis 2 sampai 5.

## Tanya jawab

- **Apakah alat ini membantu tulisan lolos detektor AI?** Tidak. Kami tidak mengukur maupun mengoptimalkan skor detektor AI. Aturan hanya menandai kebiasaan kata dan template yang membuat tulisan kabur.
- **Apakah `fix` akan menyentuh blok kode, inline code, atau URL?** Tidak. Masking mengosongkan kode berpagar maupun terindentasi, inline code, URL, target tautan/gambar Markdown, definisi referensi, dan komentar HTML sebelum aturan atau autofix berjalan.
- **Apakah alat ini memanggil LLM atau mengirim teks ke luar mesin?** Tidak. `check`, `fix`, `diff`, dan `hook` berjalan lokal dan offline. Penulisan ulang hanya terjadi saat Anda meminta coding agent Anda menjalankan skill.
- **Kenapa `--pack commit` menandai baris pertama deskripsi PR saya?** Karena `commit` membaca baris 1 sebagai baris subjek git maksimal 72 karakter. Gunakan `--pack pr` untuk isi PR.
- **Bagaimana cara memperbarui versi?** Jalankan `npx killslop-anything@latest check ...` atau `npm update -g killslop-anything`.

## Perbedaan dari proyek sejenis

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

<hr>

<p align="center"><em>Presisi lebih utama daripada sekadar menjaring banyak.</em></p>

<hr>

## Lisensi

MIT: [LICENSE](LICENSE)
