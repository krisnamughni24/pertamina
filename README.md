# Protokol krisis SPBU — interactive story

An interactive 3D story for ALP Kelompok 9 (P3MD) that walks Pertamina Patra Niaga leadership through the October 2026 Bali fuel-queue crisis and the proposed three-stage crisis protocol (Waspada, Krisis, Darurat).

The whole presentation is one self-contained page: **`index.html`**. Open it in a browser, or serve the folder with GitHub Pages. It loads three.js r128 from cdnjs; fonts come from Google Fonts.

## What is in it

- 16 scenes: the island system, the October timeline (supply data, panic buying, the restriction), the cause, the seven indicators, the action cards, the group's simulation (actual vs protocol, social cost), questions, the four decisions, a one-station simulation lab, and the close.
- Film mode (about 4 minutes), keyboard navigation, light and dark themes, and an appendix (Lampiran) with the full data.
- The lab drives the island's hero station hour by hour (4–20 Oct) from a small illustrative model; its assumptions are listed in the appendix under "Asumsi". It is a model, not a measurement.

## Building

The page is assembled from the parts in `src/`:

```
cd src
python3 build.py     # writes ../index.html
```

| file | role |
| --- | --- |
| `head.html` | page shell, scene captions and styles |
| `main.js` | scene flow, data, indicators, navigation, film mode |
| `stage.js`, `stage.css` | the data "rooms" that replace the map for data scenes |
| `lab.js` | the one-station lab model and its panel |
| `island.js`, `life.js`, `loop.js` | the 3D island (roads, buildings, traffic) and render loop |
| `mk_sheet.py` | builds the appendix |
| `base/` | earlier build parts that `build.py` and `mk_sheet.py` reuse |
| `assets/` | logo and the queue photo |

Python 3 and Node (for the syntax check) are the only requirements.

## Credits

Queue photo: Antrean BBM di Klungkung, Bali, by Annidafattiya, CC BY-SA 4.0.
