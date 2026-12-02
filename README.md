# The Living Bestiary

A scroll-driven website styled as an illuminated medieval manuscript. It presents twelve real but lesser-known creatures from world folklore and the medieval bestiaries, each with cited historical sources.

**Live site:** https://westkitty.github.io/living-bestiary/

| # | Creature | Tradition | Key source |
|---|---|---|---|
| I | Bonnacon | Medieval European bestiaries / Roman natural history | Aberdeen Bestiary f. 12r; Pliny, *Natural History* 8.16 |
| II | Caladrius | Medieval bestiaries (Physiologus tradition) | Aberdeen Bestiary ff. 56v–57r; Hugh of Fouilloy |
| III | Barnacle Goose | Anglo-Norman Ireland | Gerald of Wales, *Topographia Hibernica* I.11 (c. 1188) |
| IV | Bishop-Fish | Renaissance Europe (Poland, 1531) | Rondelet (via BnF); Paré, *Des monstres* (1573) |
| V | Vegetable Lamb of Tartary | European travel lore about Central Asia | *Mandeville's Travels*; Henry Lee (1887) |
| VI | Tatzelwurm | Alpine folklore | Scheuchzer, *Ouresiphoitēs Helveticus* (1723) |
| VII | Nuckelavee | Orkney, Scotland | W. T. Dennison, *Scottish Antiquary* V (1890–91) |
| VIII | Ahuizotl | Nahua (Aztec), Central Mexico | Florentine Codex, Book 11 (1577) |
| IX | Amabie | Japan, Edo period | Kyoto University Library broadsheet (1846) |
| X | Dijiang | Ancient China | *Shanhaijing*, Xishan jing |
| XI | Shadhavar | Medieval Islamic natural history | al-Qazwini, via Ettinghausen, *The Unicorn* (1950) |
| XII | Lightning Bird | Zulu tradition, southern Africa | Callaway, *Religious System of the Amazulu* (1868–70) |

## Ground rules

- No invented folklore. Every claim on the site comes from a linked source, and anything that couldn't be sourced was dropped. Our own translations are marked as ours.
- **All painted miniatures, drop-cap frames and margin creatures are modern, AI-generated artwork made for this site (2026).** The site labels each one as modern artwork. None of them is a historical image.
- Historical images appear only when they are public domain, or open access with a credit (Kyoto University's Amabie terms). The source and license are linked next to each one. Images under share-alike or unclear terms are linked instead of embedded.

## Motion

Scroll-triggered effects use only `transform` and `opacity`, driven by IntersectionObserver plus a single requestAnimationFrame loop:

- drop caps bloom into place
- creatures in the margins move as you scroll
- a light sweep travels across the gold leaf

The **Motion** button turns all of this off and remembers your choice. If `prefers-reduced-motion` is set, motion starts off.

## Develop

```
npm install
npm run build          # src/data.json -> docs/index.html
python3 -m http.server 8931 -d docs
npm test -- http://127.0.0.1:8931/   # Playwright: phone 390x844 and desktop 1440x900
npm run links          # checks every citation and image-source link
```

The latest results are in `reports/playwright-results.json` and `reports/link-check.json`.

## License

The code is MIT licensed. The AI-generated artwork in `docs/assets/art` and `docs/assets/ui` is released under CC0. The historical images in `docs/assets/pd` keep their own terms, which are listed on the site's Image credits section. The quoted translations belong to their translators and publishers and are quoted briefly for commentary.
