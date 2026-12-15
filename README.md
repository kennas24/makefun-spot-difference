# Lantern Twins — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kennas24/makefun-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/kennas24/makefun-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

**Play:** serve the folder and open `game/index.html` in any desktop
browser — fully offline, no dependencies, no build step.

```bash
node serve.ts   # then open http://localhost:8080
```

## How it plays

- Four hand-drawn picture pairs, each painted twice from the same vector
  code so the panels match except for the deliberate differences:
  **Lantern Market** (7), **Harbour at Dawn** (8), **Tea Garden** (9)
  and **Snowy Village** (10, the keen-eye round).
- Click a difference in **either** picture: it rings itself with a gold
  marker on **both** panels, confetti bursts, and the big counter always
  says how many are **still to find**, with progress dots underneath.
- **Hints** (H) pulse a blue ring around one unfound difference for a
  moment — three per pair, 50 points each.
- Wrong clicks flash a red ✕, shake the frame and add **5 seconds**;
  a par time, streak bonuses and a star rating keep the pressure on.
- A **magnifier lens** (Z) zooms the picture under your mouse; keyboard
  hunters move a crosshair with the arrows, Tab switches sides and
  Enter marks. Synthesized chimes climb in pitch with your streak (S
  mutes). Best campaign score is remembered.

## Screenshots

![Lantern Market, three ringed and four still to find](screenshots/1-cover.png)
![A hint pulsing on the Harbour pair](screenshots/2-hint.png)
![Tea Garden, mid-hunt](screenshots/3-tea-garden.png)
![Pair complete](screenshots/4-complete.png)

`main.ts` hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` with the kit's `buildDossier`.
