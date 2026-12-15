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

Fetched on 2026-12-15.

## Translated docs (19 files)

| file | source | commit date | license | path |
| --- | --- | --- | --- | --- |
| `ja.vuejs.org__src_guide_a11y-basics-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/a11y-basics.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/a11y-basics.md` |
| `ja.vuejs.org__src_guide_a11y-standards-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/a11y-standards.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/a11y-standards.md` |
| `ja.vuejs.org__src_guide_change-detection-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/change-detection.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/change-detection.md` |
| `ja.vuejs.org__src_guide_class-and-style-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/class-and-style.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/class-and-style.md` |
| `ja.vuejs.org__src_guide_component-attrs-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/component-attrs.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/component-attrs.md` |
| `ja.vuejs.org__src_guide_component-basics-1.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/component-basics.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/component-basics.md` |
| `ja.vuejs.org__src_guide_component-basics-2.md` | [vuejs-jp/ja.vuejs.org](https://github.com/vuejs-jp/ja.vuejs.org/blob/8204cb77c5d2d13cd6f46c4868104fbaf6c89fd9/src/guide/component-basics.md) `8204cb77c5d2` | 2021-12-25 | MIT | `src/guide/component-basics.md` |
| `translated-content__files_ja_learn_getting_started_with_the_web_css_basics-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/css_basics/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/css_basics/index.html` |
| `translated-content__files_ja_learn_getting_started_with_the_web_dealing_with_files-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/dealing_with_files/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/dealing_with_files/index.html` |
| `translated-content__files_ja_learn_getting_started_with_the_web_how_the_web_works-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/how_the_web_works/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/how_the_web_works/index.html` |
| `translated-content__files_ja_learn_getting_started_with_the_web_html_basics-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/html_basics/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/html_basics/index.html` |
| `translated-content__files_ja_learn_getting_started_with_the_web-1.md` | [mdn/translated-content](https://github.com/mdn/translated-content/blob/5cd5978ecc54b47833d75caaf4184ac6fe7afadc/files/ja/learn/getting_started_with_the_web/index.html) `5cd5978ecc54` | 2021-12-30 | CC BY-SA 2.5 | `files/ja/learn/getting_started_with_the_web/index.html` |
| `python-docs-ja__tutorial_appendix-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/appendix.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/appendix.po` |
| `python-docs-ja__tutorial_appetite-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/appetite.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/appetite.po` |
| `python-docs-ja__tutorial_classes-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/classes.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/classes.po` |
| `python-docs-ja__tutorial_classes-2.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/classes.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/classes.po` |
| `python-docs-ja__tutorial_classes-3.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/classes.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/classes.po` |
| `python-docs-ja__tutorial_controlflow-1.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/controlflow.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/controlflow.po` |
| `python-docs-ja__tutorial_controlflow-2.md` | [python/python-docs-ja](https://github.com/python/python-docs-ja/blob/8b8263922273c598b11c05d648c4b1296afdf6dd/tutorial/controlflow.po) `8b8263922273` | 2021-12-22 | PSF License | `tutorial/controlflow.po` |

## Japanese Wikipedia (8 files)

| file | article | revision date | license |
| --- | --- | --- | --- |
| `wiki-sushi-1.md` | [寿司](https://ja.wikipedia.org/w/index.php?oldid=87100312) | 2021-12-19 | CC BY-SA 3.0 |
| `wiki-haiku-1.md` | [俳句](https://ja.wikipedia.org/w/index.php?oldid=87089562) | 2021-12-19 | CC BY-SA 3.0 |
| `wiki-shogi-1.md` | [将棋](https://ja.wikipedia.org/w/index.php?oldid=87119013) | 2021-12-21 | CC BY-SA 3.0 |
| `wiki-fujisan-1.md` | [富士山](https://ja.wikipedia.org/w/index.php?oldid=87174750) | 2021-12-24 | CC BY-SA 3.0 |
| `wiki-ryokucha-1.md` | [緑茶](https://ja.wikipedia.org/w/index.php?oldid=87278909) | 2021-12-31 | CC BY-SA 3.0 |
| `wiki-jitensha-1.md` | [自転車](https://ja.wikipedia.org/w/index.php?oldid=87286703) | 2021-12-31 | CC BY-SA 3.0 |
| `wiki-toshokan-1.md` | [図書館](https://ja.wikipedia.org/w/index.php?oldid=86376801) | 2021-11-05 | CC BY-SA 3.0 |
| `wiki-onsen-1.md` | [温泉](https://ja.wikipedia.org/w/index.php?oldid=86279362) | 2021-10-30 | CC BY-SA 3.0 |

## e-Gov laws (4 files)

| file | law | in force from | license |
| --- | --- | --- | --- |
| `egov-kenpo-1.md` | [日本国憲法](https://laws.e-gov.go.jp/law/321CONSTITUTION_19470503_000000000000000) | 1947-05-03 | No copyright (Article 13) |
| `egov-shohisha-1.md` | [消費者契約法](https://laws.e-gov.go.jp/law/412AC0000000061_20200401_429AC0000000045) | 2020-04-01 | No copyright (Article 13) |
| `egov-kojinjoho-1.md` | [個人情報の保護に関する法律](https://laws.e-gov.go.jp/law/415AC0000000057_20211001_502AC0000000044) | 2021-10-01 | No copyright (Article 13) |
| `egov-toshokanho-1.md` | [図書館法](https://laws.e-gov.go.jp/law/325AC0000000118_20190607_501AC0000000026) | 2019-06-07 | No copyright (Article 13) |

## Aozora Bunko essays (4 files)

| file | essay | first published | author | license |
| --- | --- | --- | --- | --- |
| `aozora-terada-jigazo-1.md` | [自画像](https://www.aozora.gr.jp/cards/000042/files/2438_10299.html) | 1920 | Terada Torahiko (寺田寅彦), died 1935 | Public domain |
| `aozora-terada-annaisha-1.md` | [案内者](https://www.aozora.gr.jp/cards/000042/files/2444_10269.html) | 1922 | Terada Torahiko (寺田寅彦), died 1935 | Public domain |
| `aozora-terada-koneko-1.md` | [子猫](https://www.aozora.gr.jp/cards/000042/files/2336_13491.html) | 1923 | Terada Torahiko (寺田寅彦), died 1935 | Public domain |
| `aozora-terada-ike-1.md` | [池](https://www.aozora.gr.jp/cards/000042/files/2453_11109.html) | 1924 | Terada Torahiko (寺田寅彦), died 1935 | Public domain |
