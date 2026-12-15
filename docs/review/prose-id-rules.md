# Review: Indonesian rules (prose-id)

Reviewed by the owner on 2026-12-15; the changes from that review are listed in CHANGELOG.md. For each rule: what it flags, and the sample texts it must flag and must leave alone.

## prose.id.em-dash (error)

em dash. Em dashes used as a rhythm crutch are the most common tell of machine-written prose. Fix: Use a full stop, a comma, parentheses for a real aside, or a colon before a list.

Must not flag (`clean.md`):

> Rilisnya keluar hari Jumat, telat dua hari.

Must flag (`flag.md`):

> Rilisnya keluar hari Jumat — telat dua hari.

## prose.id.en-dash (error)

en dash. En dashes in running text read as machine punctuation. Fix: Numeric ranges take a hyphen or 'to'; elsewhere use a comma or a full stop.

Must not flag (`clean.md`):

> Rapatnya jam 10 sampai 12.

Must flag (`flag.md`):

> Rapatnya jam 10–12.

## prose.id.sycophancy (warn)

basa-basi asisten. Chat-assistant pleasantries left in the text. Fix: Delete them.

Must not flag (`clean.md`):

> Cache-nya kedaluwarsa setelah satu jam. Tentu saja kamu bisa memperpanjangnya lewat config.

Must flag (`flag-2.md`):

> Pertanyaan yang bagus. Cache-nya kedaluwarsa setelah satu jam.

Must flag (`flag-3.md`):

> Cache-nya kedaluwarsa setelah satu jam.
> 
> Semoga bermanfaat!

Must flag (`flag-4.md`):

> Cache-nya kedaluwarsa setelah satu jam.
> 
> Semoga membantu ya!

Must flag (`flag.md`):

> Tentu saja! Cache-nya kedaluwarsa setelah satu jam.

## prose.id.mari-kita (warn)

mari kita selami. A stock opener translated from `let's dive in`. Fix: Start with the point.

Must not flag (`clean.md`):

> Ayo makan dulu. Mari kita mulai rapatnya jam dua. Mari kita bahas anggarannya besok.

Must flag (`flag.md`):

> Mari kita selami cara kerja cache ini.

## prose.id.di-era (warn)

di era digital. A scene-setting opener that fits any topic. Fix: Delete it and start with the fact.

Must not flag (`clean.md`):

> Di era 90-an, modem masih berbunyi saat tersambung.

Must flag (`flag-2.md`):

> Di dunia yang terus berkembang, tim harus cepat.

Must flag (`flag.md`):

> Di era digital seperti sekarang, kecepatan adalah segalanya.

## prose.id.binary-contrast (info)

bukan X, melainkan Y. A straw man set up to be knocked down. Fix: State Y directly.

Must not flag (`clean.md`):

> Bukan saya yang deploy kemarin. Prosesnya yang perlu dibenahi.

Must flag (`flag-2.md`):

> Fitur ini bukan hanya cepat, tetapi juga murah.

Must flag (`flag-3.md`):

> Fitur ini bukan hanya cepat tetapi juga murah.

Must flag (`flag.md`):

> Ini bukan soal alat, melainkan soal proses.

## prose.id.empty-phrase (warn)

frasa kosong. Filler that delays the point. Fix: Delete it and keep the rest of the sentence.

Must not flag (`clean.md`):

> API ini membatasi 100 request per menit.

Must flag (`flag-2.md`):

> Tidak dapat dipungkiri, kecepatan itu penting.

Must flag (`flag.md`):

> Perlu dicatat bahwa API ini punya batas request.

## prose.id.summary-ending (warn)

summary ending. The reader was just there; a recap adds nothing. Fix: End on the last concrete point or next step.

Must not flag (`clean.md`):

> Antrean kami pindah ke server baru.
> 
> Berikutnya giliran cron job.

Must flag (`flag-2.md`):

> Paragraf pertama.
> 
> Kesimpulannya, migrasi berjalan lancar.

Must flag (`flag.md`):

> Antrean kami pindah ke server baru.
> 
> Pindahnya makan waktu dua jam.
> 
> Pada akhirnya, antreannya jadi lebih cepat.

## prose.id.puffery (warn)

peran penting. Tells the reader something matters instead of showing why. Fix: State the fact.

Must not flag (`clean.md`):

> Cache memangkas latensi p95 dari 900 ms ke 120 ms.

Must flag (`flag-2.md`):

> Peluncuran ini menjadi tonggak penting bagi perusahaan.

Must flag (`flag.md`):

> Cache memainkan peran yang sangat penting dalam performa.

## prose.id.stock-words (warn)

kata serapan klise. Loanwords that model output overuses and that say little. Fix: Use the plain Indonesian word or the concrete fact.

Must not flag (`clean.md`):

> Foto lanskap alam itu diambil pagi hari. Biayanya turun 40%. Latensinya turun secara signifikan menurut uji t. Dokumentasinya komprehensif.

Must flag (`flag-2.md`):

> Langkah ini krusial untuk lanskap bisnis saat ini.

Must flag (`flag.md`):

> Kami menawarkan solusi inovatif yang komprehensif dan holistik.

## prose.id.superficial-analysis (warn)

hal ini menunjukkan bahwa. Claims meaning without showing it. Fix: Say what the fact lets the reader do, or cut it.

Must not flag (`clean.md`):

> Rilis ini menambah pencarian file, jadi draf lama bisa dicari tanpa keluar dari editor.

Must flag (`flag.md`):

> Rilis ini menambah pencarian file. Hal ini menunjukkan bahwa tim peduli pada kecepatan.

## prose.id.weasel (info)

para ahli sepakat. A claim with no source. Fix: Name the source or cut the claim.

Must not flag (`clean.md`):

> Survei tim editor tahun 2024 menemukan 61% memilih tab.

Must flag (`flag-2.md`):

> Penelitian menunjukkan tim kecil lebih cepat.

Must flag (`flag.md`):

> Para ahli sepakat bahwa tab lebih baik.

## prose.id.transition-opener (info)

selain itu. Stock transitions stack sentences without connecting them. Fix: Join the sentences or drop the word.

Must not flag (`clean-2.md`):

> Build-nya cepat. Dengan demikian, antreannya pendek.

Must not flag (`clean.md`):

> Build-nya cepat, hasilnya di-cache, dan gratis.

Must flag (`flag-2.md`):

> Tak hanya itu, build-nya gratis.

Must flag (`flag-3.md`):

> Build-nya cepat.
> 
> Oleh karena itu, kami pakai di semua repo.

Must flag (`flag.md`):

> Build-nya cepat. Selain itu, hasilnya di-cache. Tidak hanya itu, gratis pula.

## prose.id.filler (info)

dalam hal ini. Bureaucratic filler. Fix: Delete it.

Must not flag (`clean.md`):

> Kita perlu menambah satu server. Langkah berikutnya backup.

Must flag (`flag-2.md`):

> Adapun langkah berikutnya adalah backup.

Must flag (`flag.md`):

> Dalam hal ini, kita perlu menambah server.

## prose.id.listicle-opener (info)

berikut adalah beberapa. A listicle opener announcing a list instead of giving it. Fix: Give the list.

Must not flag (`clean.md`):

> Tiga cara mempercepat build: cache dependensi, paralelkan tes, buang langkah yang tidak dipakai.

Must flag (`flag.md`):

> Berikut adalah beberapa tips untuk mempercepat build.

## prose.id.promo-words (info)

kata promosi. Press-release words that sound like progress and carry no fact. Fix: Say what changed, with the number if there is one.

Must not flag (`clean.md`):

> Build-nya turun dari 9 menit ke 4 menit setelah cache dipasang.

Must flag (`flag-2.md`):

> Sinergi tim membuat ekosistem kami optimal.

Must flag (`flag.md`):

> Kami menghadirkan fitur baru yang kian mulus.

## prose.id.emoji-heading (warn)

emoji in heading. Decorative emoji in headings is a template look. Fix: Remove the emoji.

Must not flag (`clean.md`):

> # Cara memulai
> 
> Instal dulu 🚀.

Must flag (`flag.md`):

> # 🚀 Cara memulai
> 
> Instal dulu.
