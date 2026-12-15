# Clean Japanese corpus sources

Human-written Japanese. `scripts/fetch-ja-corpus.sh` holds the selection rule and rebuilds this
folder; it stops unless it writes all 35 files. The rule was fixed before any threshold tuning:

- Modern prose, written 1990 to 2021 (27 files):
  - Translated docs: in each repo at its pinned commit (dated before 2022-01-01), the first
    Markdown, HTML or `.po` files by sorted path under the listed directory that pass the
    Japanese check below: 6 from the Vue 3 docs, 5 from MDN and 4 from the Python tutorial.
    Markdown is copied verbatim. MDN HTML gives the text of its `<p>` elements; a KumaScript
    macro with a quoted first argument becomes that argument and any other macro is dropped.
    Python `.po` files give one paragraph per translated `msgstr`.
  - Japanese Wikipedia: eight articles at the last revision before 2022-01-01. The text is the
    `<p>` paragraphs of the rendered page, without footnote marks and edit links. Only the first
    part of each article is kept.
- Older text (8 files, the cap is 8), only the first part of each:
  - Aozora Bunko: four essays by Terada Torahiko, first published 1920 to 1924, in the
    modern-kana edition. The text is the lines of the main text, without ruby readings and
    editor notes.
  - e-Gov: four laws at the revision in force on 2021-12-31. The text is the preamble and the
    main provision, one paragraph per article paragraph or item, without supplementary provisions.
- Each text is split at blank lines outside code fences into parts of at most about 6,000
  characters. A short last part joins the one before it. A part is kept when it has at least
  800 characters and 400 kana, with kana at least 15% of its letters and Han plus kana at least
  35%, the bar at which the language check picks Japanese.

The modern set holds paragraphs that open with さらに, また and 一方 (Wikipedia, MDN, Vue, Python)
and long runs of です and ます endings (the Python tutorial and MDN). No file here may be edited or
dropped to make a rule pass.

## Copyright basis

Each file keeps the license of its source; the MIT license of this repository does not cover them.

- Vue docs: MIT. MDN: prose under CC BY-SA 2.5, credited by the link to the pinned file.
  Python docs: the PSF License Agreement, which covers the documentation and its translations.
- Japanese Wikipedia: text revised before 2022 is under CC BY-SA 3.0; the revision link credits
  its authors through the page history.
- e-Gov: Article 13 of the Japanese Copyright Act leaves the Constitution, laws and other
  statutes without copyright. The date column is the date the pinned revision came into force.
- Aozora Bunko: Terada Torahiko died in 1935. The Japanese term then in force (life plus 50
  years) ended in 1985, before the 2018 extension, and every essay here was first published
  before 1931, so it is also public domain in the United States.

Fetched on 2026-12-15. The sha256 column is the hash the script prints for each file; a
different hash on a later run means the upstream render changed.

## Translated docs (19 files)

| file | source | commit date | license | path | sha256 |
| --- | --- | --- | --- | --- | --- |
| `ja.vuejs.org__src_guide_a11y-basics-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/a11y-basics.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/a11y-basics.md` | `7effd95b8394a78ca5cccd67424d169ab6fd55215c503ed534f86866f4b52a69` |
| `ja.vuejs.org__src_guide_a11y-standards-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/a11y-standards.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/a11y-standards.md` | `69d1c445dc9ede3b0be3714b5ccd35723b4abe2818f3fad2d9027a9a00715c05` |
| `ja.vuejs.org__src_guide_change-detection-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/change-detection.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/change-detection.md` | `9b502e56af3bec9ddb2d9e776b13aaa773e6760e1acd644dc5652ebd9462e6e4` |
| `ja.vuejs.org__src_guide_class-and-style-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/class-and-style.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/class-and-style.md` | `076356eaf7806e54f11f0edd22bda85367722cdd4c7ef9bff0f915193edb301b` |
| `ja.vuejs.org__src_guide_component-attrs-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/component-attrs.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/component-attrs.md` | `677537b6a9ded87ef07ea76eec75ff9fe7e05966845255dff32d31752a8f4e52` |
| `ja.vuejs.org__src_guide_component-basics-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/component-basics.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/component-basics.md` | `da8e8181964002bd3e5b52cc8f6d23806a87521660d4188b0ec6ce040997ed56` |
| `ja.vuejs.org__src_guide_component-basics-2.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/component-basics.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/component-basics.md` | `94f612425e03f1cff94f97800036df50e9866b008ed3d19eabafe536decb8ce1` |
| `translated-content__files_ja_learn_getting_started_with_the_web_css_basics-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/css_basics/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/css_basics/index.html` | `3c88c0c04a41f4aae39d4a59ca9c646410f0340339d3eee52ddf89c5786a0edc` |
| `translated-content__files_ja_learn_getting_started_with_the_web_dealing_with_files-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/dealing_with_files/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/dealing_with_files/index.html` | `99afa09535a612a81753ccc510cf0cd7c013d2d37ceb35dafd3dac60d6a9c5fb` |
| `translated-content__files_ja_learn_getting_started_with_the_web_how_the_web_works-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/how_the_web_works/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/how_the_web_works/index.html` | `73f7a9911b1d10827b3326b72ce1c9010eddc07c25114f25233bd36120437a97` |
| `translated-content__files_ja_learn_getting_started_with_the_web_html_basics-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/html_basics/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/html_basics/index.html` | `9cfffedaca57fc750fa4ebc602ae529895d73b74f8b51f233adcd90574f8dd59` |
| `translated-content__files_ja_learn_getting_started_with_the_web-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/index.html` | `fae853faa3f9327dfc6588ffcc08a4b3bbcda134e4634b6c9006a265c251fcf5` |
| `python-docs-ja__tutorial_appendix-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/appendix.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/appendix.po` | `32eca9162dce7b3a1ffe1c9313e4077fe2e66785727d3213a910f487308e8a16` |
| `python-docs-ja__tutorial_appetite-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/appetite.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/appetite.po` | `bb89c0c8dafcbbf90dd77154799ee4d19fc598ce65d64dbb1a9800ecc6d0b2ad` |
| `python-docs-ja__tutorial_classes-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/classes.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/classes.po` | `b0aa0b306b459f6af9f02205f25f5965c7fd07279fd966c86c110e70b1b6d62a` |
| `python-docs-ja__tutorial_classes-2.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/classes.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/classes.po` | `397cf5d27d9b8be80c3062b905da998788930ed5229660ac3067732f1036aceb` |
| `python-docs-ja__tutorial_classes-3.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/classes.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/classes.po` | `5566b0d5f6d08c847f33e540e865fa5f23ec53b12da5d2224e700c829a6348b7` |
| `python-docs-ja__tutorial_controlflow-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/controlflow.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/controlflow.po` | `a34d5397cc82beb0338188b0dcfe324c4b1d1dcfa9c37ead59f23d731c97c2da` |
| `python-docs-ja__tutorial_controlflow-2.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/controlflow.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/controlflow.po` | `34ee932f105f775114258dd5f266bb1a45d5412622928d8f850eadf6636a9c15` |

## Japanese Wikipedia (8 files)

| file | article | revision date | license | sha256 |
| --- | --- | --- | --- | --- |
| `wiki-sushi-1.md` | [寿司](https://ja.wikipedia.org/w/index.php?oldid=87100312) | 2021-12-19 | CC BY-SA 3.0 | `950440ece3b6f9282a790e06bbf288255fee1aa4063ae23630c97cc770851b6b` |
| `wiki-haiku-1.md` | [俳句](https://ja.wikipedia.org/w/index.php?oldid=87089562) | 2021-12-19 | CC BY-SA 3.0 | `7d64da508cd4ffa395ee3c02f671de505cff2355c43bbd77aa135e9706144d07` |
| `wiki-shogi-1.md` | [将棋](https://ja.wikipedia.org/w/index.php?oldid=87119013) | 2021-12-21 | CC BY-SA 3.0 | `ea654792e3a8c0e97a8385a9ec1b6129b4e1cbbf242494f2a0efed720f25e1bb` |
| `wiki-fujisan-1.md` | [富士山](https://ja.wikipedia.org/w/index.php?oldid=87174750) | 2021-12-24 | CC BY-SA 3.0 | `0b7eef375d82535a9ec20be1df753a3fe6c145fcaab3cbf23d9d7eda068a8f8c` |
| `wiki-ryokucha-1.md` | [緑茶](https://ja.wikipedia.org/w/index.php?oldid=87278909) | 2021-12-31 | CC BY-SA 3.0 | `f597aaf0f3e64aec122b2f53ce9321b7015bcbcb7e68472355ab5c79241daabc` |
| `wiki-jitensha-1.md` | [自転車](https://ja.wikipedia.org/w/index.php?oldid=87286703) | 2021-12-31 | CC BY-SA 3.0 | `cec3aa4e685832ca827c0aa6fbc1768fda752fe6b57393ce1fc1a876b785bf33` |
| `wiki-toshokan-1.md` | [図書館](https://ja.wikipedia.org/w/index.php?oldid=86376801) | 2021-11-05 | CC BY-SA 3.0 | `2dcacbd64a19e0ff9e4b2ad213ce44cde8c08cda003119a698cbbc9f6be5d2dc` |
| `wiki-onsen-1.md` | [温泉](https://ja.wikipedia.org/w/index.php?oldid=86279362) | 2021-10-30 | CC BY-SA 3.0 | `908a8b3a55c68b45255fe2739fa0d5e4a0e3a0a653a0de8f6167f37a869cb31a` |

## e-Gov laws (4 files)

| file | law | in force from | license | sha256 |
| --- | --- | --- | --- | --- |
| `egov-kenpo-1.md` | [日本国憲法](https://laws.e-gov.go.jp/law/321CONSTITUTION_19470503_000000000000000) | 1947-05-03 | No copyright (Article 13) | `7a7a7731ad580c09a2e890e69ce46035658e8389125115abc54608a908c19b27` |
| `egov-shohisha-1.md` | [消費者契約法](https://laws.e-gov.go.jp/law/412AC0000000061_20200401_429AC0000000045) | 2020-04-01 | No copyright (Article 13) | `9e35d458cb256bc61debc6bbcd07cfa8cf9bd64f00ea543ffae1fccae2325cda` |
| `egov-kojinjoho-1.md` | [個人情報の保護に関する法律](https://laws.e-gov.go.jp/law/415AC0000000057_20211001_502AC0000000044) | 2021-10-01 | No copyright (Article 13) | `a771092db0c72b436964ab850216477e1885b890a30b46d1cdaf3dd61c6903c9` |
| `egov-toshokanho-1.md` | [図書館法](https://laws.e-gov.go.jp/law/325AC0000000118_20190607_501AC0000000026) | 2019-06-07 | No copyright (Article 13) | `ab9d9a5a9d00915050eba4b762bf25391774b3f24233a66f47e802d96f10e79e` |

## Aozora Bunko essays (4 files)

| file | essay | first published | author | license | sha256 |
| --- | --- | --- | --- | --- | --- |
| `aozora-terada-jigazo-1.md` | [自画像](https://www.aozora.gr.jp/cards/000042/files/2438_10299.html) | 1920 | Terada Torahiko (寺田寅彦), died 1935 | Public domain | `98bde48c69517f76ec6ec8067005f6f6bf0b4fae7f9d3c1004854ec5c7a0ce81` |
| `aozora-terada-annaisha-1.md` | [案内者](https://www.aozora.gr.jp/cards/000042/files/2444_10269.html) | 1922 | Terada Torahiko (寺田寅彦), died 1935 | Public domain | `e0a32633a2bfc4aa53b690a6f146eb399270d2d1ce9fb6121faef552164e99af` |
| `aozora-terada-koneko-1.md` | [子猫](https://www.aozora.gr.jp/cards/000042/files/2336_13491.html) | 1923 | Terada Torahiko (寺田寅彦), died 1935 | Public domain | `a1bbdb38b2242b1318a9b449ed4436fe538be31d1ad2ef934735500674121459` |
| `aozora-terada-ike-1.md` | [池](https://www.aozora.gr.jp/cards/000042/files/2453_11109.html) | 1924 | Terada Torahiko (寺田寅彦), died 1935 | Public domain | `7d00329fe1748ae9e8b1f65e056b53c3c26627d10d591ae62278f525afeb8128` |
