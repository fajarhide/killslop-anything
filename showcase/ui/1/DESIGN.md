# Tideline design notes

Tideline is berth software for marina offices. The page should look like the harbour it serves: a chart, a pontoon and a yellow buoy. `after.tsx` is built from these notes.

## Colours

| Token | Hex | Use |
| --- | --- | --- |
| chart blue | `#d6e8f0` | Page background, the pale water of a harbour chart |
| navy ink | `#0c2d48` | Headings, body text, occupied berths, focus rings |
| buoy yellow | `#f4c430` | The one primary button and the planned arrival on the berth plan |
| pontoon brown | `#8c7b62` | Walkways and dividers; a fill only, never text |
| harbour slate | `#2f4f66` | Secondary text on white or chart blue |
| chart line | `#b9d3df` | Panel borders and table rules |
| white | `#ffffff` | Panels and free berths |

Navy on chart blue, navy on yellow and slate on white all pass WCAG AA for body text. White text goes on navy only.

## Type

One face: Inter, with the system sans as fallback. Weights are 400 for text, 600 for labels and links, 800 for headings.

| Step | Size | Use |
| --- | --- | --- |
| display | 60px, line height 1.05 | The hero heading |
| title | 36px | Section headings |
| heading | 20px | Panel headings |
| body | 18px in the hero, 16px elsewhere | Paragraphs |
| small | 14px | Table cells, berth labels, the trial line |

Numbers in tables use tabular figures so times line up.

## Spacing and radius

Spacing runs on a 4px grid: 8, 12, 16, 24, 40 and 64px. Sections are 64px apart.

Radius is 6px on buttons and berths and 8px on panels. Nothing is fully round.

## Components

- Button: buoy yellow fill, navy text, 6px radius, 12px by 24px padding. One per screen. Focus draws a 2px navy outline 2px outside the edge.
- Link: navy, 600 weight, a 2px underline 4px below the text. Same focus ring as the button. No arrows.
- Panel: white, 1px chart line border, 8px radius, 24px padding, no shadow. A panel holds one thing the office does, and its contents decide its size.
- Table: no outer border, a 1px chart line rule between rows, a 600 weight header row, figures right aligned.

## Do and don't

- Do show the product at work: a berth plan, a tide table, a booking.
- Do draw walkways in pontoon brown, the way a marina plan does.
- Do keep buoy yellow for the one thing to act on, like a buoy marks the channel.
- Don't put text on pontoon brown or buoy yellow except the button label.
- Don't add gradients, glows, glass or round badges. A harbour chart is flat.
- Don't decorate a feature with an icon. Name the job it does for the harbour office.
