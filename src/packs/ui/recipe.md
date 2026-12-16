# Rewrite recipe: web UI

The `ui` pack reads CSS, Tailwind classes and markup (HTML, JSX, TSX, Vue, Svelte, Astro) for the default look of generated landing pages. Each rule is `info`: a stock template can use any one of them. `ui.cluster` is the `warn` that matters, and it fires when one file stacks four or more of these patterns, at least one of them a strong one. Clear the cluster by removing patterns until it goes.

- Remove the flagged pattern. Do not swap one stock look for another: a purple gradient turned teal, or glass cards turned into glow cards, is the same page.
- Take colour and type from the product's own brand or content: its logo, its photos, the trade it serves. If the brand has no colours yet, use one ink and one accent, and ask the user before inventing a palette.
- Keep the layout, the copy and the links. The recipe changes how the page looks; what it says and where things sit stay the same.
- Keep accessibility: text contrast at WCAG AA or better, a visible focus style, real text in buttons and links, `alt` text on images.
- When the page needs a look of its own and not only the patterns removed, follow the `no-template-ui` skill if it is installed.

Per rule:

- `purple-gradient`: a flat fill in the brand colour, or a gradient between two tones of it on one element at most.
- `gradient-text`: solid text in the ink colour; mark emphasis with weight or size.
- `glow-shadow`: a neutral shadow, a border, or nothing.
- `cream-terracotta`: the brand's own colours. Do not keep cream and swap only the accent.
- `middle-dot-meta`: a sentence, commas, or a real list.
- `spaced-dash-label`: drop the dash and keep the label, or write a sentence.
- `glass-stack`: solid panels; keep blur for one element that floats over an image.
- `eyebrow-caps`: drop the label, or set it in normal case under the heading's own weight.
- `hero-pill`: plain text or a link line above or below the heading, without the rounded border.
- `arrow-buttons`: one primary action; the others become plain links without arrows.
- `icon-card-grid`, `uniform-card-kit`: a list, a table, or cards that differ by content; drop icons that only decorate.
- `emoji-icons`: an SVG icon from the product's set, or no icon.
- `stat-banner`: keep a source the page already gives; otherwise drop the numbers you cannot back up, or ask the user.
- `fake-terminal`: show the real output as a code block, without the three dots.
- `placeholder-people`: real names and quotes with permission, or remove the testimonial.
- `sparkle-icons`: icons that show the feature, or none.

Then run `check` again on the source until `ui.cluster` is gone, and `killslop shot before.html after.html` to compare the two renders and their text contrast.
