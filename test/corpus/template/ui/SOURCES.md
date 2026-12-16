# Stock UI template sources

Stock templates and component blocks as their authors ship them. `scripts/fetch-ui-corpus.sh template <dir>`
holds the selection rule and rebuilds this folder; it stops unless it writes all 27 files. The rule
is the one in `../../clean/ui/SOURCES.md` without the date limit: per source line, the tracked files
under the directory whose path matches the pattern, 600 to 100,000 bytes, sorted by path, first N,
downloaded verbatim at the pinned commit.

Sources: Bootstrap 5.3.3 examples (8 pages and 3 stylesheets), Start Bootstrap Creative (the built
page and 2 section stylesheets), Themesberg's Flowbite landing page (1) and Flowbite admin dashboard
(3 pages), the Tailwind Labs forms plugin kitchen sink (1) and shadcn/ui v4 blocks (8 `.tsx`: three
dashboard-01 components, four login forms and the sidebar-07 page).

This set proves the pack's promise that a stock template page used as shipped never gets `warn` or
`error`: every file must keep a ui score of 0. The `info` notes these files get are expected; the
test prints their count per rule. No file here may be edited or dropped to make a rule pass.

## Left out

- Tailwind UI: a paid product whose licence does not allow redistributing its components.
- Flowbite Blocks: published on flowbite.com, not in an MIT repository. The MIT Flowbite
  templates above stand in for them.
- The tailwindcss.com site repository: it carries no licence.
- Flowbite admin dashboard `content/_index.html`: 187,051 bytes, over the 100,000-byte cap, so the
  pattern no longer lists it.

## Copyright basis

Each file keeps the licence of its source; the MIT licence of this repository does not cover them.
Every source here is MIT, credited by the link to the pinned file. Bootstrap's example pages sit
in its docs, and Bootstrap's docs content is CC BY 3.0, which allows redistribution with attribution;
the link to the pinned file credits the Bootstrap authors. Bootstrap and Flowbite pages keep their
Hugo front matter and shortcodes as shipped.

## Files

| File | Source at pinned commit | Commit date | Licence | sha256 |
| --- | --- | --- | --- | --- |
| `twbs-bootstrap__album_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/album/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/album/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `2c038edeb85422389fcd7099c16c1de3a7be2379ff9e8cad2ee0cf62c87dbbdb` |
| `twbs-bootstrap__carousel_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/carousel/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/carousel/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `012100743314a2ac9b647e7b4761a3934e2c6260a5a6ac35acafa63e64c6e4c9` |
| `twbs-bootstrap__cover_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/cover/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/cover/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `26f06b359b08be9a970d9be382b7d83c0a6aaf2fa6fb4dd39d6ec3696b4e62c7` |
| `twbs-bootstrap__dashboard_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/dashboard/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/dashboard/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `f99becb563bc1799b00a4ee0cd53afe807b3a986f953fd4edf070f848ae39249` |
| `twbs-bootstrap__features_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/features/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/features/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `389f1eeb1dbb232275b07af784489166c3c8fae9509a81c09f043f405cdc33db` |
| `twbs-bootstrap__heroes_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/heroes/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/heroes/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `4ad7363d4c6f18ff4c746af3f81806e95e286a4c841d0e014745cd677db02e15` |
| `twbs-bootstrap__pricing_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/pricing/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/pricing/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `c2ef700e137ad31f90cb04a8e70b4a5e5875179b11fcfe554c6093604664f12e` |
| `twbs-bootstrap__product_index.html` | [twbs/bootstrap `site/content/docs/5.3/examples/product/index.html`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/product/index.html) | 2024-02-20 | MIT, docs CC BY 3.0 | `8c02639927853aa18613bd8c1eec4e473e4876a3df469519b5b8d2adeff08576` |
| `twbs-bootstrap__carousel_carousel.css` | [twbs/bootstrap `site/content/docs/5.3/examples/carousel/carousel.css`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/carousel/carousel.css) | 2024-02-20 | MIT, docs CC BY 3.0 | `dab0f441b45b1915f4be64532526bca9111ab74e3afdf3c299c895d9130a53fe` |
| `twbs-bootstrap__cover_cover.css` | [twbs/bootstrap `site/content/docs/5.3/examples/cover/cover.css`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/cover/cover.css) | 2024-02-20 | MIT, docs CC BY 3.0 | `b377b53d01bdc3c8c0824a71e143c553e484b1ea94f3447659093cdde0eee72d` |
| `twbs-bootstrap__product_product.css` | [twbs/bootstrap `site/content/docs/5.3/examples/product/product.css`](https://github.com/twbs/bootstrap/blob/6e1f75f420f68e1d52733b8e407fc7c3766c9dba/site/content/docs/5.3/examples/product/product.css) | 2024-02-20 | MIT, docs CC BY 3.0 | `3f6e18b2d3b1b6378ab957a193139f73944feaf0d6d2c7684fe6f6a3964ee910` |
| `StartBootstrap-startbootstrap-creative__dist_index.html` | [StartBootstrap/startbootstrap-creative `dist/index.html`](https://github.com/StartBootstrap/startbootstrap-creative/blob/b1762d8c690a2379c078c776dc0830bdd81c6f55/dist/index.html) | 2023-03-25 | MIT | `5eff9f1395ec8d3ff7059c8c79e9ca4dbe04f01de06dfc862b255194ea0fd53c` |
| `StartBootstrap-startbootstrap-creative__src_scss_sections__masthead.scss` | [StartBootstrap/startbootstrap-creative `src/scss/sections/_masthead.scss`](https://github.com/StartBootstrap/startbootstrap-creative/blob/b1762d8c690a2379c078c776dc0830bdd81c6f55/src/scss/sections/_masthead.scss) | 2023-03-25 | MIT | `7e9bf0389cd3140f19aea1cc32acf0f505d67b18880f2ad9d5d164bcc387029e` |
| `StartBootstrap-startbootstrap-creative__src_scss_sections__portfolio.scss` | [StartBootstrap/startbootstrap-creative `src/scss/sections/_portfolio.scss`](https://github.com/StartBootstrap/startbootstrap-creative/blob/b1762d8c690a2379c078c776dc0830bdd81c6f55/src/scss/sections/_portfolio.scss) | 2023-03-25 | MIT | `1f8d63103187a80820966cb59ed632fab3fbf8004b061192326cef1667e1e164` |
| `themesberg-tailwind-landing-page__index.html` | [themesberg/tailwind-landing-page `index.html`](https://github.com/themesberg/tailwind-landing-page/blob/3c1d9f3e574471fe9a6c0375439137068d5bdc33/index.html) | 2022-11-22 | MIT | `72333a1ad1f60e5d3dcb655dbd4679f62fce890959882aa1d285af335f9a676a` |
| `themesberg-flowbite-admin-dashboard__authentication_sign-in.html` | [themesberg/flowbite-admin-dashboard `content/authentication/sign-in.html`](https://github.com/themesberg/flowbite-admin-dashboard/blob/229df7ff25808ab2bbda65f03f2397a05f7b4288/content/authentication/sign-in.html) | 2025-03-20 | MIT | `cf4fb0571abb4c20585f44f2bb2e93211ae73766870d300a5772871179892ed4` |
| `themesberg-flowbite-admin-dashboard__crud_products.html` | [themesberg/flowbite-admin-dashboard `content/crud/products.html`](https://github.com/themesberg/flowbite-admin-dashboard/blob/229df7ff25808ab2bbda65f03f2397a05f7b4288/content/crud/products.html) | 2025-03-20 | MIT | `5c23e23911990a652926e1cdf6caeaf430a8836645423fc54c75c1a10dd0f655` |
| `themesberg-flowbite-admin-dashboard__pages_pricing.html` | [themesberg/flowbite-admin-dashboard `content/pages/pricing.html`](https://github.com/themesberg/flowbite-admin-dashboard/blob/229df7ff25808ab2bbda65f03f2397a05f7b4288/content/pages/pricing.html) | 2025-03-20 | MIT | `d9efe24b51074cb59b7d84d8d31050bd749b41aaa5197364544010aad0f410b2` |
| `tailwindlabs-tailwindcss-forms__kitchen-sink.html` | [tailwindlabs/tailwindcss-forms `kitchen-sink.html`](https://github.com/tailwindlabs/tailwindcss-forms/blob/741f3c4cb823bc42aca8fa58b7672a362a0f3415/kitchen-sink.html) | 2026-05-12 | MIT | `5bdeadffdd2643ab8324f13fb22d5aa977b80cf77cb7d6ad2e43808aabc26c2d` |
| `shadcn-ui-ui__dashboard-01_components_app-sidebar.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/dashboard-01/components/app-sidebar.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/dashboard-01/components/app-sidebar.tsx) | 2026-12-15 | MIT | `4b5d8891b26d61f651059f240a85a1294fdcea7b9f27e7ade467412a6847cf33` |
| `shadcn-ui-ui__dashboard-01_components_section-cards.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/dashboard-01/components/section-cards.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/dashboard-01/components/section-cards.tsx) | 2026-12-15 | MIT | `680e2816e3161c5d2e05eb833b6f39cb268690b2135a5303cc76fd7968d15ea1` |
| `shadcn-ui-ui__dashboard-01_components_site-header.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/dashboard-01/components/site-header.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/dashboard-01/components/site-header.tsx) | 2026-12-15 | MIT | `ed1cd67ed4663f47908f64d3df288435c7e49ec24a09f0ae22adf3b2c11289a2` |
| `shadcn-ui-ui__login-01_components_login-form.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/login-01/components/login-form.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/login-01/components/login-form.tsx) | 2026-12-15 | MIT | `a62a24aef1e3be9cb204c7b3bd563cc2f8cdd5d7c4ff07693af2128a4773a91a` |
| `shadcn-ui-ui__login-02_components_login-form.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/login-02/components/login-form.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/login-02/components/login-form.tsx) | 2026-12-15 | MIT | `252400080c044963142b30742a75e0865d0104197b6d5bdb929a61c15e3d20a3` |
| `shadcn-ui-ui__login-03_components_login-form.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/login-03/components/login-form.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/login-03/components/login-form.tsx) | 2026-12-15 | MIT | `6b736646afc33b4839a3814be67f572a80ec92ae387c37b1b9947183e69a7bba` |
| `shadcn-ui-ui__login-04_components_login-form.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/login-04/components/login-form.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/login-04/components/login-form.tsx) | 2026-12-15 | MIT | `a00081808f3afa1dcad6c2f0769a171cc489e47e2ab5278877bb39adcff48ddd` |
| `shadcn-ui-ui__sidebar-07_page.tsx` | [shadcn-ui/ui `apps/v4/registry/new-york-v4/blocks/sidebar-07/page.tsx`](https://github.com/shadcn-ui/ui/blob/e6e247e855b0a72d056db5645541a39399ddf6da/apps/v4/registry/new-york-v4/blocks/sidebar-07/page.tsx) | 2026-12-15 | MIT | `3b5833120e28ec8b2aef00f083f8da055122cb17426d9857f8e8ad7c54be3c48` |
