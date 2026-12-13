# Protokol krisis SPBU — interactive story

An interactive 3D story for ALP Kelompok 9 (P3MD) that walks Pertamina Patra Niaga leadership through the October 2026 Bali fuel-queue crisis and the proposed three-stage crisis protocol (Waspada, Krisis, Darurat).

The whole presentation is one self-contained page: **`index.html`**. Open it in a browser, or serve the folder with GitHub Pages. It loads three.js r128 from cdnjs; fonts come from Google Fonts.

## What is in it

- 16 scenes: the island system, the October timeline (supply data, panic buying, the restriction), the cause, the seven indicators, the action cards, the group's simulation (actual vs protocol, social cost), questions, the four decisions, a one-station simulation lab, and the close.
- Film mode (about 4 minutes), keyboard navigation, light and dark themes, and an appendix (Lampiran) with the full data.
- The lab drives the island's hero station hour by hour (4–20 Oct) from a small illustrative model; its assumptions are listed in the appendix under "Asumsi". It is a model, not a measurement.

## Landscape frame

Whenever the screen is wider than it is tall (a phone turned sideways, a tablet, a desktop window), the page is laid out once at 1280×720 and scaled to fit, letterboxed, so every device shows the same 16:9 composition. Upright phones keep the responsive portrait layout. `frame.js` does the scaling; at build time `fxcss.py` scopes the narrow-screen media queries to portrait and turns `vw`/`vh` into variables that follow the frame.

## Live mode

Anyone who knows the operator PIN can drive the presentation; no account is needed. Tap **Masuk operator**, enter the PIN, and your scene changes, events, controls, appendix and lab are mirrored on every other open copy of the page. Followers stay locked while an operator is on air and can explore freely when nobody is. Entering the PIN on a second device takes the broadcast over; **Keluar dari operator** ends it.

How it works:

- Messages travel through two free public MQTT relays over secure WebSocket (HiveMQ and EMQX), so the page needs no server of its own. If neither relay is reachable the button stays hidden and the page runs on its own. The claude.ai copy blocks outside connections, so live mode works on normal hosting such as Vercel.
- Every operator message is signed with an ECDSA key. The page carries the public key and the private key sealed with the PIN (PBKDF2, 300,000 rounds, then AES-GCM). Followers act only on messages whose signature checks out, so knowing the channel is not enough to drive anyone's screen. The PIN itself is stored nowhere.
- Relay traffic is public: anyone can see which scene is showing, but not change it. A short numeric PIN can still be brute-forced offline by someone determined, so use a longer PIN for higher stakes.
- To change the PIN: from `src/`, run `node set_pin.mjs <new PIN>` (Node 18 or later, 4 to 8 digits), then `python3 build.py`, and commit both `src/live_key.json` and `index.html`.

## Building

The page is assembled from the parts in `src/`:

```
cd src
python3 build.py     # writes ../index.html and ../version.json
```

Every build stamps an id into `index.html` and writes the same id to `version.json`. An open page checks `version.json` every minute; when a newer build is deployed it reloads itself at a quiet moment (no input for 15 s, film not playing, appendix closed, or the tab hidden) and returns to the same scene and step. Live followers update at once and take the operator's state again; a live operator only gets a "Versi baru tersedia" button, so a broadcast is never cut. Commit `version.json` together with `index.html`.

| file | role |
| --- | --- |
| `head.html` | page shell, scene captions and styles |
| `main.js` | scene flow, data, indicators, navigation, film mode |
| `stage.js`, `stage.css` | the data "rooms" that replace the map for data scenes |
| `lab.js` | the one-station lab model and its panel |
| `live.js` | live mode: one operator (PIN), everyone else follows |
| `set_pin.mjs`, `live_key.json` | makes and holds the PIN-sealed operator key |
| `frame.js`, `fxcss.py` | the 16:9 landscape frame and its CSS pass |
| `island.js`, `life.js`, `loop.js` | the 3D island (roads, buildings, traffic) and render loop |
| `mk_sheet.py` | builds the appendix |
| `base/` | earlier build parts that `build.py` and `mk_sheet.py` reuse |
| `assets/` | logo and the queue photo |

Python 3 and Node (for the syntax check) are the only requirements.

## Credits

Queue photo: Antrean BBM di Klungkung, Bali, by Annidafattiya, CC BY-SA 4.0.
