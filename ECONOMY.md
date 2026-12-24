# Economy and drop chance

What a body gives as essences and trophies, by its challenge rating (CR) and the settings' modes. Made by
`npm run balance`.

## Essences

A body's coins (Beaver's Looting's worth of its CR, from the DMG's Random Individual Treasure, × its luck) partly
come as essences. Each essence takes its price from the coins; what is left stays coins.

- **Lucky find first:** an essence of the level above what the coins pay for. Chance: base × the mode × the coins / its
  price after its flaws. It replaces one essence of the top level (takes the price of the cheapest one; all the coins
  when they pay for none). Mode (setting "Magical essences"): low ×1, normal ×2, high ×3. So a lucky find is worth
  base × mode × the coins on average, whatever it is.
- **Then from the top level the coins pay for:** flaws first (20 % for a flaw; with one, 20 % for another while one
  more fits: a flaw needs twice its levels, at most 4), then the chance base × how often the cheapest essence of the level
  its flaws leave (**after the flaws**) fits into the coins. A hit takes the **plain** price and starts again from the top level that is left; a miss goes one level
  down; two misses in a row end it. Never lower than 3 levels below the top level the coins paid for at first.
- **Base:** 15 % for a monster met in a group, 22.5 % for one met alone (*solo*: legendary actions or resistance, a
  lair, or the only one of its kind in the fight).
- **Worth:** an essence counts at its real price; a flawed one at the price of its level less its flaw levels.

Simulated, 10,000 bodies a row.

- *Levels:* for each essence level, in % of bodies: *regular unflawed + regular flawed + lucky find*. Example: CR 0
  "I 0 + 0 + 3.5": a CR 0 body (about 5 gp) never gives a regular essence I (it costs 20 gp, more than the coins),
  and an essence I can't be flawed (a flaw needs level II), so the only essence it gives is a lucky find essence I,
  in 3.5 % of bodies.
- *Essences per body:* all essences, on average.
- *Essence worth, coins left:* on average per body.
- *Share:* the essences' worth of the body's worth (above 100 %: more than the DMG's treasure).

### Group (15 %), Low (lucky find ×1)

| CR | Body worth | Levels | Essences per body | Essence worth | Coins left | Share |
|---|---|---|---|---|---|---|
| 0 | 5 gp | I 0 + 0 + 1.7 | 0.02 | 1 gp | 5 gp | 13 % |
| 1/8 | 5 gp | I 0 + 0 + 1.9 | 0.02 | 1 gp | 5 gp | 13 % |
| 1/4 | 5 gp | I 0 + 0 + 2 | 0.02 | 1 gp | 5 gp | 15 % |
| 1/2 | 6 gp | I 0 + 0 + 2.4 | 0.02 | 1 gp | 6 gp | 17 % |
| 1 | 7 gp | II 0 + 0 + 0.1, I 0.4 + 0 + 2.4 | 0.03 | 1 gp | 7 gp | 16 % |
| 2 | 11 gp | II 0 + 0 + 0.5, I 2.2 + 0 + 2.4 | 0.05 | 2 gp | 10 gp | 19 % |
| 3 | 16 gp | II 0 + 0 + 1.2, I 4.4 + 0 + 2.4 | 0.08 | 3 gp | 14 gp | 21 % |
| 4 | 23 gp | II 0 + 0 + 2.3, I 9.3 + 0 + 2.2 | 0.15 | 6 gp | 20 gp | 25 % |
| 5 | 34 gp | II 0 + 0 + 3.9, I 18 + 0 + 1.5 | 0.26 | 11 gp | 27 gp | 32 % |
| 6 | 50 gp | III 0 + 0 + 0.1, II 0.2 + 0.5 + 5.9, I 30 + 0 + 1 | 0.47 | 23 gp | 33 gp | 46 % |
| 7 | 74 gp | III 0 + 0 + 0.9, II 2 + 3.5 + 5.7, I 39 + 0 + 0.9 | 0.70 | 40 gp | 38 gp | 54 % |
| 8 | 111 gp | III 0 + 0 + 2.2, II 5.1 + 9.1 + 5.8, I 50 + 0 + 0.4 | 1.06 | 68 gp | 42 gp | 62 % |
| 9 | 168 gp | IV 0 + 0 + 0.1, III 0.3 + 0.2 + 3.9, II 12 + 16 + 4.8, I 62 + 0 + 0.1 | 1.57 | 113 gp | 48 gp | 67 % |
| 10 | 255 gp | IV 0 + 0 + 1.3, III 2.3 + 1.7 + 4.5, II 19 + 21 + 4.4, I 68 + 0 + 0 | 1.94 | 174 gp | 70 gp | 68 % |
| 11 | 388 gp | IV 0 + 0 + 3.5, III 6.4 + 5.9 + 4.1, II 28 + 26 + 2.7, I 64 + 0 + 0 | 2.21 | 258 gp | 103 gp | 67 % |
| 12 | 588 gp | V 0 + 0 + 0.6, IV 1 + 1.3 + 4.6, III 14 + 11 + 3.3, II 34 + 29 + 0.9, I 59 + 0 + 0 | 2.44 | 385 gp | 157 gp | 65 % |
| 13 | 893 gp | V 0 + 0 + 2.2, IV 4.1 + 4.5 + 4.1, III 22 + 16 + 2.2, II 35 + 29 + 0.3, I 52 + 0 + 0 | 2.57 | 571 gp | 252 gp | 64 % |
| 14 | 1,278 gp | V 0 + 0 + 3.5, IV 7.9 + 8 + 4.7, III 28 + 20 + 2.4, II 41 + 32 + 0.4, I 55 + 0 + 0 | 3.09 | 836 gp | 322 gp | 65 % |
| 15 | 1,726 gp | VI 0 + 0 + 0.6, V 1 + 1.2 + 4.6, IV 12 + 11 + 3.9, III 32 + 22 + 0.9, II 39 + 28 + 0, I 45 + 0 + 0 | 2.95 | 1,089 gp | 447 gp | 64 % |
| 16 | 2,330 gp | VI 0 + 0 + 1.3, V 1.9 + 2 + 4.6, IV 17 + 15 + 4, III 37 + 24 + 0.9, II 41 + 29 + 0, I 43 + 0 + 0 | 3.22 | 1,429 gp | 623 gp | 62 % |
| 17 | 3,146 gp | VI 0 + 0 + 2.7, V 4.7 + 4.8 + 4.9, IV 22 + 18 + 3.1, III 38 + 24 + 0.3, II 35 + 25 + 0, I 33 + 0 + 0 | 3.06 | 1,928 gp | 888 gp | 62 % |
| 18 | 4,248 gp | VII 0 + 0 + 0.2, VI 0.2 + 0.3 + 4.5, V 9.3 + 10 + 3.6, IV 28 + 21 + 1.3, III 34 + 21 + 0.4, II 29 + 20 + 0, I 22 + 0 + 0 | 2.77 | 2,617 gp | 1,186 gp | 62 % |
| 19 | 5,736 gp | VII 0 + 0 + 0.8, VI 1.2 + 1.2 + 4.8, V 14 + 12 + 4, IV 32 + 23 + 1, III 37 + 23 + 0, II 26 + 18 + 0, I 19 + 0 + 0 | 2.94 | 3,510 gp | 1,638 gp | 61 % |
| 20 | 7,745 gp | VII 0 + 0 + 1.7, VI 2.7 + 3.2 + 4.6, V 17 + 14 + 4.3, IV 35 + 26 + 1.2, III 40 + 24 + 0, II 25 + 17 + 0, I 18 + 0 + 0 | 3.19 | 4,560 gp | 2,243 gp | 60 % |
| 21 | 10,062 gp | VII 0 + 0 + 3.4, VI 6.1 + 6.4 + 4.7, V 24 + 18 + 2.2, IV 34 + 23 + 0.3, III 33 + 20 + 0, II 19 + 13 + 0, I 11 + 0 + 0 | 2.86 | 6,246 gp | 2,771 gp | 63 % |
| 22 | 12,578 gp | VIII 0 + 0 + 0.2, VII 0.3 + 0.3 + 4.4, VI 10 + 8.8 + 3.9, V 28 + 20 + 1, IV 33 + 22 + 0.4, III 29 + 17 + 0, II 14 + 10 + 0, I 5.4 + 0 + 0 | 2.69 | 7,680 gp | 3,645 gp | 61 % |
| 23 | 15,722 gp | VIII 0 + 0 + 0.7, VII 0.8 + 0.9 + 5, VI 12 + 10 + 3.8, V 28 + 21 + 1.6, IV 35 + 25 + 0.5, III 31 + 18 + 0, II 14 + 8.9 + 0, I 6.7 + 0 + 0 | 2.93 | 9,585 gp | 4,670 gp | 61 % |
| 24 | 19,653 gp | VIII 0 + 0 + 1.1, VII 2 + 2.1 + 4.9, VI 16 + 13 + 3.4, V 32 + 23 + 0.9, IV 33 + 22 + 0, III 23 + 14 + 0, II 10 + 6.5 + 0, I 3.3 + 0 + 0 | 2.69 | 11,608 gp | 5,918 gp | 60 % |
| 25 | 24,566 gp | VIII 0 + 0 + 2, VII 3.7 + 4.4 + 4.7, VI 21 + 16 + 2.8, V 33 + 22 + 0.2, IV 29 + 18 + 0, III 17 + 10 + 0, II 6.6 + 4.2 + 0, I 0.9 + 0 + 0 | 2.46 | 14,375 gp | 7,310 gp | 59 % |
| 26 | 30,708 gp | VIII 0 + 0 + 3.1, VII 6.3 + 6.8 + 4.7, VI 25 + 18 + 2.3, V 34 + 23 + 0.3, IV 32 + 20 + 0, III 18 + 11 + 0, II 5.7 + 3.4 + 0, I 1 + 0 + 0 | 2.72 | 19,115 gp | 8,973 gp | 62 % |
| 27 | 38,385 gp | VIII 0 + 0 + 4.8, VII 10 + 9.3 + 4.2, VI 30 + 20 + 1.4, V 35 + 22 + 0.4, IV 28 + 18 + 0, III 13 + 7.7 + 0, II 3.5 + 2.3 + 0, I 1.1 + 0 + 0 | 2.69 | 24,800 gp | 10,152 gp | 65 % |
| 28 | 47,981 gp | VIII 0 + 0 + 6, VII 15 + 14 + 3.8, VI 37 + 24 + 0.8, V 36 + 22 + 0, IV 25 + 15 + 0, III 9.4 + 5.4 + 0, II 1.7 + 1 + 0 | 2.73 | 31,455 gp | 11,034 gp | 66 % |
| 29 | 59,976 gp | VIII 1 + 1.3 + 5.9, VII 19 + 15 + 3.3, VI 38 + 25 + 1.1, V 36 + 23 + 0, IV 27 + 17 + 0, III 11 + 6.1 + 0, II 2.5 + 1.6 + 0 | 3.02 | 38,054 gp | 13,728 gp | 64 % |
| 30 | 74,970 gp | VIII 2.3 + 2.9 + 6.2, VII 24 + 19 + 2.9, VI 40 + 26 + 0.3, V 32 + 19 + 0, IV 20 + 13 + 0, III 6.1 + 3.7 + 0, II 0.5 + 0.4 + 0 | 2.83 | 46,172 gp | 17,627 gp | 62 % |

### Group (15 %), Normal (lucky find ×2)

| CR | Body worth | Levels | Essences per body | Essence worth | Coins left | Share |
|---|---|---|---|---|---|---|
| 0 | 5 gp | I 0 + 0 + 3.5 | 0.04 | 1 gp | 5 gp | 30 % |
| 1/8 | 5 gp | I 0 + 0 + 3.7 | 0.04 | 1 gp | 5 gp | 29 % |
| 1/4 | 5 gp | I 0 + 0 + 4 | 0.04 | 2 gp | 5 gp | 31 % |
| 1/2 | 6 gp | I 0 + 0 + 4.9 | 0.05 | 2 gp | 5 gp | 33 % |
| 1 | 7 gp | II 0 + 0 + 0.1, I 0.3 + 0 + 5.1 | 0.06 | 2 gp | 6 gp | 31 % |
| 2 | 11 gp | II 0 + 0 + 1, I 2.4 + 0 + 5 | 0.08 | 4 gp | 9 gp | 34 % |
| 3 | 16 gp | II 0 + 0 + 2.5, I 4.7 + 0 + 5 | 0.12 | 6 gp | 13 gp | 36 % |
| 4 | 23 gp | II 0 + 0 + 4.4, I 9.3 + 0 + 4.3 | 0.19 | 9 gp | 19 gp | 39 % |
| 5 | 34 gp | II 0 + 0 + 7.6, I 17 + 0 + 3.3 | 0.31 | 17 gp | 26 gp | 49 % |
| 6 | 50 gp | III 0 + 0 + 0.3, II 0.3 + 0.5 + 11, I 29 + 0 + 1.7 | 0.50 | 30 gp | 32 gp | 59 % |
| 7 | 74 gp | III 0 + 0 + 2.1, II 1.8 + 3.3 + 11, I 37 + 0 + 1.5 | 0.74 | 50 gp | 36 gp | 69 % |
| 8 | 111 gp | III 0 + 0 + 4.8, II 5.5 + 7.9 + 10, I 48 + 0 + 1 | 1.10 | 82 gp | 41 gp | 74 % |
| 9 | 168 gp | IV 0 + 0 + 0.5, III 0.3 + 0.2 + 7.7, II 12 + 14 + 9.2, I 61 + 0 + 0.3 | 1.59 | 136 gp | 48 gp | 81 % |
| 10 | 255 gp | IV 0 + 0 + 2.4, III 2 + 1.7 + 8.7, II 18 + 20 + 7.7, I 67 + 0 + 0 | 1.97 | 205 gp | 68 gp | 80 % |
| 11 | 388 gp | IV 0 + 0 + 6.8, III 6 + 5.5 + 7.7, II 27 + 25 + 4.4, I 63 + 0 + 0 | 2.20 | 311 gp | 98 gp | 81 % |
| 12 | 588 gp | V 0 + 0 + 1.1, IV 0.9 + 0.8 + 9.2, III 12 + 10 + 6.4, II 34 + 28 + 1.6, I 58 + 0 + 0 | 2.46 | 449 gp | 154 gp | 76 % |
| 13 | 893 gp | V 0 + 0 + 4, IV 3.8 + 4.3 + 7.9, III 20 + 15 + 4.5, II 34 + 28 + 0.4, I 51 + 0 + 0 | 2.55 | 662 gp | 243 gp | 74 % |
| 14 | 1,278 gp | V 0 + 0 + 6.5, IV 7.4 + 7.1 + 9, III 26 + 19 + 4.8, II 40 + 32 + 0.7, I 55 + 0 + 0 | 3.12 | 975 gp | 314 gp | 76 % |
| 15 | 1,726 gp | VI 0 + 0 + 1.2, V 0.9 + 1 + 9.2, IV 11 + 11 + 7.1, III 32 + 21 + 1.4, II 38 + 29 + 0, I 45 + 0 + 0 | 2.97 | 1,327 gp | 435 gp | 76 % |
| 16 | 2,330 gp | VI 0 + 0 + 2.4, V 2.2 + 2.1 + 9.2, IV 17 + 14 + 6.5, III 36 + 23 + 1.8, II 40 + 29 + 0, I 42 + 0 + 0 | 3.24 | 1,744 gp | 615 gp | 74 % |
| 17 | 3,146 gp | VI 0 + 0 + 5.1, V 4.2 + 4.7 + 8.4, IV 21 + 18 + 5.6, III 37 + 24 + 0.4, II 36 + 25 + 0, I 33 + 0 + 0 | 3.13 | 2,278 gp | 834 gp | 73 % |
| 18 | 4,248 gp | VII 0 + 0 + 0.4, VI 0.4 + 0.3 + 7.8, V 9.1 + 8.3 + 7.7, IV 27 + 20 + 2.4, III 33 + 21 + 0.7, II 28 + 19 + 0, I 23 + 0 + 0 | 2.80 | 3,154 gp | 1,162 gp | 74 % |
| 19 | 5,736 gp | VII 0 + 0 + 1.5, VI 1.2 + 1.2 + 8.5, V 12 + 11 + 7.2, IV 31 + 22 + 1.6, III 35 + 21 + 0, II 26 + 18 + 0, I 20 + 0 + 0 | 2.90 | 4,073 gp | 1,658 gp | 71 % |
| 20 | 7,745 gp | VII 0 + 0 + 3.6, VI 2.8 + 2.8 + 8.6, V 16 + 14 + 7.5, IV 33 + 25 + 1.9, III 41 + 24 + 0, II 26 + 16 + 0, I 18 + 0 + 0 | 3.24 | 5,575 gp | 2,161 gp | 72 % |
| 21 | 10,062 gp | VII 0 + 0 + 6.6, VI 6.3 + 5.8 + 7.8, V 23 + 17 + 4.2, IV 33 + 22 + 0.6, III 32 + 19 + 0, II 19 + 13 + 0, I 10 + 0 + 0 | 2.86 | 7,480 gp | 2,688 gp | 74 % |
| 22 | 12,578 gp | VIII 0 + 0 + 0.3, VII 0.3 + 0.4 + 8.1, VI 8.6 + 7.9 + 7.3, V 25 + 18 + 2.5, IV 32 + 21 + 0.7, III 29 + 18 + 0, II 15 + 10 + 0, I 6 + 0 + 0 | 2.69 | 9,019 gp | 3,478 gp | 72 % |
| 23 | 15,722 gp | VIII 0 + 0 + 1.1, VII 1 + 0.8 + 8.5, VI 11 + 10 + 6.9, V 28 + 20 + 2.9, IV 35 + 23 + 0.9, III 31 + 18 + 0, II 14 + 9.1 + 0, I 6.6 + 0 + 0 | 2.98 | 11,496 gp | 4,583 gp | 73 % |
| 24 | 19,653 gp | VIII 0 + 0 + 2.1, VII 2 + 1.9 + 8.6, VI 15 + 13 + 6.5, V 30 + 22 + 1.8, IV 33 + 21 + 0, III 24 + 14 + 0, II 11 + 7.2 + 0, I 3.6 + 0 + 0 | 2.74 | 14,010 gp | 5,897 gp | 71 % |
| 25 | 24,566 gp | VIII 0 + 0 + 4, VII 3.4 + 3.9 + 8.6, VI 20 + 15 + 5, V 31 + 22 + 0.4, IV 28 + 17 + 0, III 17 + 10 + 0, II 6.3 + 3.8 + 0, I 1 + 0 + 0 | 2.46 | 17,718 gp | 6,959 gp | 73 % |
| 26 | 30,708 gp | VIII 0 + 0 + 5.5, VII 5.9 + 6.2 + 8.8, VI 22 + 17 + 4.4, V 32 + 23 + 0.6, IV 31 + 19 + 0, III 19 + 11 + 0, II 6.2 + 3.8 + 0, I 1.1 + 0 + 0 | 2.72 | 22,401 gp | 8,533 gp | 73 % |
| 27 | 38,385 gp | VIII 0 + 0 + 7.7, VII 9.2 + 10 + 7.1, VI 28 + 20 + 2.4, V 34 + 21 + 0.9, IV 28 + 18 + 0, III 14 + 8.4 + 0, II 3.7 + 2.5 + 0, I 1.4 + 0 + 0 | 2.71 | 28,211 gp | 9,868 gp | 74 % |
| 28 | 47,981 gp | VIII 0 + 0 + 11, VII 14 + 13 + 7.2, VI 35 + 24 + 1.3, V 35 + 22 + 0, IV 25 + 15 + 0, III 9 + 5.3 + 0, II 1.5 + 0.9 + 0 | 2.73 | 37,689 gp | 10,704 gp | 79 % |
| 29 | 59,976 gp | VIII 1 + 1.3 + 10, VII 18 + 16 + 6.4, VI 37 + 25 + 1.8, V 36 + 22 + 0, IV 27 + 16 + 0, III 11 + 6 + 0, II 2.4 + 1.5 + 0 | 3.05 | 43,524 gp | 13,304 gp | 72 % |
| 30 | 74,970 gp | VIII 2.4 + 3.2 + 10, VII 23 + 18 + 5.2, VI 39 + 25 + 0.4, V 31 + 19 + 0, IV 20 + 13 + 0, III 6.4 + 3.7 + 0, II 0.6 + 0.3 + 0 | 2.79 | 50,696 gp | 18,257 gp | 67 % |

### Group (15 %), High (lucky find ×3)

| CR | Body worth | Levels | Essences per body | Essence worth | Coins left | Share |
|---|---|---|---|---|---|---|
| 0 | 5 gp | I 0 + 0 + 5.4 | 0.05 | 2 gp | 4 gp | 46 % |
| 1/8 | 5 gp | I 0 + 0 + 6 | 0.06 | 2 gp | 5 gp | 45 % |
| 1/4 | 5 gp | I 0 + 0 + 5.7 | 0.06 | 2 gp | 5 gp | 42 % |
| 1/2 | 6 gp | I 0 + 0 + 6.9 | 0.07 | 3 gp | 5 gp | 45 % |
| 1 | 7 gp | II 0 + 0 + 0.2, I 0.4 + 0 + 7.5 | 0.08 | 3 gp | 6 gp | 42 % |
| 2 | 11 gp | II 0 + 0 + 1.5, I 2.3 + 0 + 7.5 | 0.11 | 5 gp | 9 gp | 51 % |
| 3 | 16 gp | II 0 + 0 + 3.4, I 4.7 + 0 + 7.5 | 0.16 | 8 gp | 13 gp | 50 % |
| 4 | 23 gp | II 0 + 0 + 6.8, I 9.1 + 0 + 6.1 | 0.23 | 13 gp | 19 gp | 56 % |
| 5 | 34 gp | II 0 + 0 + 11, I 16 + 0 + 5.1 | 0.35 | 21 gp | 26 gp | 61 % |
| 6 | 50 gp | III 0 + 0 + 0.5, II 0.3 + 0.6 + 15, I 27 + 0 + 2.9 | 0.54 | 36 gp | 32 gp | 73 % |
| 7 | 74 gp | III 0 + 0 + 3, II 1.9 + 3.2 + 15, I 37 + 0 + 2.2 | 0.79 | 60 gp | 37 gp | 80 % |
| 8 | 111 gp | III 0 + 0 + 7.1, II 4.9 + 7.6 + 15, I 48 + 0 + 1.3 | 1.14 | 97 gp | 41 gp | 87 % |
| 9 | 168 gp | IV 0 + 0 + 0.6, III 0.3 + 0.2 + 12, II 10 + 13 + 13, I 58 + 0 + 0.5 | 1.59 | 155 gp | 47 gp | 93 % |
| 10 | 255 gp | IV 0 + 0 + 3.8, III 1.8 + 1.7 + 13, II 17 + 19 + 11, I 65 + 0 + 0 | 1.96 | 236 gp | 66 gp | 92 % |
| 11 | 388 gp | IV 0 + 0 + 8.9, III 5.6 + 5 + 12, II 25 + 25 + 6.6, I 62 + 0 + 0 | 2.21 | 349 gp | 96 gp | 91 % |
| 12 | 588 gp | V 0 + 0 + 1.7, IV 0.7 + 0.9 + 13, III 13 + 10 + 9.4, II 32 + 27 + 2.3, I 57 + 0 + 0 | 2.49 | 530 gp | 142 gp | 89 % |
| 13 | 893 gp | V 0 + 0 + 5.9, IV 3.5 + 3.5 + 11, III 18 + 14 + 7, II 33 + 27 + 0.7, I 51 + 0 + 0 | 2.55 | 775 gp | 228 gp | 88 % |
| 14 | 1,278 gp | V 0 + 0 + 9.4, IV 6.6 + 6.3 + 13, III 25 + 18 + 6.5, II 39 + 31 + 1.1, I 57 + 0 + 0 | 3.19 | 1,141 gp | 293 gp | 89 % |
| 15 | 1,726 gp | VI 0 + 0 + 1.6, V 0.7 + 0.7 + 12, IV 10 + 10 + 10, III 30 + 20 + 2, II 37 + 28 + 0, I 45 + 0 + 0 | 3.00 | 1,472 gp | 431 gp | 85 % |
| 16 | 2,330 gp | VI 0 + 0 + 3.5, V 1.9 + 1.8 + 13, IV 15 + 14 + 9.3, III 33 + 23 + 2.7, II 39 + 28 + 0, I 43 + 0 + 0 | 3.26 | 2,046 gp | 593 gp | 87 % |
| 17 | 3,146 gp | VI 0 + 0 + 7.1, V 4 + 4.4 + 12, IV 19 + 16 + 8, III 36 + 24 + 0.7, II 36 + 25 + 0, I 34 + 0 + 0 | 3.16 | 2,648 gp | 801 gp | 84 % |
| 18 | 4,248 gp | VII 0 + 0 + 0.6, VI 0.3 + 0.3 + 12, V 7.9 + 7.7 + 11, IV 25 + 19 + 3.5, III 32 + 20 + 1, II 28 + 20 + 0, I 24 + 0 + 0 | 2.81 | 3,646 gp | 1,110 gp | 86 % |
| 19 | 5,736 gp | VII 0 + 0 + 2.1, VI 1 + 1.1 + 12, V 11 + 10 + 10, IV 29 + 22 + 2.3, III 35 + 22 + 0, II 27 + 18 + 0, I 20 + 0 + 0 | 2.97 | 4,837 gp | 1,545 gp | 85 % |
| 20 | 7,745 gp | VII 0 + 0 + 5.3, VI 2.4 + 2.7 + 12, V 15 + 13 + 10, IV 32 + 24 + 3.4, III 40 + 24 + 0, II 26 + 16 + 0, I 18 + 0 + 0 | 3.25 | 6,567 gp | 2,077 gp | 85 % |
| 21 | 10,062 gp | VII 0 + 0 + 8.9, VI 5.6 + 5.8 + 11, V 22 + 16 + 5.5, IV 32 + 22 + 1, III 31 + 19 + 0, II 20 + 13 + 0, I 10 + 0 + 0 | 2.91 | 8,792 gp | 2,589 gp | 86 % |
| 22 | 12,578 gp | VIII 0 + 0 + 0.5, VII 0.4 + 0.3 + 11, VI 8 + 7.3 + 10, V 24 + 18 + 2.9, IV 31 + 22 + 1, III 29 + 18 + 0, II 16 + 11 + 0, I 6.2 + 0 + 0 | 2.73 | 10,428 gp | 3,450 gp | 84 % |
| 23 | 15,722 gp | VIII 0 + 0 + 1.3, VII 0.8 + 0.9 + 12, VI 10 + 9.1 + 10, V 27 + 20 + 4, IV 35 + 24 + 1.3, III 32 + 19 + 0, II 15 + 10 + 0, I 6.7 + 0 + 0 | 3.04 | 13,212 gp | 4,334 gp | 84 % |
| 24 | 19,653 gp | VIII 0 + 0 + 3, VII 1.6 + 2 + 13, VI 14 + 12 + 8.7, V 29 + 20 + 2.6, IV 31 + 21 + 0, III 23 + 14 + 0, II 10 + 6.6 + 0, I 3.8 + 0 + 0 | 2.71 | 16,367 gp | 5,685 gp | 83 % |
| 25 | 24,566 gp | VIII 0 + 0 + 5.4, VII 3.1 + 3.5 + 11, VI 18 + 15 + 7.1, V 31 + 20 + 0.8, IV 27 + 18 + 0, III 17 + 10 + 0, II 6.5 + 3.9 + 0, I 1 + 0 + 0 | 2.46 | 20,474 gp | 6,856 gp | 84 % |
| 26 | 30,708 gp | VIII 0 + 0 + 7.5, VII 5.4 + 5.9 + 12, VI 22 + 16 + 6, V 32 + 22 + 0.9, IV 32 + 20 + 0, III 19 + 11 + 0, II 6.2 + 3.8 + 0, I 1.1 + 0 + 0 | 2.78 | 25,786 gp | 8,114 gp | 84 % |
| 27 | 38,385 gp | VIII 0 + 0 + 11, VII 8.4 + 8.9 + 10, VI 27 + 19 + 3.5, V 32 + 21 + 1, IV 28 + 18 + 0, III 14 + 8.3 + 0, II 3.8 + 2.5 + 0, I 1 + 0 + 0 | 2.72 | 32,924 gp | 9,772 gp | 86 % |
| 28 | 47,981 gp | VIII 0 + 0 + 15, VII 14 + 13 + 9.3, VI 34 + 22 + 2.1, V 34 + 22 + 0, IV 26 + 16 + 0, III 8.9 + 5.5 + 0, II 1.8 + 1 + 0 | 2.79 | 43,698 gp | 10,237 gp | 91 % |
| 29 | 59,976 gp | VIII 1.1 + 1.1 + 14, VII 16 + 15 + 9, VI 36 + 24 + 2.5, V 35 + 22 + 0, IV 28 + 16 + 0, III 11 + 6.8 + 0, II 2.7 + 1.5 + 0 | 3.06 | 49,171 gp | 13,471 gp | 83 % |
| 30 | 74,970 gp | VIII 2.5 + 3.1 + 15, VII 22 + 18 + 6.9, VI 37 + 25 + 0.6, V 30 + 19 + 0, IV 19 + 12 + 0, III 6.5 + 3.6 + 0, II 0.7 + 0.4 + 0 | 2.80 | 56,657 gp | 16,907 gp | 76 % |

### Solo (22.5 %), Low (lucky find ×1)

| CR | Body worth | Levels | Essences per body | Essence worth | Coins left | Share |
|---|---|---|---|---|---|---|
| 0 | 5 gp | I 0 + 0 + 2.8 | 0.03 | 1 gp | 5 gp | 22 % |
| 1/8 | 5 gp | I 0 + 0 + 2.9 | 0.03 | 1 gp | 5 gp | 21 % |
| 1/4 | 5 gp | I 0 + 0 + 3 | 0.03 | 1 gp | 5 gp | 22 % |
| 1/2 | 6 gp | I 0 + 0 + 3.4 | 0.03 | 1 gp | 6 gp | 22 % |
| 1 | 7 gp | II 0 + 0 + 0.1, I 0.7 + 0 + 3.6 | 0.04 | 2 gp | 6 gp | 23 % |
| 2 | 11 gp | II 0 + 0 + 0.8, I 3.7 + 0 + 3.8 | 0.08 | 3 gp | 9 gp | 30 % |
| 3 | 16 gp | II 0 + 0 + 1.9, I 7.1 + 0 + 3.8 | 0.13 | 5 gp | 13 gp | 32 % |
| 4 | 23 gp | II 0 + 0 + 3.6, I 14 + 0 + 3 | 0.23 | 9 gp | 19 gp | 38 % |
| 5 | 34 gp | II 0 + 0 + 5.7, I 25 + 0 + 2.4 | 0.40 | 17 gp | 23 gp | 51 % |
| 6 | 50 gp | III 0 + 0 + 0.2, II 0.4 + 0.4 + 8.1, I 41 + 0 + 1.5 | 0.69 | 32 gp | 25 gp | 65 % |
| 7 | 74 gp | III 0 + 0 + 1.5, II 3.3 + 3.4 + 8.6, I 50 + 0 + 1 | 0.97 | 54 gp | 29 gp | 73 % |
| 8 | 111 gp | III 0 + 0 + 3.4, II 8 + 7.4 + 8.2, I 61 + 0 + 0.8 | 1.36 | 88 gp | 30 gp | 80 % |
| 9 | 168 gp | IV 0 + 0 + 0.2, III 0.5 + 0.4 + 5.7, II 16 + 14 + 7.3, I 72 + 0 + 0.3 | 1.85 | 138 gp | 33 gp | 83 % |
| 10 | 255 gp | IV 0 + 0 + 2.1, III 2.9 + 3.1 + 6.9, II 24 + 20 + 6.2, I 77 + 0 + 0 | 2.28 | 217 gp | 39 gp | 85 % |
| 11 | 388 gp | IV 0 + 0 + 5.3, III 10 + 7.7 + 5.7, II 35 + 25 + 3.7, I 74 + 0 + 0 | 2.62 | 335 gp | 49 gp | 86 % |
| 12 | 588 gp | V 0 + 0 + 0.7, IV 1.6 + 1.4 + 7, III 18 + 14 + 5.1, II 42 + 29 + 1.4, I 69 + 0 + 0 | 2.92 | 491 gp | 67 gp | 83 % |
| 13 | 893 gp | V 0 + 0 + 3.2, IV 5.8 + 5.2 + 6.3, III 27 + 18 + 3.6, II 43 + 29 + 0.5, I 63 + 0 + 0 | 3.11 | 739 gp | 104 gp | 84 % |
| 14 | 1,278 gp | V 0 + 0 + 5.3, IV 11 + 8.5 + 7.3, III 34 + 22 + 3.6, II 50 + 33 + 0.5, I 72 + 0 + 0 | 3.84 | 1,098 gp | 114 gp | 86 % |
| 15 | 1,726 gp | VI 0 + 0 + 0.9, V 1.2 + 1.1 + 6.9, IV 16 + 12 + 5.8, III 41 + 25 + 1.1, II 49 + 29 + 0, I 59 + 0 + 0 | 3.70 | 1,448 gp | 175 gp | 84 % |
| 16 | 2,330 gp | VI 0 + 0 + 2.2, V 3.1 + 3.2 + 7.5, IV 23 + 17 + 5, III 45 + 28 + 1.4, II 51 + 31 + 0, I 58 + 0 + 0 | 4.07 | 1,972 gp | 231 gp | 84 % |
| 17 | 3,146 gp | VI 0 + 0 + 4.2, V 6.9 + 6.3 + 7.1, IV 28 + 19 + 4.8, III 47 + 28 + 0.3, II 47 + 28 + 0, I 47 + 0 + 0 | 3.94 | 2,651 gp | 347 gp | 84 % |
| 18 | 4,248 gp | VII 0 + 0 + 0.3, VI 0.5 + 0.4 + 6.4, V 14 + 11 + 5.6, IV 36 + 23 + 1.8, III 43 + 25 + 0.6, II 41 + 24 + 0, I 34 + 0 + 0 | 3.65 | 3,531 gp | 461 gp | 82 % |
| 19 | 5,736 gp | VII 0 + 0 + 1.4, VI 2.1 + 1.5 + 7, V 18 + 14 + 5.8, IV 41 + 25 + 1.2, III 46 + 27 + 0, II 39 + 23 + 0, I 29 + 0 + 0 | 3.90 | 4,758 gp | 648 gp | 82 % |
| 20 | 7,745 gp | VII 0 + 0 + 2.7, VI 3.9 + 4 + 6.7, V 23 + 16 + 5.4, IV 44 + 27 + 1.9, III 51 + 28 + 0, II 36 + 21 + 0, I 27 + 0 + 0 | 4.13 | 6,268 gp | 897 gp | 81 % |
| 21 | 10,062 gp | VII 0 + 0 + 5, VI 8.9 + 7.7 + 6.2, V 30 + 21 + 2.9, IV 42 + 26 + 0.3, III 44 + 25 + 0, II 27 + 16 + 0, I 15 + 0 + 0 | 3.69 | 8,299 gp | 1,094 gp | 82 % |
| 22 | 12,578 gp | VIII 0 + 0 + 0.2, VII 0.5 + 0.3 + 6.6, VI 13 + 10 + 5.5, V 34 + 22 + 2, IV 42 + 25 + 0.5, III 41 + 24 + 0, II 21 + 12 + 0, I 8.9 + 0 + 0 | 3.54 | 10,343 gp | 1,455 gp | 82 % |
| 23 | 15,722 gp | VIII 0 + 0 + 0.8, VII 1.6 + 1 + 6.4, VI 16 + 12 + 5.6, V 36 + 23 + 2.1, IV 46 + 28 + 0.7, III 42 + 23 + 0, II 19 + 11 + 0, I 9.3 + 0 + 0 | 3.80 | 12,931 gp | 1,910 gp | 82 % |
| 24 | 19,653 gp | VIII 0 + 0 + 1.7, VII 3 + 2.8 + 7.1, VI 21 + 15 + 5.1, V 39 + 24 + 1.4, IV 44 + 25 + 0, III 35 + 20 + 0, II 16 + 9.1 + 0, I 5.5 + 0 + 0 | 3.58 | 16,003 gp | 2,481 gp | 82 % |
| 25 | 24,566 gp | VIII 0 + 0 + 3.1, VII 6.2 + 5.9 + 6.7, VI 27 + 19 + 3.4, V 41 + 25 + 0.5, IV 38 + 22 + 0, III 26 + 14 + 0, II 11 + 5.3 + 0, I 1.5 + 0 + 0 | 3.28 | 20,545 gp | 2,925 gp | 82 % |
| 26 | 30,708 gp | VIII 0 + 0 + 4.8, VII 9.3 + 7.2 + 6.6, VI 31 + 20 + 3.1, V 43 + 25 + 0.4, IV 42 + 25 + 0, III 27 + 14 + 0, II 8.5 + 4.7 + 0, I 1.5 + 0 + 0 | 3.54 | 26,042 gp | 3,430 gp | 84 % |
| 27 | 38,385 gp | VIII 0 + 0 + 5.9, VII 15 + 11 + 6, VI 36 + 24 + 2, V 42 + 27 + 0.5, IV 40 + 23 + 0, III 21 + 11 + 0, II 5.8 + 3.4 + 0, I 1.6 + 0 + 0 | 3.54 | 31,841 gp | 3,810 gp | 83 % |
| 28 | 47,981 gp | VIII 0 + 0 + 8.1, VII 21 + 16 + 5.1, VI 43 + 26 + 1.3, V 45 + 27 + 0, IV 37 + 20 + 0, III 14 + 7.6 + 0, II 2.6 + 1.4 + 0 | 3.51 | 40,771 gp | 3,817 gp | 84 % |
| 29 | 59,976 gp | VIII 1.4 + 1.5 + 8.2, VII 25 + 18 + 4.9, VI 44 + 27 + 1.3, V 46 + 26 + 0, IV 38 + 21 + 0, III 17 + 8.6 + 0, II 3.4 + 1.8 + 0 | 3.83 | 48,744 gp | 4,550 gp | 81 % |
| 30 | 74,970 gp | VIII 3.7 + 4.1 + 8, VII 31 + 21 + 3.8, VI 46 + 28 + 0.4, V 42 + 23 + 0, IV 30 + 16 + 0, III 9.5 + 5.1 + 0, II 1 + 0.6 + 0 | 3.54 | 59,604 gp | 5,681 gp | 79 % |

### Solo (22.5 %), Normal (lucky find ×2)

| CR | Body worth | Levels | Essences per body | Essence worth | Coins left | Share |
|---|---|---|---|---|---|---|
| 0 | 5 gp | I 0 + 0 + 5.5 | 0.06 | 2 gp | 4 gp | 46 % |
| 1/8 | 5 gp | I 0 + 0 + 6 | 0.06 | 2 gp | 5 gp | 47 % |
| 1/4 | 5 gp | I 0 + 0 + 6 | 0.06 | 2 gp | 5 gp | 44 % |
| 1/2 | 6 gp | I 0 + 0 + 6.8 | 0.07 | 3 gp | 5 gp | 45 % |
| 1 | 7 gp | II 0 + 0 + 0.2, I 0.6 + 0 + 7.3 | 0.08 | 3 gp | 6 gp | 46 % |
| 2 | 11 gp | II 0 + 0 + 1.4, I 3.5 + 0 + 7.6 | 0.13 | 5 gp | 9 gp | 49 % |
| 3 | 16 gp | II 0 + 0 + 3.5, I 6.5 + 0 + 7.3 | 0.18 | 8 gp | 13 gp | 53 % |
| 4 | 23 gp | II 0 + 0 + 6.6, I 13 + 0 + 6 | 0.28 | 14 gp | 18 gp | 59 % |
| 5 | 34 gp | II 0 + 0 + 11, I 24 + 0 + 4.8 | 0.47 | 25 gp | 22 gp | 75 % |
| 6 | 50 gp | III 0 + 0 + 0.4, II 0.4 + 0.4 + 15, I 41 + 0 + 3.1 | 0.77 | 43 gp | 25 gp | 86 % |
| 7 | 74 gp | III 0 + 0 + 3.4, II 2.7 + 3.1 + 15, I 47 + 0 + 2.1 | 1.01 | 69 gp | 28 gp | 93 % |
| 8 | 111 gp | III 0 + 0 + 7.5, II 7 + 7.1 + 15, I 59 + 0 + 1.7 | 1.42 | 113 gp | 30 gp | 100 % |
| 9 | 168 gp | IV 0 + 0 + 0.5, III 0.4 + 0.4 + 12, II 14 + 14 + 13, I 70 + 0 + 0.5 | 1.88 | 169 gp | 34 gp | 99 % |
| 10 | 255 gp | IV 0 + 0 + 3.7, III 2.4 + 2.3 + 13, II 22 + 18 + 11, I 78 + 0 + 0 | 2.32 | 260 gp | 39 gp | 102 % |
| 11 | 388 gp | IV 0 + 0 + 9.1, III 8.5 + 7.3 + 12, II 32 + 23 + 6.6, I 73 + 0 + 0 | 2.63 | 394 gp | 48 gp | 102 % |
| 12 | 588 gp | V 0 + 0 + 1.5, IV 1.2 + 1.1 + 12, III 17 + 12 + 9, II 40 + 27 + 2.1, I 67 + 0 + 0 | 2.91 | 596 gp | 67 gp | 101 % |
| 13 | 893 gp | V 0 + 0 + 6.1, IV 5.5 + 4.9 + 12, III 25 + 16 + 6.5, II 41 + 27 + 0.6, I 63 + 0 + 0 | 3.10 | 911 gp | 98 gp | 102 % |
| 14 | 1,278 gp | V 0 + 0 + 10, IV 8.9 + 7.8 + 13, III 32 + 22 + 6.5, II 49 + 32 + 0.9, I 72 + 0 + 0 | 3.87 | 1,300 gp | 113 gp | 102 % |
| 15 | 1,726 gp | VI 0 + 0 + 1.5, V 1.3 + 1 + 12, IV 14 + 12 + 11, III 37 + 24 + 1.9, II 47 + 29 + 0, I 59 + 0 + 0 | 3.68 | 1,689 gp | 168 gp | 99 % |
| 16 | 2,330 gp | VI 0 + 0 + 3.6, V 2.6 + 2.5 + 13, IV 21 + 16 + 9.2, III 43 + 27 + 2.9, II 51 + 31 + 0, I 59 + 0 + 0 | 4.10 | 2,356 gp | 228 gp | 101 % |
| 17 | 3,146 gp | VI 0 + 0 + 7.6, V 6 + 5.5 + 12, IV 26 + 18 + 7.6, III 46 + 27 + 0.7, II 47 + 29 + 0, I 48 + 0 + 0 | 4.02 | 3,201 gp | 308 gp | 101 % |
| 18 | 4,248 gp | VII 0 + 0 + 0.4, VI 0.6 + 0.3 + 11, V 12 + 9.1 + 10, IV 34 + 21 + 3.3, III 42 + 25 + 0.9, II 40 + 24 + 0, I 35 + 0 + 0 | 3.69 | 4,110 gp | 435 gp | 97 % |
| 19 | 5,736 gp | VII 0 + 0 + 2.1, VI 1.6 + 1.5 + 12, V 16 + 12 + 11, IV 37 + 24 + 2, III 46 + 27 + 0, II 39 + 21 + 0, I 29 + 0 + 0 | 3.86 | 5,591 gp | 628 gp | 98 % |
| 20 | 7,745 gp | VII 0 + 0 + 5, VI 3.7 + 3.7 + 12, V 20 + 15 + 10, IV 42 + 27 + 3.1, III 51 + 28 + 0, II 35 + 21 + 0, I 27 + 0 + 0 | 4.15 | 7,568 gp | 783 gp | 98 % |
| 21 | 10,062 gp | VII 0 + 0 + 8.6, VI 7.6 + 6.7 + 11, V 27 + 19 + 6.2, IV 40 + 25 + 0.8, III 43 + 25 + 0, II 28 + 16 + 0, I 16 + 0 + 0 | 3.72 | 9,953 gp | 1,060 gp | 99 % |
| 22 | 12,578 gp | VIII 0 + 0 + 0.5, VII 0.4 + 0.4 + 11, VI 12 + 10 + 10, V 31 + 20 + 3.5, IV 41 + 24 + 1.1, III 40 + 23 + 0, II 21 + 13 + 0, I 9.2 + 0 + 0 | 3.50 | 12,286 gp | 1,454 gp | 97 % |
| 23 | 15,722 gp | VIII 0 + 0 + 1.5, VII 1.3 + 1 + 12, VI 14 + 10 + 10, V 33 + 22 + 4, IV 47 + 28 + 1.1, III 43 + 23 + 0, II 21 + 12 + 0, I 9.4 + 0 + 0 | 3.88 | 15,420 gp | 1,825 gp | 99 % |
| 24 | 19,653 gp | VIII 0 + 0 + 3.3, VII 2.5 + 2.9 + 12, VI 19 + 14 + 8.7, V 37 + 23 + 2.5, IV 43 + 25 + 0, III 35 + 20 + 0, II 16 + 8.3 + 0, I 5.4 + 0 + 0 | 3.62 | 19,607 gp | 2,291 gp | 100 % |
| 25 | 24,566 gp | VIII 0 + 0 + 5.4, VII 5.6 + 5 + 12, VI 25 + 16 + 7, V 39 + 23 + 0.7, IV 37 + 21 + 0, III 26 + 14 + 0, II 10 + 5.5 + 0, I 1.6 + 0 + 0 | 3.21 | 24,332 gp | 2,788 gp | 100 % |
| 26 | 30,708 gp | VIII 0 + 0 + 7.6, VII 8.4 + 7.4 + 12, VI 28 + 18 + 5.7, V 40 + 24 + 0.8, IV 43 + 24 + 0, III 27 + 16 + 0, II 9 + 5.1 + 0, I 1.8 + 0 + 0 | 3.57 | 29,879 gp | 3,328 gp | 97 % |
| 27 | 38,385 gp | VIII 0 + 0 + 11, VII 13 + 10 + 10, VI 34 + 21 + 3, V 42 + 24 + 1, IV 39 + 23 + 0, III 20 + 12 + 0, II 5.7 + 3.3 + 0, I 1.8 + 0 + 0 | 3.51 | 38,482 gp | 3,650 gp | 101 % |
| 28 | 47,981 gp | VIII 0 + 0 + 14, VII 19 + 14 + 9.5, VI 41 + 25 + 2.3, V 44 + 25 + 0, IV 37 + 20 + 0, III 14 + 7.3 + 0, II 2.3 + 1.4 + 0 | 3.47 | 48,829 gp | 3,816 gp | 102 % |
| 29 | 59,976 gp | VIII 1.6 + 1.5 + 14, VII 23 + 16 + 8.8, VI 44 + 25 + 2.4, V 45 + 27 + 0, IV 39 + 21 + 0, III 17 + 9.3 + 0, II 3.4 + 1.9 + 0 | 3.87 | 56,536 gp | 4,591 gp | 95 % |
| 30 | 74,970 gp | VIII 3.7 + 3.7 + 16, VII 29 + 20 + 7.5, VI 44 + 26 + 0.6, V 41 + 22 + 0, IV 29 + 16 + 0, III 10 + 5.1 + 0, II 0.9 + 0.5 + 0 | 3.54 | 67,860 gp | 5,559 gp | 90 % |

### Solo (22.5 %), High (lucky find ×3)

| CR | Body worth | Levels | Essences per body | Essence worth | Coins left | Share |
|---|---|---|---|---|---|---|
| 0 | 5 gp | I 0 + 0 + 8.3 | 0.08 | 3 gp | 4 gp | 65 % |
| 1/8 | 5 gp | I 0 + 0 + 8.1 | 0.08 | 3 gp | 4 gp | 61 % |
| 1/4 | 5 gp | I 0 + 0 + 8.9 | 0.09 | 4 gp | 5 gp | 70 % |
| 1/2 | 6 gp | I 0 + 0 + 10 | 0.10 | 4 gp | 5 gp | 66 % |
| 1 | 7 gp | II 0 + 0 + 0.4, I 0.5 + 0 + 12 | 0.13 | 5 gp | 6 gp | 70 % |
| 2 | 11 gp | II 0 + 0 + 2.2, I 3.3 + 0 + 12 | 0.17 | 8 gp | 8 gp | 74 % |
| 3 | 16 gp | II 0 + 0 + 5.2, I 6.3 + 0 + 11 | 0.22 | 12 gp | 12 gp | 75 % |
| 4 | 23 gp | II 0 + 0 + 10, I 13 + 0 + 9 | 0.33 | 18 gp | 17 gp | 80 % |
| 5 | 34 gp | II 0 + 0 + 15, I 25 + 0 + 8 | 0.55 | 31 gp | 22 gp | 91 % |
| 6 | 50 gp | III 0 + 0 + 0.5, II 0.4 + 0.4 + 22, I 39 + 0 + 4.7 | 0.82 | 54 gp | 24 gp | 107 % |
| 7 | 74 gp | III 0 + 0 + 4.9, II 2.8 + 2.5 + 20, I 45 + 0 + 3.5 | 1.03 | 82 gp | 28 gp | 111 % |
| 8 | 111 gp | III 0 + 0 + 10, II 5.8 + 6 + 20, I 58 + 0 + 2 | 1.44 | 127 gp | 30 gp | 114 % |
| 9 | 168 gp | IV 0 + 0 + 0.6, III 0.4 + 0.2 + 17, II 12 + 12 + 18, I 69 + 0 + 0.6 | 1.91 | 197 gp | 33 gp | 118 % |
| 10 | 255 gp | IV 0 + 0 + 5, III 2.6 + 1.9 + 19, II 20 + 17 + 15, I 77 + 0 + 0 | 2.34 | 309 gp | 37 gp | 121 % |
| 11 | 388 gp | IV 0 + 0 + 12, III 7.4 + 6.4 + 17, II 30 + 21 + 9.3, I 73 + 0 + 0 | 2.64 | 450 gp | 47 gp | 118 % |
| 12 | 588 gp | V 0 + 0 + 2.2, IV 1.2 + 1.1 + 17, III 15 + 12 + 14, II 37 + 25 + 3.1, I 67 + 0 + 0 | 2.92 | 690 gp | 61 gp | 117 % |
| 13 | 893 gp | V 0 + 0 + 8.5, IV 5.5 + 4.3 + 16, III 23 + 15 + 10, II 39 + 27 + 0.9, I 61 + 0 + 0 | 3.08 | 1,061 gp | 92 gp | 117 % |
| 14 | 1,278 gp | V 0 + 0 + 14, IV 8 + 6.5 + 17, III 30 + 20 + 9.2, II 47 + 31 + 1.3, I 72 + 0 + 0 | 3.88 | 1,507 gp | 110 gp | 119 % |
| 15 | 1,726 gp | VI 0 + 0 + 2.3, V 1 + 1 + 17, IV 13 + 10 + 15, III 36 + 23 + 3.1, II 47 + 28 + 0, I 59 + 0 + 0 | 3.67 | 2,071 gp | 165 gp | 119 % |
| 16 | 2,330 gp | VI 0 + 0 + 4.8, V 2.4 + 2.1 + 18, IV 19 + 15 + 12, III 41 + 26 + 4, II 50 + 31 + 0, I 59 + 0 + 0 | 4.11 | 2,716 gp | 200 gp | 117 % |
| 17 | 3,146 gp | VI 0 + 0 + 10, V 5.4 + 4.8 + 17, IV 25 + 17 + 10, III 46 + 26 + 1, II 47 + 28 + 0, I 48 + 0 + 0 | 4.06 | 3,679 gp | 288 gp | 117 % |
| 18 | 4,248 gp | VII 0 + 0 + 0.7, VI 0.3 + 0.3 + 16, V 10 + 8.4 + 15, IV 31 + 20 + 4.7, III 40 + 24 + 1.6, II 39 + 24 + 0, I 35 + 0 + 0 | 3.66 | 4,950 gp | 424 gp | 118 % |
| 19 | 5,736 gp | VII 0 + 0 + 3, VI 1.4 + 1.2 + 17, V 14 + 11 + 14, IV 36 + 23 + 3.2, III 45 + 26 + 0, II 39 + 23 + 0, I 29 + 0 + 0 | 3.90 | 6,620 gp | 594 gp | 116 % |
| 20 | 7,745 gp | VII 0 + 0 + 7, VI 3.1 + 3.1 + 16, V 18 + 14 + 14, IV 41 + 26 + 4.1, III 51 + 28 + 0, II 35 + 20 + 0, I 26 + 0 + 0 | 4.17 | 8,860 gp | 750 gp | 115 % |
| 21 | 10,062 gp | VII 0 + 0 + 12, VI 7.3 + 6.6 + 15, V 26 + 17 + 7.4, IV 39 + 25 + 1.3, III 42 + 24 + 0, II 28 + 16 + 0, I 15 + 0 + 0 | 3.72 | 11,179 gp | 1,004 gp | 111 % |
| 22 | 12,578 gp | VIII 0 + 0 + 0.5, VII 0.3 + 0.3 + 16, VI 11 + 8.9 + 14, V 29 + 18 + 4.4, IV 39 + 24 + 1.2, III 40 + 24 + 0, II 22 + 13 + 0, I 8.7 + 0 + 0 | 3.51 | 14,813 gp | 1,394 gp | 117 % |
| 23 | 15,722 gp | VIII 0 + 0 + 2, VII 1.1 + 0.9 + 17, VI 13 + 10 + 14, V 31 + 21 + 5.1, IV 45 + 27 + 1.4, III 43 + 25 + 0, II 20 + 12 + 0, I 8.9 + 0 + 0 | 3.83 | 17,830 gp | 1,735 gp | 114 % |
| 24 | 19,653 gp | VIII 0 + 0 + 4, VII 2.3 + 2.5 + 17, VI 18 + 13 + 12, V 35 + 23 + 3.5, IV 43 + 26 + 0, III 36 + 20 + 0, II 16 + 8.9 + 0, I 5.5 + 0 + 0 | 3.64 | 22,361 gp | 2,162 gp | 115 % |
| 25 | 24,566 gp | VIII 0 + 0 + 7, VII 5.2 + 4.6 + 16, VI 23 + 16 + 9, V 36 + 23 + 0.7, IV 37 + 21 + 0, III 25 + 13 + 0, II 9.2 + 5.1 + 0, I 1.4 + 0 + 0 | 3.19 | 27,854 gp | 2,778 gp | 112 % |
| 26 | 30,708 gp | VIII 0 + 0 + 11, VII 7.2 + 6.7 + 16, VI 26 + 18 + 7.9, V 39 + 24 + 1.1, IV 42 + 24 + 0, III 27 + 15 + 0, II 9.3 + 5.3 + 0, I 1.8 + 0 + 0 | 3.57 | 35,737 gp | 3,323 gp | 116 % |
| 27 | 38,385 gp | VIII 0 + 0 + 16, VII 11 + 10 + 14, VI 32 + 20 + 4.5, V 39 + 23 + 1.4, IV 39 + 22 + 0, III 21 + 12 + 0, II 5.8 + 3.2 + 0, I 2.1 + 0 + 0 | 3.50 | 45,650 gp | 3,654 gp | 120 % |
| 28 | 47,981 gp | VIII 0 + 0 + 21, VII 18 + 14 + 14, VI 39 + 23 + 2.9, V 43 + 24 + 0, IV 36 + 20 + 0, III 13 + 7.3 + 0, II 2.3 + 1.1 + 0 | 3.46 | 58,119 gp | 3,675 gp | 121 % |
| 29 | 59,976 gp | VIII 1.5 + 1.7 + 20, VII 21 + 16 + 13, VI 40 + 24 + 3.7, V 44 + 26 + 0, IV 38 + 21 + 0, III 18 + 10 + 0, II 3.7 + 1.9 + 0 | 3.85 | 64,937 gp | 4,349 gp | 109 % |
| 30 | 74,970 gp | VIII 3.6 + 3.3 + 21, VII 27 + 19 + 10, VI 43 + 26 + 0.9, V 40 + 23 + 0, IV 30 + 16 + 0, III 10 + 5.2 + 0, II 1 + 0.7 + 0 | 3.58 | 75,286 gp | 5,460 gp | 101 % |

## Trophies

A trophy drops from a body as a plain thing at Beaver's Looting's price. When it first lands in an inventory it is
rolled once: some are **magical**, and only those go into a socket. A power has a price of its own, by what it does,
on top of the plain trophy's; the more the body is worth, the likelier it is magical.

- **Flaws first:** 20 % for a flaw; with one, 20 % for another while one more fits (a flaw needs twice its levels: a
  level I trophy has none, II–III one level, IV–V two …). Never one against its own power (no vulnerability to what
  it protects against or deals, no disadvantage on what it gives advantage on), never narrow. Each flaw level takes a
  level off the power's price.
- **Then magic:** base × the trophy value of the body's CR (Beaver's Looting's price of a trophy of that CR, not
  doubled for legendary) / the power's price after its flaws, at most 100 %. Base: 15 % for a monster met
  in a group, 30 % for one met alone (*solo*: legendary actions or resistance, a lair, or the only one of its
  kind in the fight; *Met* is how the monster is usually met, used when the trophy doesn't say).
- **The setting "Magical trophies":** for the chance only, the power's price counts in full (low), half (normal), a
  quarter (high). Nothing is magical for sure at Normal (this file isn't written if anything is).
- **CR 1 or less:** the power is weak, level I, 5–20 gp.
- **Where it goes:** a weapon trophy into a weapon, an armor trophy into armor or a shield, a worn-gear trophy into
  any item with sockets.
- **Monsters:** the SRD's by Beaver's Looting's names. *Looting* marks the CR Looting gives the trophy's own monster
  (not in the SRD); *?* a monster outside the SRD whose CR isn't known here.

*Plain trophy:* Looting's price of the plain trophy from that monster (doubled for a legendary one). *Power:* its
level and price, then its price with one flaw level. Each chance cell: magical in all, then *unflawed + flawed*.

| Trophy | What it does | Met | Power | Price of the power (one flaw level) | Monster | CR | Plain trophy | Low | Normal | High |
|---|---|---|---|---|---|---|---|---|---|---|
| **Cranium Rat Brain** (gear) | Telepathy 10 feet, only with a creature you touch. | group | I | 15 gp (no flaw) | Cranium Rat | 0 *(Looting)* | 5 gp | 5.0 % | 10.0 % | 20 % |
| **Glow Gland** (gear) | Light at will: the gland glows, you can cover it. | group | I | 10 gp (no flaw) | Giant Fire Beetle | 0 | 5 gp | 7.5 % | 15 % | 30 % |
| **Shrieker Cap** (gear) | Alarm once a day: the cap shrieks when any creature (allies too) comes within 10 feet of you. | group | I | 15 gp (no flaw) | Shrieker Fungus | 0 | 5 gp | 5.0 % | 10.0 % | 20 % |
| **Slaad Tongue** (gear) | Chaos Reroll once a day: when you roll a 1 on a d20 Test, reroll it. | group | III | 630 gp (210 gp) | Slaad Tadpole | 1/8 | 5 gp | 0.2 % *(<0.1 % + <0.1 %)* | 0.3 % *(0.2 % + 0.1 %)* | 0.7 % *(0.4 % + 0.3 %)* |
|  | | | |  | Red Slaad | 5 *(your game)* | 150 gp | 5.0 % *(2.9 % + 2.1 %)* | 10 % *(5.7 % + 4.3 %)* | 20 % *(11 % + 8.6 %)* |
|  | | | |  | Blue Slaad | 7 *(your game)* | 250 gp | 8.3 % *(4.8 % + 3.6 %)* | 17 % *(9.5 % + 7.2 %)* | 33 % *(19 % + 14 %)* |
|  | | | |  | a slaad of CR 8 | 8 *(your game)* | 300 gp | 10 % *(5.7 % + 4.3 %)* | 20 % *(11 % + 8.6 %)* | 40 % *(23 % + 17 %)* |
| **Stirge Proboscis** (weapon) | Blood Drain once a day on a hit: you regain 1 hit point. | group | I | 10 gp (no flaw) | Stirge | 1/8 | 5 gp | 7.5 % | 15 % | 30 % |
| **Blink Dog Tuft** (gear) | Blink once a day: as part of your movement you teleport 5 feet to a space you can see (through bars, past a creature, out of a grapple). | group | I | 15 gp (no flaw) | Blink Dog | 1/4 | 10 gp | 10.0 % | 20 % | 40 % |
| **Cockatrice Beak** (gear) | Stiffening Peck once a day: a creature you touch makes a Constitution save (DC 11) or its speed is 10 feet lower until the start of your next turn. | group | I | 10 gp (no flaw) | Cockatrice | 1/2 | 15 gp | 23 % | 45 % | 90 % |
| **Rust Monster Antenna** (weapon) | Corrode once a day on a hit: the target's nonmagical metal armor or shield gets −1 AC for 1d4 + 1 rounds. | group | I | 10 gp (no flaw) | Rust Monster | 1/2 | 15 gp | 23 % | 45 % | 90 % |
| **Darkness Sac** (gear) | Darkness Puff once a day: nonmagical darkness 5 feet around you until the start of your next turn (darkvision sees through it). | group | I | 15 gp (no flaw) | Darkmantle | 1/2 | 15 gp | 15 % | 30 % | 60 % |
| **Dryad Blossom** (gear) | Druidcraft at will. | group | I | 20 gp (no flaw) | Dryad | 1 | 25 gp | 19 % | 38 % | 75 % |
| **Giant Strider Fire Plume** (armor) | Fire Shrug once a day: as a reaction the fire damage you take is reduced by 1d4. | group | I | 15 gp (no flaw) | Giant Strider | 1 *(Looting)* | 25 gp | 25 % | 50 % | 100 % |
| **Imp Stinger** (armor) | Vanish once a day: as a reaction when you are hit you turn invisible until the start of your next turn. | group | I | 20 gp (no flaw) | Imp | 1 | 25 gp | 19 % | 38 % | 75 % |
| **Harpy Song Feather** (gear) | Siren Song: advantage on one Performance check a day. | group | I | 20 gp (no flaw) | Harpy | 1 | 25 gp | 19 % | 38 % | 75 % |
| **Faerie Dragon Scale** (gear) | Euphoria Breath once a day: one creature within 5 feet makes a Wisdom save (DC 11). | group | I | 15 gp (no flaw) | Faerie Dragon | 1 *(Looting)* | 25 gp | 25 % | 50 % | 100 % |
| **Nothic's Weeping Eye** (gear) | Detect Magic once a day; advantage on one Insight check a day. | group | II | 200 gp (55 gp) | Nothic | 2 | 50 gp | 5.8 % *(3.0 % + 2.8 %)* | 12 % *(6.0 % + 5.6 %)* | 23 % *(12 % + 11 %)* |
| **Babbling Tongue** (gear) | Gibbering once a day: creatures within 10 feet that hear you make a Wisdom save (DC 11). | group | II | 160 gp (35 gp) | Gibbering Mouther | 2 | 50 gp | 8.1 % *(3.7 % + 4.3 %)* | 16 % *(7.5 % + 8.7 %)* | 32 % *(15 % + 17 %)* |
| **Mimic Adhesive** (weapon) | Sticky once a day on a hit: Strength save (DC 11). You can't drop this weapon unwillingly. | solo | I | 60 gp (no flaw) | Mimic | 2 | 50 gp | 25 % | 50 % | 100 % |
| **Pegasus Feather** (gear) | Feather Fall once a day. | group | I | 70 gp (no flaw) | Pegasus | 2 | 50 gp | 11 % | 21 % | 43 % |
| **Sea Hag's Eye** (gear) | Horrific Glare once a day: a creature within 30 feet makes a Wisdom save (DC 11). | group | II | 160 gp (35 gp) | Sea Hag | 2 | 50 gp | 8.1 % *(3.7 % + 4.4 %)* | 16 % *(7.5 % + 8.8 %)* | 32 % *(15 % + 18 %)* |
| **Captured Wisp Light** (gear) | Light and Dancing Lights at will. | group | I | 45 gp (no flaw) | Will-O'-Wisp | 2 *(Looting)* | 50 gp | 17 % | 33 % | 67 % |
| **Cube Jelly** (armor) | Slippery once a day: as a reaction you escape a grapple or being engulfed. | solo | I | 55 gp (no flaw) | Gelatinous Cube | 2 | 50 gp | 27 % | 55 % | 100 % |
| **Gargoyle Heartstone** (armor) | Stone Skin once a day: as a reaction you have resistance to the bludgeoning, piercing or slashing damage of one hit. | group | II | 180 gp (45 gp) | Gargoyle | 2 | 50 gp | 6.7 % *(3.3 % + 3.4 %)* | 13 % *(6.6 % + 6.8 %)* | 27 % *(13 % + 14 %)* |
| **Griffon Feather** (weapon) | Fletching: the long range of this weapon is 30 feet longer. | group | I | 35 gp (no flaw) | Hippogriff | 1 | 25 gp | 11 % | 21 % | 43 % |
|  | | | |  | Griffon | 2 | 50 gp | 21 % | 43 % | 86 % |
| **Paralytic Tentacle** (weapon) | Paralytic Tentacle once a day on a hit: Constitution save (DC 11). | group | II | 180 gp (45 gp) | Carrion Crawler | 2 | 50 gp | 6.7 % *(3.3 % + 3.4 %)* | 13 % *(6.6 % + 6.8 %)* | 27 % *(13 % + 14 %)* |
| **Shadow Mastiff Hide** (armor) | Shadow Blend once a day: in dim light or darkness you become invisible as a bonus action, until you move or attack. | group | II | 180 gp (45 gp) | Shadow Mastiff | 2 *(Looting)* | 50 gp | 6.7 % *(3.3 % + 3.4 %)* | 13 % *(6.6 % + 6.8 %)* | 27 % *(13 % + 14 %)* |
| **Meenlock Fear Gland** (gear) | Fear Aura once a day: creatures within 10 feet make a Wisdom save (DC 11). | group | II | 160 gp (35 gp) | Meenlock | 2 *(Looting)* | 50 gp | 8.1 % *(3.7 % + 4.4 %)* | 16 % *(7.5 % + 8.7 %)* | 32 % *(15 % + 17 %)* |
| **Devourer Brain** (gear) | Devour Intellect once a day: a creature within 10 feet makes an Intelligence save (DC 11), 2d10 psychic damage. | group | II | 160 gp (35 gp) | Intellect Devourer | 2 *(Looting)* | 50 gp | 8.0 % *(3.7 % + 4.3 %)* | 16 % *(7.5 % + 8.6 %)* | 32 % *(15 % + 17 %)* |
| **Peryton Feather** (weapon) | Dive once a day: a ranged hit after you moved 20 feet in a straight line deals 2d6 extra piercing damage. | group | I | 60 gp (no flaw) | Peryton | 2 *(Looting)* | 50 gp | 12 % | 25 % | 50 % |
| **Basilisk Eye** (weapon) | Petrifying Gaze once a day after a critical hit: the target makes a Constitution save (DC 11). | solo | I | 60 gp (no flaw) | Basilisk | 3 | 75 gp | 38 % | 75 % | 100 % |
| **Owlbear Feather** (gear) | Advantage on one Athletics check a day (the owlbear's hug). | solo | II | 140 gp (25 gp) | Owlbear | 3 | 75 gp | 30 % *(13 % + 17 %)* | 45 % *(26 % + 19 %)* | 71 % *(52 % + 19 %)* |
| **Phase Silk** (armor) | Ethereal Jaunt once a day: as a bonus action you step into the Ethereal Plane until the start of your next turn. | group | II | 220 gp (60 gp) | Phase Spider | 3 | 75 gp | 7.7 % *(4.1 % + 3.6 %)* | 15 % *(8.3 % + 7.2 %)* | 31 % *(17 % + 14 %)* |
| **Hell Hound Tongue** (gear) | Fire Breath once a day: a 15-foot cone, Dexterity save (DC 11), 3d6 fire damage, half on a success. | group | II | 160 gp (35 gp) | Hell Hound | 3 | 75 gp | 12 % *(5.7 % + 6.1 %)* | 24 % *(11 % + 12 %)* | 42 % *(23 % + 19 %)* |
| **Hag's Gnarled Finger** (gear) | Bane once a day (save DC 11); Minor Illusion at will. | group | II | 180 gp (45 gp) | Green Hag | 3 | 75 gp | 10 % *(5.0 % + 5.1 %)* | 20 % *(9.9 % + 10 %)* | 40 % *(20 % + 21 %)* |
| **Manticore Tail Spike** (weapon) | Spike Volley once a day: three ranged attacks (100 feet) as one action, 1d6 piercing each. | solo | II | 140 gp (25 gp) | Manticore | 3 | 75 gp | 31 % *(13 % + 18 %)* | 46 % *(26 % + 21 %)* | 72 % *(51 % + 21 %)* |
| **Doppelganger Skin** (gear) | Disguise Self once a day. | group | I | 80 gp (no flaw) | Doppelganger | 3 | 75 gp | 14 % | 28 % | 56 % |
| **Winter Wolf Frost Fang** (weapon) | Frozen Ground once a day on a hit: Strength save (DC 11). | group | I | 60 gp (no flaw) | Winter Wolf | 3 | 75 gp | 19 % | 38 % | 75 % |
| **Lycanthrope Pelt** (armor) | Wolf Hide once a day: as a reaction you halve the bludgeoning, piercing or slashing damage of a nonmagical, nonsilvered weapon. | group | I | 80 gp (no flaw) | Wererat | 2 | 50 gp | 9.4 % | 19 % | 38 % |
|  | | | |  | Werewolf | 3 | 75 gp | 14 % | 28 % | 56 % |
|  | | | |  | Wereboar | 4 | 100 gp | 19 % | 38 % | 75 % |
|  | | | |  | Weretiger | 4 | 100 gp | 19 % | 38 % | 75 % |
|  | | | |  | Werebear | 5 | 150 gp | 28 % | 56 % | 100 % |
| **Cave Fisher Filament** (weapon) | Tether once a day on a thrown or ranged hit: Strength save (DC 11). | group | I | 60 gp (no flaw) | Cave Fisher | 3 *(Looting)* | 75 gp | 19 % | 38 % | 75 % |
| **Redcap's Cap** (weapon) | Bloodthirsty once a day: after a hit, make one more attack with this weapon. | group | II | 220 gp (60 gp) | Redcap | 3 *(Looting)* | 75 gp | 7.7 % *(4.1 % + 3.6 %)* | 15 % *(8.3 % + 7.2 %)* | 31 % *(17 % + 14 %)* |
| **Flail Snail Shell** (armor) | Antimagic Shell once a day: as a reaction, a spell that targets only you fails on a 5 or 6 on a d6. | group | I | 70 gp (no flaw) | Flail Snail | 3 *(Looting)* | 75 gp | 16 % | 32 % | 64 % |
| **Shimmering Hide** (armor) | Displacement once a day: as a reaction a critical hit against you becomes a normal hit. | group | II | 160 gp (35 gp) | Displacer Beast | 3 *(Looting)* | 75 gp | 12 % *(5.7 % + 6.1 %)* | 24 % *(11 % + 12 %)* | 42 % *(23 % + 19 %)* |
| **Horror Hook** (weapon) | Hook once a day on a hit: you pull the target 10 feet toward you (Large or smaller). | group | I | 55 gp (no flaw) | Hook Horror | 3 *(Looting)* | 75 gp | 20 % | 41 % | 82 % |
| **Grell Beak** (weapon) | Grell Poison once a day on a hit: Constitution save (DC 11). | group | II | 180 gp (45 gp) | Grell | 3 *(Looting)* | 75 gp | 9.8 % *(5.1 % + 4.8 %)* | 20 % *(10 % + 9.6 %)* | 39 % *(20 % + 19 %)* |
| **Yeti Claw** (weapon) | Chilling Gaze once a day: a creature within 30 feet makes a Constitution save (DC 11), 2d6 cold damage. | group | I | 70 gp (no flaw) | Yeti | 3 *(Looting)* | 75 gp | 16 % | 32 % | 64 % |
|  | | | |  | Abominable Yeti | ? |  |  |  |  |
| **Couatl Rainbow Feather** (gear) | Truthful Mind once a day: as a reaction you have advantage on a save against being charmed. Shield once a day. | solo | II | 210 gp (55 gp) | Couatl | 4 | 100 gp | 22 % *(12 % + 10 %)* | 42 % *(23 % + 19 %)* | 65 % *(46 % + 19 %)* |
| **Ever-Burning Skull** (gear) | Light at will. Flame Bolt: when you score a critical hit, a fire bolt hits a random enemy within 30 feet of the target, 1d10 fire damage. | group | I | 60 gp (no flaw) | Flameskull | 4 *(Looting)* | 100 gp | 25 % | 50 % | 100 % |
| **Wail in a Bottle** (gear) | Wail once: creatures within 30 feet that hear it make a Constitution save (DC 11); then the wail is spent. | group | III | 420 gp (140 gp) | Banshee | 4 *(Looting)* | 100 gp | 5.0 % *(2.9 % + 2.1 %)* | 9.9 % *(5.8 % + 4.2 %)* | 20 % *(12 % + 8.3 %)* |
| **Bulette Back Plate** (armor) | Deadly Leap once a day: you jump onto creatures, Dexterity save (DC 13), 3d6 bludgeoning damage. | solo | II | 180 gp (45 gp) | Bulette | 5 | 150 gp | 40 % *(20 % + 20 %)* | 60 % *(40 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Troll's Regrowing Hand** (gear) | Regenerate once a day: as a bonus action you regain hit points equal to your Constitution score. | group | II | 180 gp (45 gp) | Troll Limb | 1/2 | 15 gp | 2.0 % *(1.0 % + 1.0 %)* | 4.0 % *(2.0 % + 2.0 %)* | 7.9 % *(4.0 % + 3.9 %)* |
|  | | | |  | Troll | 5 | 150 gp | 20 % *(10 % + 9.8 %)* | 40 % *(20 % + 20 %)* | 60 % *(40 % + 20 %)* |
| **Salamander Fire Gland** (weapon) | Ignite once a day on a hit: the target burns, 2d6 fire damage at the start of each of its turns until it puts the fire out (an action). | group | II | 200 gp (55 gp) | Salamander | 5 | 150 gp | 17 % *(9.0 % + 8.1 %)* | 34 % *(18 % + 16 %)* | 56 % *(36 % + 20 %)* |
| **Hag's Heartstone** (gear) | See Invisibility once a day. Magic can't put you to sleep. | group | II | 240 gp (70 gp) | Night Hag | 5 | 150 gp | 14 % *(7.6 % + 6.2 %)* | 28 % *(15 % + 12 %)* | 50 % *(30 % + 19 %)* |
| **Galvanic Heart** (gear) | Galvanic once a day: as a reaction, lightning damage that hits you heals half of it instead. | group | II | 160 gp (35 gp) | Flesh Golem | 5 | 150 gp | 24 % *(11 % + 12 %)* | 42 % *(23 % + 19 %)* | 65 % *(45 % + 19 %)* |
| **Xorn Gizzard** (gear) | Treasure Sense: Locate Object once a day (precious metals and stones). | solo | II | 160 gp (35 gp) | Xorn | 5 | 150 gp | 43 % *(22 % + 20 %)* | 65 % *(45 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Catoblepas Eye** (gear) | Death Ray once a day: a creature within 30 feet makes a Constitution save (DC 13), 3d8 necrotic damage, half on a success. | solo | II | 200 gp (55 gp) | Catoblepas | 5 *(Looting)* | 150 gp | 34 % *(18 % + 16 %)* | 56 % *(36 % + 19 %)* | 92 % *(73 % + 19 %)* |
| **Shadow Tar** (armor) | Shadow Stealth once a day: in dim light or darkness you hide as a bonus action, with advantage. | group | I | 80 gp (no flaw) | Banderhobb | 5 *(Looting)* | 150 gp | 28 % | 56 % | 100 % |
| **Burrower Mandible** (weapon) | Confusing Gaze once a day: a creature within 30 feet that sees you makes a Wisdom save (DC 13). | solo | II | 220 gp (60 gp) | Umber Hulk | 5 *(Looting)* | 150 gp | 31 % *(17 % + 14 %)* | 52 % *(33 % + 19 %)* | 85 % *(66 % + 19 %)* |
| **Kyuss Worm** (weapon) | Kyuss Worm once a day on a hit: Constitution save (DC 13). | group | II | 200 gp (55 gp) | Spawn Of Kyuss | 5 *(Looting)* | 150 gp | 17 % *(8.9 % + 8.4 %)* | 35 % *(18 % + 17 %)* | 56 % *(36 % + 20 %)* |
|  | | | |  | Rot Grub | ? |  |  |  |  |
| **Memory Gel** (gear) | Eat Memories once a day: a creature you hit makes an Intelligence save (DC 13). | group | II | 160 gp (35 gp) | Oblex | 5 *(Looting)* | 150 gp | 24 % *(11 % + 13 %)* | 43 % *(22 % + 20 %)* | 65 % *(45 % + 20 %)* |
| **Gorgon Breath Sac** (gear) | Petrifying Breath once a day: a 30-foot cone, Constitution save (DC 13). | solo | III | 500 gp (170 gp) | Gorgon | 5 | 150 gp | 12 % *(7.3 % + 5.1 %)* | 25 % *(15 % + 10 %)* | 48 % *(29 % + 19 %)* |
| **Unicorn Horn** (gear) | Lay on Hands once a day: you heal 2d8 hit points and end the poisoned condition. | solo | II | 180 gp (45 gp) | Unicorn | 5 | 300 gp | 40 % *(20 % + 20 %)* | 60 % *(40 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Medusa's Serpent Lock** (gear) | Immune to the petrified condition. | solo | III | 420 gp (140 gp) | Medusa | 6 | 200 gp | 20 % *(11 % + 8.9 %)* | 40 % *(23 % + 18 %)* | 66 % *(45 % + 21 %)* |
| **Wyvern Stinger** (weapon) | Wyvern Venom once a day on a hit: Constitution save (DC 13), 3d6 poison damage, half on a success. | solo | II | 200 gp (55 gp) | Wyvern | 6 | 200 gp | 45 % *(24 % + 21 %)* | 68 % *(47 % + 21 %)* | 100 % *(79 % + 21 %)* |
| **Unseen Essence** (gear) | Invisibility once a day. | solo | III | 480 gp (160 gp) | Invisible Stalker | 6 | 200 gp | 18 % *(9.9 % + 7.9 %)* | 36 % *(20 % + 16 %)* | 61 % *(39 % + 21 %)* |
| **Gazer Eye** (gear) | Eye Ray once a day: a creature within 60 feet makes a save (DC 13); the ray dazes, frightens, freezes (2d8 cold) or pushes 30 feet. | group | II | 200 gp (55 gp) | Gazer | 6 *(Looting)* | 200 gp | 23 % *(12 % + 11 %)* | 45 % *(24 % + 21 %)* | 68 % *(47 % + 21 %)* |
|  | | | |  | Gauth | ? |  |  |  |  |
|  | | | |  | Spectator | ? |  |  |  |  |
| **Bodak Eye** (gear) | Death Gaze once a day: a creature within 30 feet that sees you makes a Constitution save (DC 13), 3d10 psychic damage. | group | II | 220 gp (60 gp) | Bodak | 6 *(Looting)* | 200 gp | 21 % *(11 % + 10 %)* | 43 % *(22 % + 21 %)* | 64 % *(43 % + 21 %)* |
| **Annis Iron Claw** (weapon) | Crushing Hug once a day on a hit: Strength save (DC 13), 2d10 bludgeoning damage. | group | II | 200 gp (55 gp) | Annis Hag | 6 *(Looting)* | 200 gp | 23 % *(12 % + 11 %)* | 44 % *(24 % + 20 %)* | 68 % *(48 % + 20 %)* |
| **Cyclops Eye** (gear) | Augury once a day. | group | II | 220 gp (60 gp) | Cyclops | 6 *(Looting)* | 200 gp | 21 % *(11 % + 9.5 %)* | 41 % *(22 % + 19 %)* | 63 % *(44 % + 19 %)* |
| **Graystaff Splinter** (gear) | Levitate once a day. | group | II | 240 gp (70 gp) | Bheur Hag | 7 *(Looting)* | 250 gp | 23 % *(13 % + 11 %)* | 45 % *(25 % + 20 %)* | 70 % *(50 % + 20 %)* |
| **Korred Hair** (gear) | Entangling Hair once a day: a creature within 20 feet makes a Strength save (DC 13). | group | II | 180 gp (45 gp) | Korred | 7 *(Looting)* | 250 gp | 33 % *(17 % + 17 %)* | 53 % *(33 % + 20 %)* | 87 % *(67 % + 20 %)* |
| **Cloaker Wing Membrane** (armor) | Shadow Cloak once a day: as a reaction, attacks against you have disadvantage until your next turn. | solo | II | 240 gp (70 gp) | Cloaker | 8 | 300 gp | 50 % *(30 % + 20 %)* | 80 % *(60 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Hydra Blood** (gear) | Regrow once a day: as a reaction you drop to 1 hit point instead of 0 (a new head grows). | solo | III | 540 gp (180 gp) | Hydra | 8 | 300 gp | 23 % *(13 % + 9.7 %)* | 46 % *(27 % + 19 %)* | 73 % *(54 % + 19 %)* |
| **Corpse Flower Bloom** (gear) | Raise Corpse once a day: a humanoid corpse within 10 feet rises as a zombie that fights for you for 1 minute. | solo | II | 220 gp (60 gp) | Corpse Flower | 8 *(Looting)* | 300 gp | 52 % *(33 % + 18 %)* | 85 % *(67 % + 18 %)* | 100 % *(82 % + 18 %)* |
| **Treant Heartwood** (weapon) | Animate Tree once a day: a tree within 60 feet fights for you for 1 minute. | solo | III | 720 gp (240 gp) | Treant | 9 | 400 gp | 23 % *(13 % + 9.7 %)* | 46 % *(27 % + 19 %)* | 73 % *(54 % + 19 %)* |
| **Living Clay** (armor) | Acid Absorption once a day: as a reaction the acid damage you take heals you instead. Damage can't reduce your hit point maximum. | solo | III | 800 gp (270 gp) | Clay Golem | 9 | 400 gp | 21 % *(12 % + 8.9 %)* | 42 % *(24 % + 18 %)* | 68 % *(48 % + 20 %)* |
| **Mind Tentacle** (gear) | Mind Blast once a day: a 30-foot cone, Intelligence save (DC 15), 3d8 psychic damage. | solo | III | 540 gp (180 gp) | Ulitharid | 9 *(Looting)* | 400 gp | 31 % *(18 % + 13 %)* | 55 % *(36 % + 20 %)* | 91 % *(71 % + 20 %)* |
|  | | | |  | Mind Flayer | ? |  |  |  |  |
|  | | | |  | Alhoon | ? |  |  |  |  |
|  | | | |  | Illithid | ? |  |  |  |  |
| **Frost Gland** (weapon) | Frost Bite once a day on a hit: 2d6 extra cold damage, and the target's speed is halved until the start of your next turn. | group | II | 220 gp (60 gp) | Frost Salamander | 9 *(Looting)* | 400 gp | 42 % *(22 % + 20 %)* | 64 % *(44 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Golem Rune Stone** (weapon) | Slow once a day on a hit: the target makes a Wisdom save (DC 15). | solo | III | 660 gp (220 gp) | Stone Golem | 10 | 500 gp | 32 % *(18 % + 14 %)* | 56 % *(36 % + 20 %)* | 93 % *(73 % + 20 %)* |
| **Angel Tear** (gear) | Raise Dead once, without the diamond: then the tear is dim. | group | IV | 2,400 gp (810 gp) | Deva | 10 | 500 gp | 5.2 % *(2.5 % + 2.7 %)* | 10 % *(5.1 % + 5.4 %)* | 20 % *(10 % + 10 %)* |
|  | | | |  | Planetar | 16 | 2,500 gp | 24 % *(13 % + 12 %)* | 43 % *(25 % + 18 %)* | 70 % *(51 % + 19 %)* |
|  | | | |  | Solar | 21 | 7,500 gp | 57 % *(38 % + 19 %)* | 95 % *(76 % + 19 %)* | 100 % *(81 % + 19 %)* |
| **Froghemoth Tongue** (gear) | Tongue once a day: a creature within 20 feet makes a Strength save (DC 15) or is pulled next to you and restrained until the start of your next turn. | solo | IV | 1,100 gp (370 gp) | Froghemoth | 10 *(Looting)* | 500 gp | 22 % *(11 % + 11 %)* | 39 % *(22 % + 17 %)* | 64 % *(44 % + 20 %)* |
| **Death Kiss Tentacle** (weapon) | Its reach is at least 10 feet. Blood Drain once a day on a hit: 2d6 extra lightning damage, you regain half of it. | solo | III | 540 gp (180 gp) | Death Kiss | 10 *(Looting)* | 500 gp | 39 % *(22 % + 16 %)* | 64 % *(45 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Seasonal Blossom** (gear) | Fey Step once a day: Misty Step. With the season's rider: spring charms, summer burns, autumn calms, winter frightens. | group | II | 220 gp (60 gp) | Eladrin | 10 *(Looting)* | 500 gp | 47 % *(27 % + 20 %)* | 75 % *(55 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Remorhaz Heat Plate** (armor) | Heated Body once a day for 1 minute: a creature that hits you with a melee attack takes 2d6 fire damage. | solo | III | 660 gp (220 gp) | Remorhaz | 11 | 750 gp | 47 % *(28 % + 19 %)* | 74 % *(55 % + 19 %)* | 100 % *(81 % + 19 %)* |
| **Roc Feather** (gear) | Fly once a day. | solo | IV | 1,300 gp (420 gp) | Roc | 11 | 750 gp | 27 % *(14 % + 13 %)* | 47 % *(28 % + 20 %)* | 75 % *(56 % + 20 %)* |
| **Bottled Breeze** (gear) | Whirlwind once a day: a creature within 30 feet makes a Strength save (DC 15). | solo | III | 540 gp (180 gp) | Djinni | 11 | 750 gp | 53 % *(33 % + 20 %)* | 87 % *(67 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Brass Ember** (armor) | Brass Skin once a day: as a reaction you halve the fire damage you take. Heat Metal once a day. | solo | III | 600 gp (200 gp) | Efreeti | 11 | 750 gp | 50 % *(30 % + 20 %)* | 80 % *(60 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Behir Lightning Gland** (gear) | Lightning Breath once a day: a 20-foot line, Dexterity save (DC 15), 5d10 lightning damage, half on a success. | solo | III | 720 gp (240 gp) | Behir | 11 | 750 gp | 44 % *(25 % + 19 %)* | 70 % *(50 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Aboleth Mucus** (gear) | Charm Monster once a day. You can breathe water. | solo | IV | 1,800 gp (600 gp) | Aboleth | 10 | 1,000 gp | 14 % *(6.8 % + 7.1 %)* | 25 % *(14 % + 12 %)* | 46 % *(27 % + 19 %)* |
| **Sphinx Riddle Plume** (gear) | Divination once a day; advantage on Initiative. | solo | IV | 2,000 gp (660 gp) | Sphinx of Wonder | 1 | 50 gp | 0.6 % *(0.3 % + 0.3 %)* | 1.3 % *(0.6 % + 0.7 %)* | 2.5 % *(1.2 % + 1.3 %)* |
|  | | | |  | Sphinx of Lore | 11 | 1,500 gp | 19 % *(9.1 % + 9.7 %)* | 33 % *(18 % + 15 %)* | 56 % *(36 % + 19 %)* |
|  | | | |  | Sphinx of Valor | 17 | 6,000 gp | 56 % *(36 % + 19 %)* | 92 % *(73 % + 19 %)* | 100 % *(81 % + 19 %)* |
|  | | | |  | Androsphinx | ? |  |  |  |  |
|  | | | |  | Gynosphinx | ? |  |  |  |  |
| **Ki-rin Horn** (gear) | Immune to the charmed condition. Lesser Restoration once a day. | solo | IV | 1,400 gp (480 gp) | Ki-Rin | 12 *(Looting)* | 2,000 gp | 31 % *(17 % + 14 %)* | 54 % *(34 % + 20 %)* | 89 % *(69 % + 20 %)* |
| **Rakshasa's Reversed Hand** (gear) | Remove Curse once a day. Reversed Ward once a day: as a reaction you have advantage on a save against a spell. | solo | IV | 1,400 gp (480 gp) | Rakshasa | 13 | 1,250 gp | 38 % *(21 % + 17 %)* | 63 % *(43 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Shadow Scale** (armor) | Living Shadow once a day for 1 minute: in dim light or darkness you have resistance to all damage but force, psychic and radiant. | solo | IV | 2,200 gp (720 gp) | Shadow Dragon | 13 *(Looting)* | 1,250 gp | 26 % *(14 % + 13 %)* | 47 % *(27 % + 20 %)* | 74 % *(55 % + 20 %)* |
| **Vampire Fang** (weapon) | Life Drain once a day on a hit: 4d6 extra necrotic damage, and you regain that many hit points. | solo | IV | 1,300 gp (420 gp) | Vampire Familiar | 3 | 150 gp | 3.0 % *(1.4 % + 1.6 %)* | 6.0 % *(2.8 % + 3.2 %)* | 12 % *(5.6 % + 6.4 %)* |
|  | | | |  | Vampire Spawn | 5 | 300 gp | 6.0 % *(2.8 % + 3.2 %)* | 12 % *(5.6 % + 6.4 %)* | 22 % *(11 % + 11 %)* |
|  | | | |  | Vampire | 13 | 2,500 gp | 41 % *(23 % + 18 %)* | 66 % *(46 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Antimagic Eye** (gear) | Antimagic Gaze once a day: creatures in a 30-foot cone make an Intelligence save (DC 15). | solo | IV | 2,300 gp (780 gp) | Beholder | 13 *(Looting)* | 2,500 gp | 25 % *(13 % + 12 %)* | 45 % *(26 % + 19 %)* | 72 % *(53 % + 19 %)* |
|  | | | |  | Death Tyrant | ? |  |  |  |  |
|  | | | |  | Beholder Zombie | ? |  |  |  |  |
| **Purple Worm Stinger** (weapon) | Tail Sting once a day on a hit: Constitution save (DC 15), 8d6 poison damage, half on a success. | solo | IV | 1,400 gp (480 gp) | Purple Worm | 15 | 2,000 gp | 54 % *(34 % + 20 %)* | 89 % *(68 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Iron Golem Core** (weapon) | Fire Absorption once a day: as a reaction, fire damage that hits you heals you instead. Poison Blast once a day on a hit: creatures within 10 feet of you make a Constitution save (DC 17), 6d8 poison damage, half on a success. | solo | V | 4,300 gp (1,400 gp) | Iron Golem | 16 | 2,500 gp | 27 % *(14 % + 13 %)* | 48 % *(28 % + 20 %)* | 76 % *(56 % + 20 %)* |
| **Elder Brain Fragment** (gear) | Telepathy 1 mile. Mind Blast once a day: a 60-foot cone, Intelligence save (DC 17), 5d10 psychic damage, half on a success. | solo | V | 4,300 gp (1,400 gp) | Elder Brain | 14 *(Looting)* | 3,000 gp | 19 % *(8.3 % + 10 %)* | 32 % *(17 % + 15 %)* | 54 % *(33 % + 21 %)* |
| **Embalmed Heart** (gear) | Immune to the frightened condition. Dreadful Glare once a day: a creature within 60 feet you see makes a Wisdom save (DC 17). | solo | IV | 2,200 gp (720 gp) | Mummy | 3 | 150 gp | 1.7 % *(0.8 % + 0.9 %)* | 3.4 % *(1.7 % + 1.8 %)* | 6.9 % *(3.3 % + 3.6 %)* |
|  | | | |  | Mummy Lord | 15 | 4,000 gp | 39 % *(22 % + 17 %)* | 63 % *(44 % + 19 %)* | 100 % *(81 % + 19 %)* |
| **Phoenix Feather** (gear) | Fiery Rebirth once: when you die you burst into flame (20 feet, Dexterity save DC 17, 4d10 fire) and come back at the next dawn with all your hit points; then the feather is ash. | solo | V | 7,000 gp (2,300 gp) | Phoenix | 16 *(Looting)* | 5,000 gp | 19 % *(8.6 % + 10 %)* | 32 % *(17 % + 15 %)* | 54 % *(34 % + 20 %)* |
| **Hellfire Ember** (weapon) | Hellfire Orb once a day: a 20-foot sphere within 120 feet, Dexterity save (DC 17), 5d6 fire and 5d6 necrotic damage, half on a success. | solo | IV | 2,500 gp (840 gp) | Death Knight | 17 *(Looting)* | 3,000 gp | 48 % *(29 % + 19 %)* | 77 % *(58 % + 19 %)* | 100 % *(81 % + 19 %)* |
| **Phylactery Shard** (armor) | Advantage on death saving throws. Undeath once a day: as a reaction you drop to 1 hit point instead of 0. | solo | IV | 2,200 gp (720 gp) | Dracolich | 17 *(Looting)* | 6,000 gp | 53 % *(32 % + 21 %)* | 86 % *(65 % + 21 %)* | 100 % *(79 % + 21 %)* |
| **Jeweled Skull** (gear) | Trap Soul, four gems: a creature you kill has its soul trapped in a gem; it can't be raised until you release it. | solo | V | 5,400 gp (1,800 gp) | Demilich | 18 *(Looting)* | 8,000 gp | 33 % *(18 % + 15 %)* | 56 % *(35 % + 20 %)* | 91 % *(71 % + 20 %)* |
| **Balor Ember** (armor) | Fire Aura once a day for 1 minute: resistance to fire; a creature that ends its turn within 5 feet of you takes 3d6 fire damage, and one that hits you in melee takes 3d6 fire damage. | solo | V | 8,100 gp (2,700 gp) | Balor | 19 | 10,000 gp | 28 % *(15 % + 13 %)* | 49 % *(30 % + 20 %)* | 79 % *(59 % + 20 %)* |
| **Pit Fiend Horn** (weapon) | Immune to the frightened condition. Infernal Strike once a day on a hit: 6d6 extra fire damage, and the target can't regain hit points until the start of your next turn. | solo | V | 5,400 gp (1,800 gp) | Pit Fiend | 20 | 12,000 gp | 47 % *(27 % + 20 %)* | 73 % *(53 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Leviathan Pearl** (gear) | Great Wave once a day: a 60-foot line of water, Dexterity save (DC 18), 8d10 bludgeoning damage, half on a success. You can breathe water. | solo | V | 6,500 gp (2,200 gp) | Leviathan | 20 *(Looting)* | 12,000 gp | 40 % *(22 % + 18 %)* | 65 % *(44 % + 21 %)* | 100 % *(79 % + 21 %)* |
| **Archfiend Essence** (gear) | Infernal Gift once a day: you cast a spell you know of 6th level or lower without a spell slot. Your fiendish patron is listening. | solo | VI | 17,800 gp (5,900 gp) | Minotaur of Baphomet | 3 | 150 gp | 0.2 % *(0.1 % + 0.1 %)* | 0.5 % *(0.2 % + 0.3 %)* | 1.0 % *(0.4 % + 0.6 %)* |
|  | | | |  | Demogorgon | ? |  |  |  |  |
|  | | | |  | Fraz-Urb'Luu | ? |  |  |  |  |
|  | | | |  | Graz'Zt | ? |  |  |  |  |
|  | | | |  | Juiblex | ? |  |  |  |  |
|  | | | |  | Orcus | ? |  |  |  |  |
|  | | | |  | Yeenoghu | ? |  |  |  |  |
|  | | | |  | Zuggtmoy | ? |  |  |  |  |
|  | | | |  | Bael | ? |  |  |  |  |
|  | | | |  | Geryon | ? |  |  |  |  |
|  | | | |  | Hutijin | ? |  |  |  |  |
|  | | | |  | Moloch | ? |  |  |  |  |
|  | | | |  | Titivilus | ? |  |  |  |  |
|  | | | |  | Zariel | ? |  |  |  |  |
| **Lich Dust** (gear) | Advantage on death saving throws. Undying three times a day: as a reaction (so once a round) you drop to 1 hit point instead of 0. Immune to death spells: magic that kills outright (Power Word Kill, a Disintegrate that would kill) leaves you at 1 hit point. Lich's Hunger: while you have 1 hit point, the damage you deal with an attack heals you as much. | solo | VI | 16,200 gp (5,400 gp) | Lich | 21 | 15,000 gp | 23 % *(11 % + 12 %)* | 40 % *(22 % + 18 %)* | 65 % *(44 % + 20 %)* |
|  | | | |  | Alhoon | ? |  |  |  |  |
| **Zaratan Shell Fragment** (armor) | Shell Defense at will: you withdraw into the shell (AC +5, advantage on Strength and Constitution saves, speed 0) until you come out as a bonus action. | solo | V | 5,900 gp (2,000 gp) | Zaratan | 22 *(Looting)* | 18,000 gp | 57 % *(37 % + 20 %)* | 93 % *(73 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Kraken Ink** (gear) | Lightning Storm once a day: up to three creatures within 120 feet make a Dexterity save (DC 18), 4d10 lightning damage, half on a success. You can breathe water. | solo | V | 8,100 gp (2,700 gp) | Kraken | 23 | 20,000 gp | 49 % *(30 % + 20 %)* | 79 % *(60 % + 20 %)* | 100 % *(80 % + 20 %)* |
| **Storm Pearl** (gear) | Chain Lightning once a day. | solo | VI | 14,600 gp (4,900 gp) | Elder Tempest | 23 *(Looting)* | 20,000 gp | 31 % *(16 % + 14 %)* | 53 % *(33 % + 20 %)* | 86 % *(65 % + 20 %)* |
| **Empyrean Ichor** (gear) | Bolster once a day: allies within 120 feet add 1d4 + 1 to their d20 Tests for 1 minute. | solo | VI | 13,500 gp (4,500 gp) | Empyrean | 23 *(Looting)* | 20,000 gp | 34 % *(17 % + 16 %)* | 57 % *(35 % + 22 %)* | 91 % *(70 % + 22 %)* |
| **Tarrasque Scale** (armor) | Reflective Carapace once a day: as a reaction, a spell that targets only you is reflected at its caster on a 5 or 6 on a d6. Frightful Presence once a day: creatures within 120 feet make a Wisdom save (DC 18). Advantage on saves against spells. | solo | VII | 27,000 gp (9,000 gp) | Tarrasque | 30 | 50,000 gp | 40 % *(22 % + 17 %)* | 64 % *(44 % + 20 %)* | 100 % *(80 % + 20 %)* |

### For Beaver's Looting

Its next version: the name and CR of these trophies, and on every trophy it drops the body's CR and whether it was met alone (flags.beavers-imbued-gear.cr and .solo; Imbued Gear's API isSolo).

- **Slaad Tadpole Tongue** → **Slaad Tongue**, CR 8: the trophy of the grown slaads (Red 5, Blue 7, CR 8 and up), no longer of the tadpole (CR 1/8): a tadpole's tongue is practically never magical.
