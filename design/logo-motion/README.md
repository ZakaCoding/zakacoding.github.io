# Logo motion prototypes

Animations of the official ZakaCoding mark. Every shape is copied verbatim from
`public/logo/logo.svg`; only grouping, position and rotation change. Open the
HTML files in a browser (Replay, 0.25×, and a 28 px header preview).

| File | Sequence | Length |
| --- | --- | --- |
| `v1-zak.html` | Za, then K ("/<"), then the bars slide straight into "</" | 2.15 s |
| `v2-lambda.html` (owner's pick, 13 Dec 2026) | Za, K, A as "Λ" (slash turns into the right leg, the two short bars line up as the left leg), then "</" | 2.70 s |
| `v3-sideways-a.html` | Like v1, but pauses half way, where the slash crosses the "<" like an A lying on its side | 2.45 s |

- `parts.json` holds the six elements of `logo.svg`.
- `states.json` holds the K and A offsets per bar (dx, dy in px; rotation in degrees about the bar's centre).
- The Penpot storyboards and components are in the file "Portofolio zakacoding", page "Logo motion · ZaK".

Not on the site yet: the owner will ask for it on the homepage header later (play once on load, replay on hover, static with reduced motion).
