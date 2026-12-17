# Beaver's Imbued Gear: game rules

The numbers behind [Beaver's Imbued Gear](README.md). The tables marked *generated* come from the module's own code
(`pnpm essences`), so they are always what the module does.

- [Sockets](#sockets)
- [Essences: level, worth, rarity](#essences-level-worth-rarity)
- [Recipes](#recipes)
- [Loot: gear and essences from a body](#loot-gear-and-essences-from-a-body)
- [How some essences work in play](#how-some-essences-work-in-play)
- [All essences](#all-essences)

## Sockets

An item gets its sockets when it first lands in an inventory: 0 to 6, of three tiers: **faint**, **strong**,
**mythic**. They stay with the item, also when it is given to another actor. An item whose sockets were set before
(by the Gamemaster or a module) keeps them. The Gamemaster can roll them on a world item ("Roll sockets" on its sheet).
Empty sockets cost nothing: a plain sword with two empty strong sockets is still a plain sword, until it is imbued.

A faint socket holds essences up to level II, a strong one up to level V, a mythic one any.

### Sockets by loot level

Every mundane sword, armor or ring can be the lucky find. How lucky depends on the **loot level** (1–20):
- the level of what the item comes from, when a loot module, a shop or a macro sets it on the item
  (`flags.beavers-imbued-gear.lootLevel`, for example the CR of the slain creature);
- else the setting **Loot level**, when the Gamemaster fixed one;
- else the one who gets the item: a character's level, a creature's CR.

Sockets are rare, and a second socket is rarer still: two faint sockets (2 × Fire II, 520 gp) must not undercut one
strong socket (Fire IV, 2,400 gp), so the rarity pays for that gap. At levels 1–4 one item in 1,000 has two sockets,
none has three, one socket in 1,000 is strong, none is mythic. Higher levels give more and stronger sockets.

<!-- sockets:start -->
| Loot level | no socket | 1 | 2 | 3 | 4 | 5 | 6 | a socket is strong | a socket is mythic |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 70 % | 30 % | 0.1 % | – | – | – | – | 0.1 % | – |
| 4 | 70 % | 30 % | 0.1 % | – | – | – | – | 0.1 % | – |
| 5 | 65 % | 34 % | 1 % | 0.05 % | – | – | – | 0.3 % | – |
| 8 | 59 % | 38 % | 2.6 % | 0.2 % | 0.01 % | – | – | 1 % | 0.06 % |
| 10 | 55 % | 41 % | 3.7 % | 0.3 % | 0.02 % | – | – | 1.5 % | 0.1 % |
| 12 | 51 % | 43 % | 5.6 % | 0.7 % | 0.05 % | < 0.01 % | – | 2.9 % | 0.3 % |
| 15 | 45 % | 45 % | 8.5 % | 1.4 % | 0.09 % | 0.01 % | – | 5 % | 0.5 % |
| 17 | 41 % | 45 % | 11 % | 2.6 % | 0.2 % | 0.02 % | < 0.01 % | 7.8 % | 1.1 % |
| 20 | 35 % | 45 % | 15 % | 4.5 % | 0.5 % | 0.04 % | < 0.01 % | 12 % | 2 % |
<!-- sockets:end -->

Generated from the module's own numbers (`DEFAULT_CHANCES` in src/catalogue.ts; levels in between are interpolated).
A world can set its own in the setting `socketChances`.

## Essences: level, worth, rarity

Each essence does one thing and fits one kind of item (weapons; armor and shields; worn gear).

- **Levels I–VIII**, a kind may start later or end earlier; **three of a level meld into one of the next**. The
  bonuses **+1/+2/+3** need **ten** of the step before (Might +1 → +2 seven, Honed +1 → +2 eight; Edge three: its +1/+2/+3
  damage is priced like the extra damage dice, levels I/II/III). A step over several
  levels always takes at least 3 per level.
- **Every essence is named by its level**: Might +1 is worth 3, so it is *Might Essence II*; its description says
  what it does.
- **Worth**, counted in level I essences, decides the level, the rarity and the socket it fits.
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
| Edge (damage, priced like Fire I / II / III) | I · worth 1 | II · 3 | III · 9 |
| Resolve, Spellstrike, Spellbind | II · 2 | IV · 20 | VI · 200 |
| Might (to hit) | II · 3 | IV · 22 | VI · 220 |
| Honed (one Might + two Edge) | III · 5 | V · 42 | VII · 420 |
| Focus, Warding | III · 4 | V · 40 | VII · 400 |

**Prices.** Each level has its own price band, so the price tells the level. Inside its band an essence sits by how
strong it is for its level: Blur, Spell Slot, Force and Radiant at the top; skills and Vitality cheapest. Three melded
are worth at least the three alone, mostly more: one socket instead of three, and three of a kind are hard to find.
Two rules always hold: a price lies in its level's band, and an essence costs at least what is melded into it.
A step over several levels takes at least 3 essences per level (10 Might II → Might V).

| Level | I | II | III | IV | V | VI | VII | VIII |
|---|---|---|---|---|---|---|---|---|
| price band (gp) | up to 100 | 101–300 | 301–900 | 901–2,700 | 2,701–8,100 | 8,101–24,300 | 24,301–72,900 | above |

| Essences | Place in the band | I | II | III |
|---|---|---|---|---|
| Blur, Spell Slot, Force, Radiant | top | 100 | 300 | 900 |
| other damage, elemental wards, Renewal, Swiftness, Alertness, Spell Ward, the senses | 80 % | 80 | 260 | 780 |
| Poison (damage), Banes, Abilities, Swimming, Climbing, Darkvision | 60 % | 60 | 220 | 660 |
| Skills, Vitality | 50 % | 50 | 200 | 600 |
| the bonus essences (+1 / +2 / +3) and Missile Ward | 100 gp per worth, like the DMG's +N items | | | |

- An imbued item's rarity follows the worth of its essences, its price adds their prices.
- **Magic:** an item counts as magical (past resistance to nonmagical attacks) once what is imbued in it reaches
  level III, worth 4: a Fire Essence I alone does not make a sword magical, Fire I and Might II together do. A magical
  item stays magical.

## Recipes

In the compendium "Imbuing" (folder "Beaver's Imbued Gear").

| Recipe | | Check | On a fail |
|---|---|---|---|
| Imbue Weapon / Armor / Gear | an essence into a free socket it fits | Jeweler's Tools or Arcana, DC 10 + 2 per melding step of its worth | nothing is lost |
| Unsocket | choose an essence: it comes out, the socket stays empty | none | — (1%, a d100 in chat: the item breaks, every essence in it comes back) |
| Upgrade Socket | **at a forge**: an empty socket one tier up (200 / 2000 gp) | the tool that fits the item, DC 15 / 20 | half the price is lost |
| Add Socket | **at a forge**: a new faint socket (100 gp, at most 6); 1% (a d100 in chat, only after the check passed): the item breaks, every essence in it comes back | the tool, DC 12 + 3 per socket the item has | half the price is lost |
| Meld Essences | 3 of a level → 1 of the next; 10 of a bonus → the next bonus (+1 → +2 → +3; Might +1 seven, Honed +1 eight) | Alchemist's Supplies or Arcana, DC 5 + 2 × the level of the result | nothing is lost |
| Fuse Essences | one Might + two Edge → Honed, Spellstrike + Spellbind → Focus, of the same bonus | the same | nothing is lost |

### The forge

Adding a socket or upgrading one happens only **at a forge**. The Gamemaster decides where and when: place the
**Forge** from the compendium "Forges" on a scene, or any token whose name says *forge* (an actor of your own,
"Old Dwarven Forge"). A character next to it right-clicks the forge: Add Socket and Upgrade Socket are listed there
(Beaver's Crafting's token context; in reach, no wall in between). They are in the crafting window too, but need the
forge next to you there as well. So a lucky find stays a
lucky find, and improving gear is a journey to the smith.

Each recipe has one step: the check. Without the tool: a check of the tool's ability, DC +3. The setting **Imbuing
without checks** makes that step one increment step instead: nothing is rolled, it just works; a socket's price is
still paid.

Tools: Smith's Tools (metal weapons and armor), Leatherworker's Tools (leather, hide, clothing, whips, slings),
Woodcarver's Tools (bows, staffs, spears, rods, wands), Jeweler's Tools (rings, amulets, other gear).

## Loot: gear and essences from a body

With [Beaver's Looting](https://github.com/AngryBeaver/beavers-looting) (2.1.0 or newer) a slain creature gives gear
and essences besides its coins. Looting runs the search and the harvests; the rules and the plain items are Imbued
Gear's.

- **Once per body**: the first **Search the Body** or **Draw Essence**, whichever comes first, rolls the body's loot:
  what it is worth (the coins below), the essences part of that comes as, and its gear. The loot is kept on the token:
  either order gives the same, and a Gamemaster's reset of the body rolls it anew.
- **Search the Body** gives the coins left and the gear. A creature that carries no coins (a wolf, a troll) leaves
  none: its worth only comes as essences. Search is offered on any creature that drops gear (a troll, a medusa), and
  on those Looting searches anyway (humanoids, creatures with treasure).
- **Draw Essence** gives the essences, besides Looting's motes and dusts; it is offered on any dead creature. Its check
  (Arcana, Religion or Nature by the creature's type, the DC by its CR) has one try: failed, the essences are lost.

### Coins

The Random Individual Treasure of the DMG (2024), a little more for each challenge rating (CR) inside its band: the roll
× 0.5 at the band's lowest CR up to × 1.5 at its highest, so the DMG's average is in the middle.

| CR | DMG | CR at the bottom of the band | CR at the top |
|---|---|---|---|
| 0–4 | 3d6 gp (10 gp) | CR 0: about 5 gp | CR 4: about 16 gp |
| 5–10 | 2d8 × 10 gp (90 gp) | CR 5: about 45 gp | CR 10: about 135 gp |
| 11–16 | 2d10 × 10 pp (1,100 gp) | CR 11: about 550 gp | CR 16: about 1,650 gp |
| 17+ | 2d8 × 100 pp (9,000 gp) | CR 17: about 4,500 gp | CR 24: about 13,500 gp |

### Gear

Only a creature of humanoid form drops gear:
- its type is humanoid, giant or dragon (dragons take humanoid form);
- it carries a real weapon or armor (a skeleton's shortsword, a hobgoblin's half plate), or an attack named like a
  made weapon (a Balor's Flame Whip, a Solar's Flying Sword, a Merrow's Harpoon; not a construct, not a body part
  like an Iron Golem's Bladed Arm); such a creature drops a weapon of that kind;
- it changes its shape (Shape-Shift, a lycanthrope);
- or its name is in the setting *Creatures that drop gear, by name*: those humanoid in form whose stat block shows only
  claws and bites (a Ghoul, a Medusa, a Sphinx, a Dryad, a Harpy, a Drider …), as whole words.

A beast, an ooze or a plant never drops gear (a Giant Centipede is no giant). The Gamemaster can say yes or no for any
creature (its flag *dropsGear*).

- The setting **Loot from bodies** decides how generous the gear is (coins and essences stay the same):

  | | Low | Normal (default) | High |
  |---|---|---|---|
  | A searched body drops one piece of gear, on top of the coins | 25 % | 35 % | 50 % |
  | A creature with legendary actions or resistance | 25 % | 70 % | always |
  | Sockets at least | none | 1 | 1 |
  | Sockets rolled as of loot level | the CR | CR + 2 | CR + 5 |
  | Strong and mythic sockets | as the table | twice as often | three times as often |

  A CR 14 ring: Low no socket 46 %, any strong 3 %, mythic 0.2 %; Normal strong 14 %, mythic 2 %; High strong 35 %,
  mythic 6 %.
- Which kind: as often as the Dungeon Master's Guide makes magic items of it (its 442 magic items counted, eyes left
  out): only these kinds drop and only these take sockets. The chances are those of a creature that casts no spells;
  a spellcaster can also drop a wand or a rod, the others a little less often.
- A creature with weapons or armor of its own (in its stat block, or a made weapon) drops one of those **60 %** of
  the time (a weapon or armor as 66 to 25 when it has both), else a worn kind by the same weights (column *Own
  gear*). The column *Chance* is for the others (a Ghoul, a Sphinx, a Mage without a weapon).

| Kind | DMG magic items | Chance | Own gear | Sockets at most |
|---|---|---|---|---|
| Weapon | 66 | 35 % | 60 % together: | 6 |
| Armor or shield | 25 | 13 % | one of its own | 6 |
| Ring | 26 | 14 % | 11 % | 6 |
| Neck (amulet, necklace, periapt, brooch) | 17 | 9 % | 7 % | 2 |
| Cloak (cloak, cape, mantle) | 13 | 7 % | 5 % | 2 |
| Head (helm, hat, cap, circlet, headband, goggles) | 12 | 6 % | 5 % | 2 |
| Boots | 10 | 5 % | 4 % | 2 |
| Belt | 8 | 4 % | 3 % | 2 |
| Hands (gloves, gauntlets, bracers) | 7 | 4 % | 3 % | 2 |
| Robe | 6 | 3 % | 2 % | 2 |
| Wand or rod (only a spellcaster) | 23 | 11 % of a spellcaster's drops | 8 % of a spellcaster's drops | 6 |

- A weapon: of the kind the creature fights with (a scimitar → a plain Scimitar), else any weapon. A creature with
  only spell attacks drops only simple weapons and light armor.
- Armor: the higher the creature's Armor Class, the likelier armor is and the heavier it is.
- Worn gear: a plain item of this module's compendium (Boots, Ring, Cloak …) with one of Foundry's pictures of its kind
  at random. A Loot Item dragged from the compendium gets one too, the first time it lands in an inventory; after that
  it keeps its picture (a trade, a picture set by hand).
- Its sockets are rolled by the creature's CR as the loot level ([Sockets by loot level](#sockets-by-loot-level)), changed
  by the setting above, when the body's loot is rolled: the chat card of the search shows them.

### Essences

Part of what a body is worth (in gp, Beaver's Looting) can come as essences: the more, the likelier.

1. A lucky find first: the level just above what the coins pay for, with a chance of 15 % × coins / the cheapest
   essence of that level. On a hit the essence drops and takes most of the coins: 20 % of them stay coins, and no
   other essence drops.
2. Then from the highest level whose cheapest essence the coins pay for: the chance is 15 % × how often that cheapest
   essence fits into the coins. A hit: the essence drops, its price comes off the coins, start again from the top.
   A miss: one level lower. Two misses in a row end it.
3. What is left of the coins drops as coins.

Cheapest essence of each level: I 50 gp, II 200, III 600, IV 1,800, V 5,400, VI 16,200, VII 48,600, VIII 145,800 gp.
The worth of a body (Beaver's Looting 2.1.0) grows with each challenge rating up to 30, times its luck (nearly nothing
to almost three times): a lucky CR 20 body (up to about 22,800 gp) can give level VII, from CR 24 on level VIII.

| CR | Worth on average | Essences on average | A body with any | Coins left | Highest level (20,000 bodies) |
|---|---|---|---|---|---|
| 0 | 5 gp | 0.02 | 2 % | 5 gp | I |
| 4 | 23 gp | 0.07 | 7 % | 21 gp | II |
| 5 | 34 gp | 0.10 | 10 % | 30 gp | II |
| 10 | 255 gp | 1.2 | 58 % | 128 gp | IV |
| 11 | 388 gp | 1.5 | 65 % | 189 gp | IV |
| 16 | 2,330 gp | 2.5 | 77 % | 1,072 gp | VI |
| 17 | 3,146 gp | 2.6 | 81 % | 1,413 gp | VI |
| 20 | 7,745 gp | 2.9 | 79 % | 3,298 gp | VII |
| 24 | 19,653 gp | 2.8 | 81 % | 8,703 gp | VIII |
| 30 | 74,970 gp | 2.7 | 73 % | 37,597 gp | VIII |

**Which essence: what the creature stands out for.** The strongest first; several essences of one body are of
different kinds where it can, the same kind again only when nothing else fits.

| The creature | Essence |
|---|---|
| immune to a damage type / resists one | that Ward |
| deals an element (attacks, breath) | that damage essence |
| deals only one kind of physical damage (a wolf's bite) | Bludgeoning, Piercing or Slashing |
| Multiattack with Strength or Dexterity 18 or more | Might |
| Pounce, Charge, Trample, Siege Monster | Edge |
| Parry, or a shield and Armor Class 18 or more | Missile Ward |
| Regeneration | Renewal |
| Legendary Resistance / Magic Resistance | Resolve / Spell Ward |
| an ability score of 20 or more | that ability |
| a skill of +10 or more; a trait that shows it (Keen Senses → Perception, Pack Tactics → Survival …) | that skill |
| Armor Class 20 or more | Warding |
| walks 40 ft or more / swims / climbs | Swiftness / Swimming / Climbing |
| truesight, blindsight, tremorsense, darkvision 120 ft | that sense |
| invisible, shape-shifting, incorporeal, ethereal (Etherealness, Ethereal Jaunt), Amorphous, Shadow Stealth, Nimble Escape | Blur |
| casts spells | Spellstrike (Intelligence) or Spellbind (Wisdom, Charisma); many spells: Spell Slot |
| hit points of 1.5 × the usual for its CR | Vitality |
| Dexterity 18 or more | Alertness |
| nothing of these | the Bane of its own creature type |

One essence in ten is a **stray** one: any essence of its level, something a former victim of the creature carried
(the DMG: individual treasure is "left behind by the monster's previous victims"). So every essence can drop.

For example: a Troll Renewal and Constitution, a Fire Elemental Fire Ward and Fire, an Ochre Jelly Lightning Ward and
Acid, an Adult Red Dragon Strength, Fire Ward and Fire, a Wolf Swiftness, a Bandit Humanoid Bane.

## How some essences work in play

Spell Slot adds its slot after dnd5e
worked out the slots (Foundry 14's final phase); a new slot starts expended, and when the essence stops working
(unsocketed, the item unequipped) the slot and its charge go with it.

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

## All essences

Each kind with every level; kinds that differ only by their type show one of them. Every single essence is in
[ESSENCES.md](ESSENCES.md). *Generated.*

<!-- essences:start -->
<details><summary><b>Weapons</b></summary>

| | Essence | Level | Price (worth) | Rarity | Socket | Effect |
|---|---|---|---|---|---|---|
| <img src="icons/essences/might-1.webp" width="64" alt=""> | Might Essence II | II | 300 gp (3) | uncommon | faint | Attack rolls with this weapon +1. |
| <img src="icons/essences/might-2.webp" width="64" alt=""> | Might Essence IV | IV | 2,200 gp (22) | rare | strong | Attack rolls with this weapon +2. |
| <img src="icons/essences/might-3.webp" width="64" alt=""> | Might Essence VI | VI | 22,000 gp (220) | very rare | mythic | Attack rolls with this weapon +3. |
| <img src="icons/essences/edge-1.webp" width="64" alt=""> | Edge Essence I | I | 100 gp (1) | common | faint | Damage rolls with this weapon +1. |
| <img src="icons/essences/edge-2.webp" width="64" alt=""> | Edge Essence II | II | 300 gp (3) | uncommon | faint | Damage rolls with this weapon +2. |
| <img src="icons/essences/edge-3.webp" width="64" alt=""> | Edge Essence III | III | 900 gp (9) | uncommon | strong | Damage rolls with this weapon +3. |
| <img src="icons/essences/honed-1.webp" width="64" alt=""> | Honed Essence III | III | 500 gp (5) | uncommon | strong | Attack and damage rolls with this weapon (magical bonus) +1. |
| <img src="icons/essences/honed-2.webp" width="64" alt=""> | Honed Essence V | V | 4,200 gp (42) | rare | strong | Attack and damage rolls with this weapon (magical bonus) +2. |
| <img src="icons/essences/honed-3.webp" width="64" alt=""> | Honed Essence VII | VII | 42,000 gp (420) | very rare | mythic | Attack and damage rolls with this weapon (magical bonus) +3. |
| | **Fire**: the same for each of the 13 damage types | | | | | |
| <img src="icons/essences/fire-1.webp" width="64" alt=""> | Fire Essence I | I | 80 gp (1) | common | faint | A hit with this weapon deals 1 extra fire damage. |
| <img src="icons/essences/fire-2.webp" width="64" alt=""> | Fire Essence II | II | 260 gp (3) | uncommon | faint | A hit with this weapon deals 1d4 extra fire damage. |
| <img src="icons/essences/fire-3.webp" width="64" alt=""> | Fire Essence III | III | 780 gp (9) | uncommon | strong | A hit with this weapon deals 1d6 extra fire damage. |
| <img src="icons/essences/fire-4.webp" width="64" alt=""> | Fire Essence IV | IV | 2,400 gp (27) | rare | strong | A hit with this weapon deals 2d4 extra fire damage. |
| <img src="icons/essences/fire-5.webp" width="64" alt=""> | Fire Essence V | V | 7,200 gp (81) | rare | strong | A hit with this weapon deals 2d6 extra fire damage. |
| <img src="icons/essences/fire-6.webp" width="64" alt=""> | Fire Essence VI | VI | 21,600 gp (243) | very rare | mythic | A hit with this weapon deals 3d6 extra fire damage. |
| <img src="icons/essences/fire-7.webp" width="64" alt=""> | Fire Essence VII | VII | 64,800 gp (729) | very rare | mythic | A hit with this weapon deals 4d6 extra fire damage. |
| <img src="icons/essences/fire-8.webp" width="64" alt=""> | Fire Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | A hit with this weapon deals 5d6 extra fire damage. |
| | **Undead Bane**: the same against each of the 14 creature types | | | | | |
| <img src="icons/essences/bane-undead-1.webp" width="64" alt=""> | Undead Bane Essence I | I | 60 gp (1) | common | faint | A hit with this weapon against an undead deals 1d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-2.webp" width="64" alt=""> | Undead Bane Essence II | II | 220 gp (3) | uncommon | faint | A hit with this weapon against an undead deals 2d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-3.webp" width="64" alt=""> | Undead Bane Essence III | III | 660 gp (9) | uncommon | strong | A hit with this weapon against an undead deals 3d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-4.webp" width="64" alt=""> | Undead Bane Essence IV | IV | 2,000 gp (27) | rare | strong | A hit with this weapon against an undead deals 4d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-5.webp" width="64" alt=""> | Undead Bane Essence V | V | 6,000 gp (81) | rare | strong | A hit with this weapon against an undead deals 5d6 extra damage of the weapon's type. |
| <img src="icons/essences/bane-undead-6.webp" width="64" alt=""> | Undead Bane Essence VI | VI | 18,000 gp (243) | very rare | mythic | A hit with this weapon against an undead deals 6d6 extra damage of the weapon's type. |

</details>

<details><summary><b>Armor and shields</b></summary>

| | Essence | Level | Price (worth) | Rarity | Socket | Effect |
|---|---|---|---|---|---|---|
| <img src="icons/essences/warding-1.webp" width="64" alt=""> | Warding Essence III | III | 400 gp (4) | uncommon | strong | Armor Class +1. |
| <img src="icons/essences/warding-2.webp" width="64" alt=""> | Warding Essence V | V | 4,000 gp (40) | rare | strong | Armor Class +2. |
| <img src="icons/essences/warding-3.webp" width="64" alt=""> | Warding Essence VII | VII | 40,000 gp (400) | very rare | mythic | Armor Class +3. |
| | **Fire Ward**: the same for each of the 13 damage types | | | | | |
| <img src="icons/essences/ward-fire-1.webp" width="64" alt=""> | Fire Ward Essence I | I | 75 gp (1) | common | faint | Fire damage you take is reduced by 2. |
| <img src="icons/essences/ward-fire-2.webp" width="64" alt=""> | Fire Ward Essence II | II | 250 gp (3) | uncommon | faint | Fire damage you take is reduced by 5. |
| <img src="icons/essences/ward-fire-3.webp" width="64" alt=""> | Fire Ward Essence III | III | 750 gp (9) | uncommon | strong | Fire damage you take is reduced by 9. |
| <img src="icons/essences/ward-fire-4.webp" width="64" alt=""> | Fire Ward Essence IV | IV | 2,300 gp (27) | rare | strong | Fire damage you take is reduced by 12. |
| <img src="icons/essences/ward-fire-5.webp" width="64" alt=""> | Fire Ward Essence V | V | 6,900 gp (81) | rare | strong | Fire damage you take is reduced by 15. |
| <img src="icons/essences/ward-fire-6.webp" width="64" alt=""> | Fire Ward Essence VI | VI | 20,700 gp (243) | very rare | mythic | Fire damage you take is reduced by 20. |
| <img src="icons/essences/ward-fire-7.webp" width="64" alt=""> | Fire Ward Essence VII | VII | 62,100 gp (729) | very rare | mythic | Fire damage you take is reduced by 25. |
| <img src="icons/essences/ward-fire-8.webp" width="64" alt=""> | Fire Ward Essence VIII | VIII | 186,300 gp (2187) | legendary | mythic | Fire damage you take is reduced by 30. |
| <img src="icons/essences/blur-1.webp" width="64" alt=""> | Blur Essence I | I | 100 gp (1) | common | faint | A hit against you misses on a 5 % chance. |
| <img src="icons/essences/blur-2.webp" width="64" alt=""> | Blur Essence II | II | 300 gp (3) | uncommon | faint | A hit against you misses on a 10 % chance. |
| <img src="icons/essences/blur-3.webp" width="64" alt=""> | Blur Essence III | III | 900 gp (9) | uncommon | strong | A hit against you misses on a 15 % chance. |
| <img src="icons/essences/blur-4.webp" width="64" alt=""> | Blur Essence IV | IV | 2,700 gp (27) | rare | strong | A hit against you misses on a 20 % chance. |
| <img src="icons/essences/blur-5.webp" width="64" alt=""> | Blur Essence V | V | 8,100 gp (81) | rare | strong | A hit against you misses on a 25 % chance. |
| <img src="icons/essences/blur-6.webp" width="64" alt=""> | Blur Essence VI | VI | 24,300 gp (243) | very rare | mythic | A hit against you misses on a 30 % chance. |
| <img src="icons/essences/blur-7.webp" width="64" alt=""> | Blur Essence VII | VII | 72,900 gp (729) | very rare | mythic | A hit against you misses on a 35 % chance. |
| <img src="icons/essences/blur-8.webp" width="64" alt=""> | Blur Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | A hit against you misses on a 40 % chance. |
| <img src="icons/essences/missileward-1.webp" width="64" alt=""> | Missile Ward Essence II | II | 300 gp (3) | uncommon | faint | Your Armor Class against ranged attacks +1. |
| <img src="icons/essences/missileward-2.webp" width="64" alt=""> | Missile Ward Essence III | III | 900 gp (9) | uncommon | strong | Your Armor Class against ranged attacks +2. |
| <img src="icons/essences/missileward-3.webp" width="64" alt=""> | Missile Ward Essence IV | IV | 2,700 gp (27) | rare | strong | Your Armor Class against ranged attacks +3. |
| <img src="icons/essences/missileward-4.webp" width="64" alt=""> | Missile Ward Essence V | V | 8,100 gp (81) | rare | strong | Your Armor Class against ranged attacks +4. |
| <img src="icons/essences/missileward-5.webp" width="64" alt=""> | Missile Ward Essence VI | VI | 24,300 gp (243) | very rare | mythic | Your Armor Class against ranged attacks +5. |
| <img src="icons/essences/spellward-1.webp" width="64" alt=""> | Spell Ward Essence I | I | 80 gp (1) | common | faint | Saving throws against spells +1. |
| <img src="icons/essences/spellward-2.webp" width="64" alt=""> | Spell Ward Essence II | II | 260 gp (3) | uncommon | faint | Saving throws against spells +2. |
| <img src="icons/essences/spellward-3.webp" width="64" alt=""> | Spell Ward Essence III | III | 780 gp (9) | uncommon | strong | Saving throws against spells +3. |
| <img src="icons/essences/spellward-4.webp" width="64" alt=""> | Spell Ward Essence IV | IV | 2,400 gp (27) | rare | strong | Saving throws against spells +4. |
| <img src="icons/essences/spellward-5.webp" width="64" alt=""> | Spell Ward Essence V | V | 7,200 gp (81) | rare | strong | Saving throws against spells +5. |

</details>

<details><summary><b>Worn gear</b></summary>

| | Essence | Level | Price (worth) | Rarity | Socket | Effect |
|---|---|---|---|---|---|---|
| <img src="icons/essences/resolve-1.webp" width="64" alt=""> | Resolve Essence II | II | 200 gp (2) | uncommon | faint | Saving throws +1. |
| <img src="icons/essences/resolve-2.webp" width="64" alt=""> | Resolve Essence IV | IV | 2,000 gp (20) | rare | strong | Saving throws +2. |
| <img src="icons/essences/resolve-3.webp" width="64" alt=""> | Resolve Essence VI | VI | 20,000 gp (200) | very rare | mythic | Saving throws +3. |
| <img src="icons/essences/spellstrike-1.webp" width="64" alt=""> | Spellstrike Essence II | II | 200 gp (2) | uncommon | faint | Spell attack rolls +1. |
| <img src="icons/essences/spellstrike-2.webp" width="64" alt=""> | Spellstrike Essence IV | IV | 2,000 gp (20) | rare | strong | Spell attack rolls +2. |
| <img src="icons/essences/spellstrike-3.webp" width="64" alt=""> | Spellstrike Essence VI | VI | 20,000 gp (200) | very rare | mythic | Spell attack rolls +3. |
| <img src="icons/essences/spellbind-1.webp" width="64" alt=""> | Spellbind Essence II | II | 200 gp (2) | uncommon | faint | Spell save DC +1. |
| <img src="icons/essences/spellbind-2.webp" width="64" alt=""> | Spellbind Essence IV | IV | 2,000 gp (20) | rare | strong | Spell save DC +2. |
| <img src="icons/essences/spellbind-3.webp" width="64" alt=""> | Spellbind Essence VI | VI | 20,000 gp (200) | very rare | mythic | Spell save DC +3. |
| <img src="icons/essences/focus-1.webp" width="64" alt=""> | Focus Essence III | III | 400 gp (4) | uncommon | strong | Spell attack rolls and spell save DC +1. |
| <img src="icons/essences/focus-2.webp" width="64" alt=""> | Focus Essence V | V | 4,000 gp (40) | rare | strong | Spell attack rolls and spell save DC +2. |
| <img src="icons/essences/focus-3.webp" width="64" alt=""> | Focus Essence VII | VII | 40,000 gp (400) | very rare | mythic | Spell attack rolls and spell save DC +3. |
| <img src="icons/essences/vitality-1.webp" width="64" alt=""> | Vitality Essence I | I | 50 gp (1) | common | faint | Your hit point maximum increases by 0.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-2.webp" width="64" alt=""> | Vitality Essence II | II | 200 gp (3) | uncommon | faint | Your hit point maximum increases by 1 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-3.webp" width="64" alt=""> | Vitality Essence III | III | 600 gp (9) | uncommon | strong | Your hit point maximum increases by 1.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-4.webp" width="64" alt=""> | Vitality Essence IV | IV | 1,800 gp (27) | rare | strong | Your hit point maximum increases by 2 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-5.webp" width="64" alt=""> | Vitality Essence V | V | 5,400 gp (81) | rare | strong | Your hit point maximum increases by 2.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-6.webp" width="64" alt=""> | Vitality Essence VI | VI | 16,200 gp (243) | very rare | mythic | Your hit point maximum increases by 3 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-7.webp" width="64" alt=""> | Vitality Essence VII | VII | 48,600 gp (729) | very rare | mythic | Your hit point maximum increases by 4 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-8.webp" width="64" alt=""> | Vitality Essence VIII | VIII | 145,800 gp (2187) | legendary | mythic | Your hit point maximum increases by 5 for each of your levels (rounded down). |
| <img src="icons/essences/renewal-1.webp" width="64" alt=""> | Renewal Essence I | I | 80 gp (1) | common | faint | At the start of your turn in combat you gain 1 temporary hit points. |
| <img src="icons/essences/renewal-2.webp" width="64" alt=""> | Renewal Essence II | II | 260 gp (3) | uncommon | faint | At the start of your turn in combat you gain 2 temporary hit points. |
| <img src="icons/essences/renewal-3.webp" width="64" alt=""> | Renewal Essence III | III | 780 gp (9) | uncommon | strong | At the start of your turn in combat you gain 3 temporary hit points. |
| <img src="icons/essences/renewal-4.webp" width="64" alt=""> | Renewal Essence IV | IV | 2,400 gp (27) | rare | strong | At the start of your turn in combat you gain 4 temporary hit points. |
| <img src="icons/essences/renewal-5.webp" width="64" alt=""> | Renewal Essence V | V | 7,200 gp (81) | rare | strong | At the start of your turn in combat you regain 1 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-6.webp" width="64" alt=""> | Renewal Essence VI | VI | 21,600 gp (243) | very rare | mythic | At the start of your turn in combat you regain 2 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-7.webp" width="64" alt=""> | Renewal Essence VII | VII | 64,800 gp (729) | very rare | mythic | At the start of your turn in combat you regain 3 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-8.webp" width="64" alt=""> | Renewal Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | At the start of your turn in combat you regain 5 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/swiftness-1.webp" width="64" alt=""> | Swiftness Essence I | I | 80 gp (1) | common | faint | Your walking speed increases by 5 feet. |
| <img src="icons/essences/swiftness-2.webp" width="64" alt=""> | Swiftness Essence II | II | 260 gp (3) | uncommon | faint | Your walking speed increases by 10 feet. |
| <img src="icons/essences/swiftness-3.webp" width="64" alt=""> | Swiftness Essence III | III | 780 gp (9) | uncommon | strong | Your walking speed increases by 15 feet. |
| <img src="icons/essences/swiftness-4.webp" width="64" alt=""> | Swiftness Essence IV | IV | 2,400 gp (27) | rare | strong | Your walking speed increases by 20 feet. |
| <img src="icons/essences/swiftness-5.webp" width="64" alt=""> | Swiftness Essence V | V | 7,200 gp (81) | rare | strong | Your walking speed increases by 30 feet. |
| <img src="icons/essences/swiftness-6.webp" width="64" alt=""> | Swiftness Essence VI | VI | 21,600 gp (243) | very rare | mythic | Your walking speed increases by 40 feet. |
| <img src="icons/essences/swiftness-7.webp" width="64" alt=""> | Swiftness Essence VII | VII | 64,800 gp (729) | very rare | mythic | Your walking speed increases by 50 feet. |
| <img src="icons/essences/swiftness-8.webp" width="64" alt=""> | Swiftness Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | Your walking speed increases by 60 feet. |
| <img src="icons/essences/swimming-1.webp" width="64" alt=""> | Swimming Essence I | I | 60 gp (1) | common | faint | You have a swimming speed of 10 feet. |
| <img src="icons/essences/swimming-2.webp" width="64" alt=""> | Swimming Essence II | II | 220 gp (3) | uncommon | faint | You have a swimming speed of 20 feet. |
| <img src="icons/essences/swimming-3.webp" width="64" alt=""> | Swimming Essence III | III | 660 gp (9) | uncommon | strong | You have a swimming speed of 30 feet. |
| <img src="icons/essences/swimming-4.webp" width="64" alt=""> | Swimming Essence IV | IV | 2,000 gp (27) | rare | strong | You have a swimming speed of 40 feet. |
| <img src="icons/essences/swimming-5.webp" width="64" alt=""> | Swimming Essence V | V | 6,000 gp (81) | rare | strong | You have a swimming speed of 60 feet. |
| <img src="icons/essences/climbing-1.webp" width="64" alt=""> | Climbing Essence I | I | 60 gp (1) | common | faint | You have a climbing speed of 10 feet. |
| <img src="icons/essences/climbing-2.webp" width="64" alt=""> | Climbing Essence II | II | 220 gp (3) | uncommon | faint | You have a climbing speed of 20 feet. |
| <img src="icons/essences/climbing-3.webp" width="64" alt=""> | Climbing Essence III | III | 660 gp (9) | uncommon | strong | You have a climbing speed of 30 feet. |
| <img src="icons/essences/climbing-4.webp" width="64" alt=""> | Climbing Essence IV | IV | 2,000 gp (27) | rare | strong | You have a climbing speed of 40 feet. |
| <img src="icons/essences/climbing-5.webp" width="64" alt=""> | Climbing Essence V | V | 6,000 gp (81) | rare | strong | You have a climbing speed of 60 feet. |
| <img src="icons/essences/alertness-1.webp" width="64" alt=""> | Alertness Essence I | I | 80 gp (1) | common | faint | Initiative +1. |
| <img src="icons/essences/alertness-2.webp" width="64" alt=""> | Alertness Essence II | II | 260 gp (3) | uncommon | faint | Initiative +2. |
| <img src="icons/essences/alertness-3.webp" width="64" alt=""> | Alertness Essence III | III | 780 gp (9) | uncommon | strong | Initiative +3. |
| <img src="icons/essences/alertness-4.webp" width="64" alt=""> | Alertness Essence IV | IV | 2,400 gp (27) | rare | strong | Initiative +4. |
| <img src="icons/essences/alertness-5.webp" width="64" alt=""> | Alertness Essence V | V | 7,200 gp (81) | rare | strong | Initiative +5. |
| | **Stealth**: the same for each skill | | | | | |
| <img src="icons/essences/skill-ste-1.webp" width="64" alt=""> | Stealth Essence I | I | 50 gp (1) | common | faint | Stealth checks +2. |
| <img src="icons/essences/skill-ste-2.webp" width="64" alt=""> | Stealth Essence II | II | 200 gp (3) | uncommon | faint | Stealth checks +5. |
| <img src="icons/essences/skill-ste-3.webp" width="64" alt=""> | Stealth Essence III | III | 600 gp (9) | uncommon | strong | Stealth checks +7. |
| <img src="icons/essences/skill-ste-4.webp" width="64" alt=""> | Stealth Essence IV | IV | 1,800 gp (27) | rare | strong | Stealth checks +10. |
| | **Strength**: the same for each ability | | | | | |
| <img src="icons/essences/ability-str-1.webp" width="64" alt=""> | Strength Essence I | I | 60 gp (1) | common | faint | Strength checks, and so every skill of Strength, +1. |
| <img src="icons/essences/ability-str-2.webp" width="64" alt=""> | Strength Essence II | II | 220 gp (3) | uncommon | faint | Strength checks, and so every skill of Strength, +3. |
| <img src="icons/essences/ability-str-3.webp" width="64" alt=""> | Strength Essence III | III | 660 gp (9) | uncommon | strong | Strength checks, and so every skill of Strength, +5. |
| <img src="icons/essences/ability-str-4.webp" width="64" alt=""> | Strength Essence IV | IV | 2,000 gp (27) | rare | strong | Strength checks, and so every skill of Strength, +7. |
| <img src="icons/essences/spellslot-1.webp" width="64" alt=""> | Spell Slot Essence I | I | 100 gp (1) | common | faint | You have one extra spell slot of level 1. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-2.webp" width="64" alt=""> | Spell Slot Essence II | II | 300 gp (3) | uncommon | faint | You have one extra spell slot of level 2. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-3.webp" width="64" alt=""> | Spell Slot Essence III | III | 900 gp (9) | uncommon | strong | You have one extra spell slot of level 3. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-4.webp" width="64" alt=""> | Spell Slot Essence IV | IV | 2,700 gp (27) | rare | strong | You have one extra spell slot of level 4. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-5.webp" width="64" alt=""> | Spell Slot Essence V | V | 8,100 gp (81) | rare | strong | You have one extra spell slot of level 5. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-6.webp" width="64" alt=""> | Spell Slot Essence VI | VI | 24,300 gp (243) | very rare | mythic | You have one extra spell slot of level 6. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-7.webp" width="64" alt=""> | Spell Slot Essence VII | VII | 72,900 gp (729) | very rare | mythic | You have one extra spell slot of level 7. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/spellslot-8.webp" width="64" alt=""> | Spell Slot Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | You have one extra spell slot of level 8. A new slot starts expended and returns on a long rest. |
| <img src="icons/essences/darkvision-1.webp" width="64" alt=""> | Darkvision Essence I | I | 60 gp (1) | common | faint | You have darkvision out to 10 feet. |
| <img src="icons/essences/darkvision-2.webp" width="64" alt=""> | Darkvision Essence II | II | 220 gp (3) | uncommon | faint | You have darkvision out to 30 feet. |
| <img src="icons/essences/darkvision-3.webp" width="64" alt=""> | Darkvision Essence III | III | 660 gp (9) | uncommon | strong | You have darkvision out to 60 feet. |
| <img src="icons/essences/darkvision-4.webp" width="64" alt=""> | Darkvision Essence IV | IV | 2,000 gp (27) | rare | strong | You have darkvision out to 90 feet. |
| <img src="icons/essences/darkvision-5.webp" width="64" alt=""> | Darkvision Essence V | V | 6,000 gp (81) | rare | strong | You have darkvision out to 120 feet. |
| <img src="icons/essences/tremorsense-2.webp" width="64" alt=""> | Tremorsense Essence II | II | 260 gp (3) | uncommon | faint | You have tremorsense out to 5 feet. |
| <img src="icons/essences/tremorsense-3.webp" width="64" alt=""> | Tremorsense Essence III | III | 780 gp (9) | uncommon | strong | You have tremorsense out to 10 feet. |
| <img src="icons/essences/tremorsense-4.webp" width="64" alt=""> | Tremorsense Essence IV | IV | 2,400 gp (27) | rare | strong | You have tremorsense out to 15 feet. |
| <img src="icons/essences/tremorsense-5.webp" width="64" alt=""> | Tremorsense Essence V | V | 7,200 gp (81) | rare | strong | You have tremorsense out to 20 feet. |
| <img src="icons/essences/tremorsense-6.webp" width="64" alt=""> | Tremorsense Essence VI | VI | 21,600 gp (243) | very rare | mythic | You have tremorsense out to 30 feet. |
| <img src="icons/essences/tremorsense-7.webp" width="64" alt=""> | Tremorsense Essence VII | VII | 64,800 gp (729) | very rare | mythic | You have tremorsense out to 60 feet. |
| <img src="icons/essences/blindsight-3.webp" width="64" alt=""> | Blindsight Essence III | III | 780 gp (9) | uncommon | strong | You have blindsight out to 5 feet. |
| <img src="icons/essences/blindsight-4.webp" width="64" alt=""> | Blindsight Essence IV | IV | 2,400 gp (27) | rare | strong | You have blindsight out to 10 feet. |
| <img src="icons/essences/blindsight-5.webp" width="64" alt=""> | Blindsight Essence V | V | 7,200 gp (81) | rare | strong | You have blindsight out to 15 feet. |
| <img src="icons/essences/blindsight-6.webp" width="64" alt=""> | Blindsight Essence VI | VI | 21,600 gp (243) | very rare | mythic | You have blindsight out to 20 feet. |
| <img src="icons/essences/blindsight-7.webp" width="64" alt=""> | Blindsight Essence VII | VII | 64,800 gp (729) | very rare | mythic | You have blindsight out to 30 feet. |
| <img src="icons/essences/blindsight-8.webp" width="64" alt=""> | Blindsight Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | You have blindsight out to 60 feet. |
| <img src="icons/essences/truesight-5.webp" width="64" alt=""> | Truesight Essence V | V | 7,100 gp (81) | rare | strong | You have truesight out to 10 feet. |
| <img src="icons/essences/truesight-6.webp" width="64" alt=""> | Truesight Essence VI | VI | 21,300 gp (243) | very rare | mythic | You have truesight out to 20 feet. |
| <img src="icons/essences/truesight-7.webp" width="64" alt=""> | Truesight Essence VII | VII | 63,900 gp (729) | very rare | mythic | You have truesight out to 30 feet. |
| <img src="icons/essences/truesight-8.webp" width="64" alt=""> | Truesight Essence VIII | VIII | 191,700 gp (2187) | legendary | mythic | You have truesight out to 60 feet. |

</details>

<!-- essences:end -->
