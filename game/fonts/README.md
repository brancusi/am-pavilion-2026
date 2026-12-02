# THE STUDIO's fonts

Self-hosted so nothing loads from Google when someone plays. All are under the SIL Open Font License 1.1
(https://openfontlicense.org): Big Shoulders Stencil (Patric King), Rubik Dirt (Hubert and Fischer), Shantell Sans
(Shantell Martin, Arrow Type), Space Mono (Colophon), Noto Sans Armenian (Google). Latin, Latin Extended and
Armenian subsets, as Google Fonts serves them. `fonts.js` lists the files and their unicode ranges.

`rubik-dirt-title.woff2` is Rubik Dirt cut down to the letters of "The Studio" (fontTools subset, 34 KB against
310 KB), for the title on the home page's game card (`.ap-game` in resources/css/tailwind.css), which uses these
files from /data/game/fonts. Re-cut it if the card's title ever changes.
