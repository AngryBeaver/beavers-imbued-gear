# Beaver's Imbued Gear

![Latest Release](https://img.shields.io/github/v/release/AngryBeaver/beavers-imbued-gear)
![Foundry Core Compatible Version](https://img.shields.io/endpoint?url=https%3A%2F%2Ffoundryshields.com%2Fversion%3Fstyle%3Dflat%26url%3Dhttps%3A%2F%2Fgithub.com%2FAngryBeaver%2Fbeavers-imbued-gear%2Freleases%2Flatest%2Fdownload%2Fmodule.json)
![Foundry Systems](https://img.shields.io/endpoint?url=https%3A%2F%2Ffoundryshields.com%2Fsystem%3FnameType%3Draw%26showVersion%3D1%26style%3Dflat%26url%3Dhttps%3A%2F%2Fgithub.com%2FAngryBeaver%2Fbeavers-imbued-gear%2Freleases%2Flatest%2Fdownload%2Fmodule.json)
![Download Count](https://img.shields.io/github/downloads/AngryBeaver/beavers-imbued-gear/total?color=green)

**Sockets and essences for dnd5e: magic items that grow with you.**

Make loot exciting again. Every weapon, armor and ring your party finds can come with up to 6 sockets: faint, strong
or mythic. Fill them with essences: +2d6 fire damage, +2 to hit, a fire ward, darkvision, Blur, an extra spell slot …
498 essences over 8 levels, melded from common to legendary. Your gear grows with your character: the plain longsword
from level 1 can become your legendary blade at level 17.

For D&D 5e (2024 rules, dnd5e 6) on Foundry VTT 14. Plain dnd5e effects where dnd5e can do it, rarity and price follow
the DMG, works with or without midi-qol.

Built on [Beaver's Crafting](https://github.com/AngryBeaver/beavers-crafting) (5.2.0 or newer): imbuing, taking an
essence out, upgrading a socket and melding essences are recipes in the crafting window.

**Not released yet.**

![A Fighter's gear with sockets](pictures/inventory.png)

## Sockets
- An item gets its sockets when it first lands in an inventory: 0 to 6, each one rarer, of three tiers: **faint**,
  **strong**, **mythic**. They stay with the item, also when it is given to another actor. An item whose sockets were
  set before (by the Gamemaster or a module) keeps them. The Gamemaster can roll them on a world item ("Roll sockets"
  on its sheet).

### Lucky finds: sockets by loot level

Every mundane sword, armor or ring can be the lucky find. How lucky depends on the **loot level** (1–20):
- the level of what the item comes from, when a loot module, a shop or a macro sets it on the item
  (`flags.beavers-imbued-gear.lootLevel`, for example the CR of the slain creature);
- else the setting **Loot level**, when the Gamemaster fixed one;
- else the one who gets the item: a character's level, a creature's CR.

Higher levels give more and stronger sockets, and fewer items without any. Four or more sockets stay rare at every
level. One rule ties strength to count: **a socket is strong as often as an item has 3 or more sockets, and mythic as
often as it has 4 or more.** A strong socket is as rare as three faint ones.

<!-- sockets:start -->
| Loot level | no socket | 1 | 2 | 3 | 4 | 5 | 6 | a socket is strong | a socket is mythic |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 60 % | 28 % | 11 % | 0.9 % | 0.08 % | 0.02 % | < 0.01 % | 1 % | 0.1 % |
| 3 | 52 % | 31 % | 13 % | 3.3 % | 0.2 % | 0.03 % | < 0.01 % | 3.5 % | 0.2 % |
| 5 | 45 % | 33 % | 16 % | 5.7 % | 0.3 % | 0.04 % | 0.01 % | 6 % | 0.3 % |
| 8 | 36 % | 34 % | 18 % | 11 % | 0.6 % | 0.1 % | 0.03 % | 11 % | 0.7 % |
| 10 | 30 % | 35 % | 20 % | 14 % | 0.8 % | 0.2 % | 0.04 % | 15 % | 1 % |
| 12 | 26 % | 34 % | 22 % | 15 % | 2.1 % | 0.4 % | 0.1 % | 18 % | 2.6 % |
| 15 | 20 % | 32 % | 26 % | 17 % | 4 % | 0.8 % | 0.2 % | 22 % | 5 % |
| 17 | 16 % | 31 % | 26 % | 16 % | 8.4 % | 2.1 % | 0.5 % | 27 % | 11 % |
| 20 | 10 % | 30 % | 25 % | 15 % | 15 % | 4 % | 1 % | 35 % | 20 % |
<!-- sockets:end -->

Generated from the module's own numbers (`DEFAULT_CHANCES` in src/catalogue.ts; levels in between are interpolated).
A world can set its own in the setting `socketChances`.
- The sockets are shown under the item's name: empty ones in the colour of their tier (faint: a thin grey ring,
  strong: a blue double ring, mythic: gold with a rune circle), filled ones with the essence; the tooltip says what it
  does.
- The **Sockets** tab of the item sheet lists each socket with its strength, essence, effect and worth, with buttons
  (the recipes' icons) that start the recipes for exactly that item or socket: Imbue, Unsocket.
- **Drag an essence** from the character's inventory onto a socket (on the tab or under the item's name) to imbue it
  there; dropped anywhere on the tab it goes into the first free socket it fits.
- In the character's inventory, small rings next to each item show its sockets at a glance.

![The Sockets tab](pictures/sockets-tab.png)
- Empty sockets cost nothing: a plain sword with two empty strong sockets is still a plain sword, until it is imbued.

## Essences
Each essence does one thing and fits one kind of item:

![The essences in the compendium](pictures/essences-compendium.png)

| Fits | Essences |
|---|---|
| weapons | Might (to hit), Edge (damage), Honed (both, fused); extra damage of each of the 13 damage types (1 … 5d6); Bane against each of 14 creature types (1d6 … 6d6) |
| armor and shields | Warding (AC); a ward for each damage type (that damage reduced by 3 … 30); Blur (5 … 40 % miss chance); Missile Ward (AC against ranged attacks +1 … +5); Spell Ward (saves against spells +1 … +5) |
| worn gear | Resolve (saving throws), Spellstrike (spell attack), Spellbind (spell save DC), Focus (both, fused); Vitality (+0.5 … +5 hit points per level); Renewal; Swiftness (+5 … +60 ft); Swimming, Climbing (10 … 60 ft); Alertness (initiative +1 … +5); each skill (+2/+5/+7/+10); each ability, all its checks (+1/+3/+5/+7); Spell Slot (level 1 … 8); Darkvision (10 … 120 ft), Tremorsense (5 … 60 ft, from II), Blindsight (5 … 60 ft, from III), Truesight (10 … 60 ft, from V) |

- **Levels I–VIII**, a kind may start later or end earlier; **three of a level meld into one of the next**. The
  bonuses **+1/+2/+3** need **ten** of the step before.
- **Every essence is named by its level**: Might +1 is worth 3, so it is *Might Essence II*; its description says
  what it does.
- **Worth**, counted in level I essences, decides the price (100 gp per worth), the rarity and the socket it fits.
  The numbers follow the DMG: each rarity is about ten times the price of the one before, so two levels make one
  rarity, and a +N essence is priced like a +N magic item. Each level's effect is priced by DMG items that do the
  same (Flame Tongue, Goggles of Night, Gloves of Thievery, Ring of Swimming, …).

**A level is a band of worth.** It holds up to the worth of a plain essence of that level, so every melding step
ends in a higher level; the level is the orb an essence shows, its rarity and its recipe DCs.

| Level | I | II | III | IV | V | VI | VII | VIII |
|---|---|---|---|---|---|---|---|---|
| holds worth | 1 | 2–3 | 4–9 | 10–27 | 28–81 | 82–243 | 244–729 | 730+ |
| rarity | common | uncommon | uncommon | rare | rare | very rare | very rare | legendary |
| smallest socket | faint | faint | strong | strong | strong | mythic | mythic | mythic |

The bonus essences (+1 / +2 / +3) by their level and worth (Missile Ward: +1 … +5 worth 3 … 243, so +2 against ranged attacks stays below Warding
+1 against all):

| | +1 | +2 | +3 |
|---|---|---|---|
| Edge (damage, like Cold I) | I · worth 1 | IV · 10 | VI · 100 |
| Resolve, Spellstrike, Spellbind | II · 2 | IV · 20 | VI · 200 |
| Might (to hit) | II · 3 | V · 30 | VII · 300 |
| Honed (Might + Edge), Focus, Warding | III · 4 | V · 40 | VII · 400 |

- An imbued item's rarity and price follow the worth of its essences.

### All essences

Each kind with every level; kinds that differ only by their type show one of them. Every single essence is in
[ESSENCES.md](ESSENCES.md).

<!-- essences:start -->
<details><summary><b>Weapons</b></summary>

| | Essence | Level | Price (worth) | Rarity | Socket | Effect |
|---|---|---|---|---|---|---|
| <img src="icons/essences/might-1.webp" width="32" alt=""> | Might Essence II | II | 300 gp (3) | uncommon | faint | Attack rolls with this weapon +1. |
| <img src="icons/essences/might-2.webp" width="32" alt=""> | Might Essence V | V | 3,000 gp (30) | rare | strong | Attack rolls with this weapon +2. |
| <img src="icons/essences/might-3.webp" width="32" alt=""> | Might Essence VII | VII | 30,000 gp (300) | very rare | mythic | Attack rolls with this weapon +3. |
| <img src="icons/essences/edge-1.webp" width="32" alt=""> | Edge Essence I | I | 100 gp (1) | common | faint | Damage rolls with this weapon +1. |
| <img src="icons/essences/edge-2.webp" width="32" alt=""> | Edge Essence IV | IV | 1,000 gp (10) | rare | strong | Damage rolls with this weapon +2. |
| <img src="icons/essences/edge-3.webp" width="32" alt=""> | Edge Essence VI | VI | 10,000 gp (100) | very rare | mythic | Damage rolls with this weapon +3. |
| <img src="icons/essences/honed-1.webp" width="32" alt=""> | Honed Essence III | III | 400 gp (4) | uncommon | strong | Attack and damage rolls with this weapon (magical bonus) +1. |
| <img src="icons/essences/honed-2.webp" width="32" alt=""> | Honed Essence V | V | 4,000 gp (40) | rare | strong | Attack and damage rolls with this weapon (magical bonus) +2. |
| <img src="icons/essences/honed-3.webp" width="32" alt=""> | Honed Essence VII | VII | 40,000 gp (400) | very rare | mythic | Attack and damage rolls with this weapon (magical bonus) +3. |
| | **Fire**: the same for each of the 13 damage types | | | | | |
| <img src="icons/essences/fire-1.webp" width="32" alt=""> | Fire Essence I | I | 100 gp (1) | common | faint | A hit with this weapon deals 1 extra fire damage. |
| <img src="icons/essences/fire-2.webp" width="32" alt=""> | Fire Essence II | II | 300 gp (3) | uncommon | faint | A hit with this weapon deals 1d4 extra fire damage. |
| <img src="icons/essences/fire-3.webp" width="32" alt=""> | Fire Essence III | III | 900 gp (9) | uncommon | strong | A hit with this weapon deals 1d6 extra fire damage. |
| <img src="icons/essences/fire-4.webp" width="32" alt=""> | Fire Essence IV | IV | 2,700 gp (27) | rare | strong | A hit with this weapon deals 2d4 extra fire damage. |
| <img src="icons/essences/fire-5.webp" width="32" alt=""> | Fire Essence V | V | 8,100 gp (81) | rare | strong | A hit with this weapon deals 2d6 extra fire damage. |
| <img src="icons/essences/fire-6.webp" width="32" alt=""> | Fire Essence VI | VI | 24,300 gp (243) | very rare | mythic | A hit with this weapon deals 3d6 extra fire damage. |
| <img src="icons/essences/fire-7.webp" width="32" alt=""> | Fire Essence VII | VII | 72,900 gp (729) | very rare | mythic | A hit with this weapon deals 4d6 extra fire damage. |
| <img src="icons/essences/fire-8.webp" width="32" alt=""> | Fire Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | A hit with this weapon deals 5d6 extra fire damage. |
| | **Undead Bane**: the same against each of the 14 creature types | | | | | |
| <img src="icons/essences/bane-undead-1.webp" width="32" alt=""> | Undead Bane Essence I | I | 100 gp (1) | common | faint | A hit with this weapon against an undead deals 1d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-2.webp" width="32" alt=""> | Undead Bane Essence II | II | 300 gp (3) | uncommon | faint | A hit with this weapon against an undead deals 2d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-3.webp" width="32" alt=""> | Undead Bane Essence III | III | 900 gp (9) | uncommon | strong | A hit with this weapon against an undead deals 3d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-4.webp" width="32" alt=""> | Undead Bane Essence IV | IV | 2,700 gp (27) | rare | strong | A hit with this weapon against an undead deals 4d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-5.webp" width="32" alt=""> | Undead Bane Essence V | V | 8,100 gp (81) | rare | strong | A hit with this weapon against an undead deals 5d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-6.webp" width="32" alt=""> | Undead Bane Essence VI | VI | 24,300 gp (243) | very rare | mythic | A hit with this weapon against an undead deals 6d6 extra damage of the weapon's type. |

</details>

<details><summary><b>Armor and shields</b></summary>

| | Essence | Level | Price (worth) | Rarity | Socket | Effect |
|---|---|---|---|---|---|---|
| <img src="icons/essences/warding-1.webp" width="32" alt=""> | Warding Essence III | III | 400 gp (4) | uncommon | strong | Armor Class +1. |
| <img src="icons/essences/warding-2.webp" width="32" alt=""> | Warding Essence V | V | 4,000 gp (40) | rare | strong | Armor Class +2. |
| <img src="icons/essences/warding-3.webp" width="32" alt=""> | Warding Essence VII | VII | 40,000 gp (400) | very rare | mythic | Armor Class +3. |
| | **Fire Ward**: the same for each of the 13 damage types | | | | | |
| <img src="icons/essences/ward-fire-1.webp" width="32" alt=""> | Fire Ward Essence I | I | 100 gp (1) | common | faint | Fire damage you take is reduced by 3. |
| <img src="icons/essences/ward-fire-2.webp" width="32" alt=""> | Fire Ward Essence II | II | 300 gp (3) | uncommon | faint | Fire damage you take is reduced by 6. |
| <img src="icons/essences/ward-fire-3.webp" width="32" alt=""> | Fire Ward Essence III | III | 900 gp (9) | uncommon | strong | Fire damage you take is reduced by 9. |
| <img src="icons/essences/ward-fire-4.webp" width="32" alt=""> | Fire Ward Essence IV | IV | 2,700 gp (27) | rare | strong | Fire damage you take is reduced by 12. |
| <img src="icons/essences/ward-fire-5.webp" width="32" alt=""> | Fire Ward Essence V | V | 8,100 gp (81) | rare | strong | Fire damage you take is reduced by 15. |
| <img src="icons/essences/ward-fire-6.webp" width="32" alt=""> | Fire Ward Essence VI | VI | 24,300 gp (243) | very rare | mythic | Fire damage you take is reduced by 20. |
| <img src="icons/essences/ward-fire-7.webp" width="32" alt=""> | Fire Ward Essence VII | VII | 72,900 gp (729) | very rare | mythic | Fire damage you take is reduced by 25. |
| <img src="icons/essences/ward-fire-8.webp" width="32" alt=""> | Fire Ward Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | Fire damage you take is reduced by 30. |
| <img src="icons/essences/blur-1.webp" width="32" alt=""> | Blur Essence I | I | 100 gp (1) | common | faint | A hit against you misses on a 5 % chance. |
| <img src="icons/essences/blur-2.webp" width="32" alt=""> | Blur Essence II | II | 300 gp (3) | uncommon | faint | A hit against you misses on a 10 % chance. |
| <img src="icons/essences/blur-3.webp" width="32" alt=""> | Blur Essence III | III | 900 gp (9) | uncommon | strong | A hit against you misses on a 15 % chance. |
| <img src="icons/essences/blur-4.webp" width="32" alt=""> | Blur Essence IV | IV | 2,700 gp (27) | rare | strong | A hit against you misses on a 20 % chance. |
| <img src="icons/essences/blur-5.webp" width="32" alt=""> | Blur Essence V | V | 8,100 gp (81) | rare | strong | A hit against you misses on a 25 % chance. |
| <img src="icons/essences/blur-6.webp" width="32" alt=""> | Blur Essence VI | VI | 24,300 gp (243) | very rare | mythic | A hit against you misses on a 30 % chance. |
| <img src="icons/essences/blur-7.webp" width="32" alt=""> | Blur Essence VII | VII | 72,900 gp (729) | very rare | mythic | A hit against you misses on a 35 % chance. |
| <img src="icons/essences/blur-8.webp" width="32" alt=""> | Blur Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | A hit against you misses on a 40 % chance. |
| <img src="icons/essences/missileward-1.webp" width="32" alt=""> | Missile Ward Essence II | II | 300 gp (3) | uncommon | faint | Your Armor Class against ranged attacks +1. |
| <img src="icons/essences/missileward-2.webp" width="32" alt=""> | Missile Ward Essence III | III | 900 gp (9) | uncommon | strong | Your Armor Class against ranged attacks +2. |
| <img src="icons/essences/missileward-3.webp" width="32" alt=""> | Missile Ward Essence IV | IV | 2,700 gp (27) | rare | strong | Your Armor Class against ranged attacks +3. |
| <img src="icons/essences/missileward-4.webp" width="32" alt=""> | Missile Ward Essence V | V | 8,100 gp (81) | rare | strong | Your Armor Class against ranged attacks +4. |
| <img src="icons/essences/missileward-5.webp" width="32" alt=""> | Missile Ward Essence VI | VI | 24,300 gp (243) | very rare | mythic | Your Armor Class against ranged attacks +5. |
| <img src="icons/essences/spellward-1.webp" width="32" alt=""> | Spell Ward Essence I | I | 100 gp (1) | common | faint | Saving throws against spells +1. |
| <img src="icons/essences/spellward-2.webp" width="32" alt=""> | Spell Ward Essence II | II | 300 gp (3) | uncommon | faint | Saving throws against spells +2. |
| <img src="icons/essences/spellward-3.webp" width="32" alt=""> | Spell Ward Essence III | III | 900 gp (9) | uncommon | strong | Saving throws against spells +3. |
| <img src="icons/essences/spellward-4.webp" width="32" alt=""> | Spell Ward Essence IV | IV | 2,700 gp (27) | rare | strong | Saving throws against spells +4. |
| <img src="icons/essences/spellward-5.webp" width="32" alt=""> | Spell Ward Essence V | V | 8,100 gp (81) | rare | strong | Saving throws against spells +5. |

</details>

<details><summary><b>Worn gear</b></summary>

| | Essence | Level | Price (worth) | Rarity | Socket | Effect |
|---|---|---|---|---|---|---|
| <img src="icons/essences/resolve-1.webp" width="32" alt=""> | Resolve Essence II | II | 200 gp (2) | uncommon | faint | Saving throws +1. |
| <img src="icons/essences/resolve-2.webp" width="32" alt=""> | Resolve Essence IV | IV | 2,000 gp (20) | rare | strong | Saving throws +2. |
| <img src="icons/essences/resolve-3.webp" width="32" alt=""> | Resolve Essence VI | VI | 20,000 gp (200) | very rare | mythic | Saving throws +3. |
| <img src="icons/essences/spellstrike-1.webp" width="32" alt=""> | Spellstrike Essence II | II | 200 gp (2) | uncommon | faint | Spell attack rolls +1. |
| <img src="icons/essences/spellstrike-2.webp" width="32" alt=""> | Spellstrike Essence IV | IV | 2,000 gp (20) | rare | strong | Spell attack rolls +2. |
| <img src="icons/essences/spellstrike-3.webp" width="32" alt=""> | Spellstrike Essence VI | VI | 20,000 gp (200) | very rare | mythic | Spell attack rolls +3. |
| <img src="icons/essences/spellbind-1.webp" width="32" alt=""> | Spellbind Essence II | II | 200 gp (2) | uncommon | faint | Spell save DC +1. |
| <img src="icons/essences/spellbind-2.webp" width="32" alt=""> | Spellbind Essence IV | IV | 2,000 gp (20) | rare | strong | Spell save DC +2. |
| <img src="icons/essences/spellbind-3.webp" width="32" alt=""> | Spellbind Essence VI | VI | 20,000 gp (200) | very rare | mythic | Spell save DC +3. |
| <img src="icons/essences/focus-1.webp" width="32" alt=""> | Focus Essence III | III | 400 gp (4) | uncommon | strong | Spell attack rolls and spell save DC +1. |
| <img src="icons/essences/focus-2.webp" width="32" alt=""> | Focus Essence V | V | 4,000 gp (40) | rare | strong | Spell attack rolls and spell save DC +2. |
| <img src="icons/essences/focus-3.webp" width="32" alt=""> | Focus Essence VII | VII | 40,000 gp (400) | very rare | mythic | Spell attack rolls and spell save DC +3. |
| <img src="icons/essences/vitality-1.webp" width="32" alt=""> | Vitality Essence I | I | 100 gp (1) | common | faint | Your hit point maximum increases by 0.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-2.webp" width="32" alt=""> | Vitality Essence II | II | 300 gp (3) | uncommon | faint | Your hit point maximum increases by 1 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-3.webp" width="32" alt=""> | Vitality Essence III | III | 900 gp (9) | uncommon | strong | Your hit point maximum increases by 1.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-4.webp" width="32" alt=""> | Vitality Essence IV | IV | 2,700 gp (27) | rare | strong | Your hit point maximum increases by 2 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-5.webp" width="32" alt=""> | Vitality Essence V | V | 8,100 gp (81) | rare | strong | Your hit point maximum increases by 2.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-6.webp" width="32" alt=""> | Vitality Essence VI | VI | 24,300 gp (243) | very rare | mythic | Your hit point maximum increases by 3 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-7.webp" width="32" alt=""> | Vitality Essence VII | VII | 72,900 gp (729) | very rare | mythic | Your hit point maximum increases by 4 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-8.webp" width="32" alt=""> | Vitality Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | Your hit point maximum increases by 5 for each of your levels (rounded down). |
| <img src="icons/essences/renewal-1.webp" width="32" alt=""> | Renewal Essence I | I | 100 gp (1) | common | faint | At the start of your turn in combat you gain 1 temporary hit points. |
| <img src="icons/essences/renewal-2.webp" width="32" alt=""> | Renewal Essence II | II | 300 gp (3) | uncommon | faint | At the start of your turn in combat you gain 2 temporary hit points. |
| <img src="icons/essences/renewal-3.webp" width="32" alt=""> | Renewal Essence III | III | 900 gp (9) | uncommon | strong | At the start of your turn in combat you gain 3 temporary hit points. |
| <img src="icons/essences/renewal-4.webp" width="32" alt=""> | Renewal Essence IV | IV | 2,700 gp (27) | rare | strong | At the start of your turn in combat you gain 4 temporary hit points. |
| <img src="icons/essences/renewal-5.webp" width="32" alt=""> | Renewal Essence V | V | 8,100 gp (81) | rare | strong | At the start of your turn in combat you regain 1 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-6.webp" width="32" alt=""> | Renewal Essence VI | VI | 24,300 gp (243) | very rare | mythic | At the start of your turn in combat you regain 2 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-7.webp" width="32" alt=""> | Renewal Essence VII | VII | 72,900 gp (729) | very rare | mythic | At the start of your turn in combat you regain 3 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-8.webp" width="32" alt=""> | Renewal Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | At the start of your turn in combat you regain 5 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/swiftness-1.webp" width="32" alt=""> | Swiftness Essence I | I | 100 gp (1) | common | faint | Your walking speed increases by 5 feet. |
| <img src="icons/essences/swiftness-2.webp" width="32" alt=""> | Swiftness Essence II | II | 300 gp (3) | uncommon | faint | Your walking speed increases by 10 feet. |
| <img src="icons/essences/swiftness-3.webp" width="32" alt=""> | Swiftness Essence III | III | 900 gp (9) | uncommon | strong | Your walking speed increases by 15 feet. |
| <img src="icons/essences/swiftness-4.webp" width="32" alt=""> | Swiftness Essence IV | IV | 2,700 gp (27) | rare | strong | Your walking speed increases by 20 feet. |
| <img src="icons/essences/swiftness-5.webp" width="32" alt=""> | Swiftness Essence V | V | 8,100 gp (81) | rare | strong | Your walking speed increases by 30 feet. |
| <img src="icons/essences/swiftness-6.webp" width="32" alt=""> | Swiftness Essence VI | VI | 24,300 gp (243) | very rare | mythic | Your walking speed increases by 40 feet. |
| <img src="icons/essences/swiftness-7.webp" width="32" alt=""> | Swiftness Essence VII | VII | 72,900 gp (729) | very rare | mythic | Your walking speed increases by 50 feet. |
| <img src="icons/essences/swiftness-8.webp" width="32" alt=""> | Swiftness Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | Your walking speed increases by 60 feet. |
| <img src="icons/essences/swimming-1.webp" width="32" alt=""> | Swimming Essence I | I | 100 gp (1) | common | faint | You have a swimming speed of 10 feet. |
| <img src="icons/essences/swimming-2.webp" width="32" alt=""> | Swimming Essence II | II | 300 gp (3) | uncommon | faint | You have a swimming speed of 20 feet. |
| <img src="icons/essences/swimming-3.webp" width="32" alt=""> | Swimming Essence III | III | 900 gp (9) | uncommon | strong | You have a swimming speed of 30 feet. |
| <img src="icons/essences/swimming-4.webp" width="32" alt=""> | Swimming Essence IV | IV | 2,700 gp (27) | rare | strong | You have a swimming speed of 40 feet. |
| <img src="icons/essences/swimming-5.webp" width="32" alt=""> | Swimming Essence V | V | 8,100 gp (81) | rare | strong | You have a swimming speed of 60 feet. |
| <img src="icons/essences/climbing-1.webp" width="32" alt=""> | Climbing Essence I | I | 100 gp (1) | common | faint | You have a climbing speed of 10 feet. |
| <img src="icons/essences/climbing-2.webp" width="32" alt=""> | Climbing Essence II | II | 300 gp (3) | uncommon | faint | You have a climbing speed of 20 feet. |
| <img src="icons/essences/climbing-3.webp" width="32" alt=""> | Climbing Essence III | III | 900 gp (9) | uncommon | strong | You have a climbing speed of 30 feet. |
| <img src="icons/essences/climbing-4.webp" width="32" alt=""> | Climbing Essence IV | IV | 2,700 gp (27) | rare | strong | You have a climbing speed of 40 feet. |
| <img src="icons/essences/climbing-5.webp" width="32" alt=""> | Climbing Essence V | V | 8,100 gp (81) | rare | strong | You have a climbing speed of 60 feet. |
| <img src="icons/essences/alertness-1.webp" width="32" alt=""> | Alertness Essence I | I | 100 gp (1) | common | faint | Initiative +1. |
| <img src="icons/essences/alertness-2.webp" width="32" alt=""> | Alertness Essence II | II | 300 gp (3) | uncommon | faint | Initiative +2. |
| <img src="icons/essences/alertness-3.webp" width="32" alt=""> | Alertness Essence III | III | 900 gp (9) | uncommon | strong | Initiative +3. |
| <img src="icons/essences/alertness-4.webp" width="32" alt=""> | Alertness Essence IV | IV | 2,700 gp (27) | rare | strong | Initiative +4. |
| <img src="icons/essences/alertness-5.webp" width="32" alt=""> | Alertness Essence V | V | 8,100 gp (81) | rare | strong | Initiative +5. |
| | **Stealth**: the same for each skill | | | | | |
| <img src="icons/essences/skill-ste-1.webp" width="32" alt=""> | Stealth Essence I | I | 100 gp (1) | common | faint | Stealth checks +2. |
| <img src="icons/essences/skill-ste-2.webp" width="32" alt=""> | Stealth Essence II | II | 300 gp (3) | uncommon | faint | Stealth checks +5. |
| <img src="icons/essences/skill-ste-3.webp" width="32" alt=""> | Stealth Essence III | III | 900 gp (9) | uncommon | strong | Stealth checks +7. |
| <img src="icons/essences/skill-ste-4.webp" width="32" alt=""> | Stealth Essence IV | IV | 2,700 gp (27) | rare | strong | Stealth checks +10. |
| | **Strength**: the same for each ability | | | | | |
| <img src="icons/essences/ability-str-1.webp" width="32" alt=""> | Strength Essence I | I | 100 gp (1) | common | faint | Strength checks, and so every skill of Strength, +1. |
| <img src="icons/essences/ability-str-2.webp" width="32" alt=""> | Strength Essence II | II | 300 gp (3) | uncommon | faint | Strength checks, and so every skill of Strength, +3. |
| <img src="icons/essences/ability-str-3.webp" width="32" alt=""> | Strength Essence III | III | 900 gp (9) | uncommon | strong | Strength checks, and so every skill of Strength, +5. |
| <img src="icons/essences/ability-str-4.webp" width="32" alt=""> | Strength Essence IV | IV | 2,700 gp (27) | rare | strong | Strength checks, and so every skill of Strength, +7. |
| <img src="icons/essences/spellslot-1.webp" width="32" alt=""> | Spell Slot Essence I | I | 100 gp (1) | common | faint | You have one extra spell slot of level 1. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-2.webp" width="32" alt=""> | Spell Slot Essence II | II | 300 gp (3) | uncommon | faint | You have one extra spell slot of level 2. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-3.webp" width="32" alt=""> | Spell Slot Essence III | III | 900 gp (9) | uncommon | strong | You have one extra spell slot of level 3. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-4.webp" width="32" alt=""> | Spell Slot Essence IV | IV | 2,700 gp (27) | rare | strong | You have one extra spell slot of level 4. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-5.webp" width="32" alt=""> | Spell Slot Essence V | V | 8,100 gp (81) | rare | strong | You have one extra spell slot of level 5. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-6.webp" width="32" alt=""> | Spell Slot Essence VI | VI | 24,300 gp (243) | very rare | mythic | You have one extra spell slot of level 6. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-7.webp" width="32" alt=""> | Spell Slot Essence VII | VII | 72,900 gp (729) | very rare | mythic | You have one extra spell slot of level 7. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-8.webp" width="32" alt=""> | Spell Slot Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | You have one extra spell slot of level 8. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/darkvision-1.webp" width="32" alt=""> | Darkvision Essence I | I | 100 gp (1) | common | faint | You have darkvision out to 10 feet. |
| <img src="icons/essences/darkvision-2.webp" width="32" alt=""> | Darkvision Essence II | II | 300 gp (3) | uncommon | faint | You have darkvision out to 30 feet. |
| <img src="icons/essences/darkvision-3.webp" width="32" alt=""> | Darkvision Essence III | III | 900 gp (9) | uncommon | strong | You have darkvision out to 60 feet. |
| <img src="icons/essences/darkvision-4.webp" width="32" alt=""> | Darkvision Essence IV | IV | 2,700 gp (27) | rare | strong | You have darkvision out to 90 feet. |
| <img src="icons/essences/darkvision-5.webp" width="32" alt=""> | Darkvision Essence V | V | 8,100 gp (81) | rare | strong | You have darkvision out to 120 feet. |
| <img src="icons/essences/tremorsense-2.webp" width="32" alt=""> | Tremorsense Essence II | II | 300 gp (3) | uncommon | faint | You have tremorsense out to 5 feet. |
| <img src="icons/essences/tremorsense-3.webp" width="32" alt=""> | Tremorsense Essence III | III | 900 gp (9) | uncommon | strong | You have tremorsense out to 10 feet. |
| <img src="icons/essences/tremorsense-4.webp" width="32" alt=""> | Tremorsense Essence IV | IV | 2,700 gp (27) | rare | strong | You have tremorsense out to 15 feet. |
| <img src="icons/essences/tremorsense-5.webp" width="32" alt=""> | Tremorsense Essence V | V | 8,100 gp (81) | rare | strong | You have tremorsense out to 20 feet. |
| <img src="icons/essences/tremorsense-6.webp" width="32" alt=""> | Tremorsense Essence VI | VI | 24,300 gp (243) | very rare | mythic | You have tremorsense out to 30 feet. |
| <img src="icons/essences/tremorsense-7.webp" width="32" alt=""> | Tremorsense Essence VII | VII | 72,900 gp (729) | very rare | mythic | You have tremorsense out to 60 feet. |
| <img src="icons/essences/blindsight-3.webp" width="32" alt=""> | Blindsight Essence III | III | 900 gp (9) | uncommon | strong | You have blindsight out to 5 feet. |
| <img src="icons/essences/blindsight-4.webp" width="32" alt=""> | Blindsight Essence IV | IV | 2,700 gp (27) | rare | strong | You have blindsight out to 10 feet. |
| <img src="icons/essences/blindsight-5.webp" width="32" alt=""> | Blindsight Essence V | V | 8,100 gp (81) | rare | strong | You have blindsight out to 15 feet. |
| <img src="icons/essences/blindsight-6.webp" width="32" alt=""> | Blindsight Essence VI | VI | 24,300 gp (243) | very rare | mythic | You have blindsight out to 20 feet. |
| <img src="icons/essences/blindsight-7.webp" width="32" alt=""> | Blindsight Essence VII | VII | 72,900 gp (729) | very rare | mythic | You have blindsight out to 30 feet. |
| <img src="icons/essences/blindsight-8.webp" width="32" alt=""> | Blindsight Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | You have blindsight out to 60 feet. |
| <img src="icons/essences/truesight-5.webp" width="32" alt=""> | Truesight Essence V | V | 8,100 gp (81) | rare | strong | You have truesight out to 10 feet. |
| <img src="icons/essences/truesight-6.webp" width="32" alt=""> | Truesight Essence VI | VI | 24,300 gp (243) | very rare | mythic | You have truesight out to 20 feet. |
| <img src="icons/essences/truesight-7.webp" width="32" alt=""> | Truesight Essence VII | VII | 72,900 gp (729) | very rare | mythic | You have truesight out to 30 feet. |
| <img src="icons/essences/truesight-8.webp" width="32" alt=""> | Truesight Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | You have truesight out to 60 feet. |

</details>

<!-- essences:end -->

## Recipes
In the compendium "Imbuing" (folder "Beaver's Imbued Gear"), crafted from the compendium:

![Meld Essences in the crafting window](pictures/crafting-meld.png)
![Fuse Essences in the crafting window](pictures/crafting-fuse.png)

| Recipe | | Check | On a fail |
|---|---|---|---|
| Imbue Weapon / Armor / Gear | an essence into a free socket it fits | Arcana, DC 10 + 2 per melding step of its worth | nothing is lost |
| Unsocket | choose an essence: it comes out, the socket stays empty | none | — (1%: the item breaks, every essence in it comes back) |
| Upgrade Socket | **at a forge**: an empty socket one tier up (200 / 2000 gp) | the tool that fits the item, DC 15 / 20 | half the price is lost |
| Add Socket | **at a forge**: a new faint socket (1000 gp, at most 6); 1%: the item breaks, every essence in it comes back | the tool, DC 12 + 3 per socket the item has | half the price is lost |
| Meld Essences | 3 of a level → 1 of the next | Arcana, DC 5 + 2 × the level of the result | nothing is lost |
| Empower Essence | 10 of a bonus → 1 of the next bonus (+1 → +2 → +3) | the same, by the level of the result | nothing is lost |
| Fuse Essences | Might + Edge → Honed, Spellstrike + Spellbind → Focus, of the same bonus | the same | nothing is lost |

### The forge

Adding a socket or upgrading one happens only **at a forge**. The Gamemaster decides where and when: place the
**Forge** from the compendium "Forges" on a scene, or any token whose name says *forge* (an actor of your own,
"Old Dwarven Forge"). A character next to it right-clicks the forge: Add Socket and Upgrade Socket are listed there
(Beaver's Crafting's token context; in reach, no wall in between), not in the crafting window. So a lucky find stays a
lucky find, and improving gear is a journey to the smith.

Each recipe has one step: the check. Without the tool: a check of the tool's ability, DC +3. The setting **Imbuing
without checks** makes that step one increment step instead: nothing is rolled, it just works; a socket's price is
still paid.

Tools: Smith's Tools (metal weapons and armor), Leatherworker's Tools (leather, hide, clothing, whips, slings),
Woodcarver's Tools (bows, staffs, spears, rods, wands), Jeweler's Tools (rings, amulets, other gear).

### The special essences

Most essences are plain dnd5e active effects. Vitality and Spell Slot are too: Spell Slot adds its slot after dnd5e
worked out the slots (Foundry 14's final phase); a new slot starts expended, and when the essence stops working
(unsocketed, the item unequipped) the slot and its charge go with it. Five need this module's own code:

| Essence | What happens | With midi-qol |
|---|---|---|
| Bane | a weapon attack's damage gets the bane dice, in the weapon's damage type (doubled on a crit), when every target is of the creature type | the same |
| Missile Ward | a ranged attack (weapon or spell) against the wearer takes the ward as a malus | the same |
| Spell Ward | a save against a spell (rolled from the spell's card) gets the ward as a bonus; a save rolled by hand does not | from midi's save request |
| Renewal | at the start of the wearer's turn in combat: temporary hit points (I–IV) or hit points (V–VIII, not after fire or acid damage since the last turn), shown in dnd5e's turn card | the same |
| Blur | a hit on the wearer misses on a d100 of the chance or lower; a critical hit always hits; only attack rolls, so areas and saves never meet it | midi deals the missed target no damage |

Only the highest of the same essence counts. **Blur's d100** (setting "Blur: who rolls the d100"): the player of the
blurred character rolls in a popup with a 30 second countdown; with no player online, no roll in time, or the setting
"Automatically", it is rolled at once. Both show in the chat.

![The Blur popup](pictures/blur-popup.png)

For other modules: the hook `beavers-imbued-gear.attackRollComplete` fires after an attack roll, before damage, with the
targets it hits, from dnd5e or from midi-qol (never both). `ctx.miss(target, reason)` turns a hit into a miss,
`ctx.waitFor(promise)` makes the attack wait:

```js
Hooks.on("beavers-imbued-gear.attackRollComplete", (ctx) => ctx.waitFor(myCheck(ctx)));
```

## License

The code is under the [MIT License](LICENSE). The images (the orbs and the essence icons) are not: they may be used
in Foundry VTT with this module, but not changed, used to make other images, used to train AI, or used outside
Foundry VTT. See [LICENSE-ASSETS.md](LICENSE-ASSETS.md).

## Legal

Beaver's Imbued Gear is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by
Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available
at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International
License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
