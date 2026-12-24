# Beaver's Imbued Gear: game rules

The rules behind [Beaver's Imbued Gear](README.md). The tables marked *generated* come from the module's own code
(`pnpm essences`), so they are always what the module does.

- [Sockets](#sockets)
- [Essences: level, worth, rarity](#essences-level-worth-rarity)
- [Flaws](#flaws)
- [Recipes](#recipes)
- [Loot: gear and essences from a body](#loot-gear-and-essences-from-a-body)
- [Trophies](#trophies)
- [How some essences work in play](#how-some-essences-work-in-play)
- [All essences](#all-essences)

What a body gives, for every CR and mode, and the chance of every trophy: [ECONOMY.md](ECONOMY.md) (generated too,
`pnpm balance`); every single essence: [ESSENCES.md](ESSENCES.md).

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
  bonuses **+1/+2/+3** need **ten** of the step before (Might +1 → +2 eight, Honed +1 → +2 nine: a meld never makes worth, so its count rounds up; Edge three: its +1/+2/+3
  damage is priced like the extra damage dice, levels I/II/III). A step over several
  levels always takes at least 3 per level.
- **Every essence is named by its level**: Might +1 is worth 3, so it is *Might Essence II*; its description says
  what it does.
- **Worth**, counted in level I essences, decides the level, the rarity and the socket it fits.
  The numbers follow the DMG: each rarity is about ten times the price of the one before, so two levels make one
  rarity, and a +N essence is priced like a +N magic item. Each level's effect is priced by DMG items that do the
  same (Vicious Weapon, Dragon Slayer, Goggles of Night, Gloves of Thievery, Ring of Swimming, …).

**A level is a band of worth.** It holds up to the worth of a plain essence of that level, so every melding step
ends in a higher level; the level is the orb an essence shows, its rarity and its recipe DCs.

| Level | I | II | III | IV | V | VI | VII | VIII |
|---|---|---|---|---|---|---|---|---|
| holds worth | 1 | 2–3 | 4–9 | 10–27 | 28–81 | 82–243 | 244–729 | 730+ |
| rarity | common | uncommon | uncommon | rare | rare | very rare | very rare | legendary |
| smallest socket | faint | faint | strong | strong | strong | mythic | mythic | mythic |

The bonus essences (+1 / +2 / +3) by their level and worth. Their bonus by rarity is the DMG's maximum bonus (Magic Item
Power by Rarity: uncommon +1, rare +2, very rare +3, legendary +4); an ability's checks reach +4 at VIII:

| | +1 | +2 | +3 |
|---|---|---|---|
| Edge (damage, priced like the first steps of Fire) | I · worth 1 | II · 3 | III · 9 |
| Might (to hit) | II · 3 | IV · 22 | VI · 220 |
| Honed (one Might + two Edge) | III · 5 | V · 42 | VII · 420 |
| Warding | III · 4 | V · 40 | VII · 400 |
| Resolve, Spellstrike, Spellbind | III · 6 | V · 60 | VII · 600 |
| Focus | IV · 12 | VI · 120 | VIII · 1,200 |
| Deflection (Warding + Resolve, worn gear) | V · 36 | VII · 360 | VIII · 3,600 |
| Missile Ward (Armor Class against ranged attacks, a level below Warding) | II · 3 | IV · 27 | VI · 243 |
| An ability's checks, and so its skills (+4: VIII · 2,187) | II · 3 | IV · 27 | VI · 243 |

**Skills** (1.5.0): +1, +3, +5 at I–III, then advantage at IV, advantage and +2 / +4 / +6 at V–VII. The DMG prices one
skill's +5 (Gloves of Thievery) and its advantage (Boots of Elvenkind) alike, uncommon, 400 gp, without attunement: a
skill's III costs 420 gp. Advantage meets dnd5e's own roll modes, so it cancels a disadvantage (heavy armor on
Stealth).

**Only the highest of an essence works** (1.5.0). Two of the same essence never add up, whatever their levels: a
Stealth III and a Stealth IV give only the IV. Different essences add up: a Stealth III and a Dexterity IV give +5 and
+2, Warding and Deflection both raise the Armor Class. Like the PHB's rule for the same spell ("the most potent
effect applies"):
- what an essence gives its owner (worn gear, armor): the highest over all the owner's items; the weaker one shows as
  suppressed on its item
- what an essence gives its weapon or armor: the highest in that item. Another weapon is another item: an attack uses
  one
- only against a creature type (a narrow essence): the narrow ones of one type compete with each other; against that
  type the plain and the narrow one of an essence meet in the roll, and only the higher counts (a plain Fire III and a
  Fire VI only against undead: against a zombie only the 3d6, against a wolf the 1d6)
- not a Spell Slot (for now): each one is a slot of its own, two give two slots

**Priced by the DMG without attunement (1.4.0).** The DMG gives the same rarity to an item with and without
attunement (Vicious Weapon and Flame Tongue, Ring and Armor of Resistance, Boots and Cloak of Elvenkind), the attuned
one with a little more power: so attunement is a flaw of one level (see [Flaws](#flaws)), and an essence is priced by
the DMG item without attunement where there is one (the extra damage: the Vicious Weapon, 2d6 rare). Where the DMG has
only items that need attunement, the plain essence is a level more and the attuned one costs what the item does:
Blur, Spell Ward, Renewal, Tremorsense, Blindsight, Truesight, the abilities' checks and Scores, Resolve, Spellstrike,
Spellbind and Focus (Rod of the Pact Keeper +1: Focus +1 attuned, uncommon). Their steps beyond VIII exist only
attuned (legendary magic comes with attunement, as in the DMG). **Vicious** is the extra damage of the weapon's own
type, priced like the other extra damage; against one creature type it is Vicious with the flaw "only against" (Dragon
Slayer: +1 and 3d6 against dragons, rare: Vicious VI only against dragons is V).
**Swimming** follows the Ring of Swimming (40 feet, uncommon): level III. A power in a slot it does not belong to costs
more: two levels for a combat power (Deflection: Armor Class in worn gear), one for the rest (Bound Resistance).
Resistance is priced by the Ring of Resistance (rare, no attunement): IV in armor, V bound in worn gear; bludgeoning,
piercing and slashing two levels more (VI, VII), as most attacks deal one of them.

**Ward, Resistance, Immunity (1.4.0).** A Ward takes a flat amount off each hit, a Resistance halves it, an Immunity
takes all. Against a typical fire hit of each tier (about 10 / 20 / 35 / 55) Ward and Resistance are a fair choice (Ward
IV is better below 24 a hit, Resistance above, and it grows with the monsters), and an Immunity is better than every
Ward. So an element's Ward ends at V, and its **Immunity** is VI (armor), melded from three Ward V or nine Resistances
(Periapt of Proof against Poison: rare, attuned); **Bound Immunity** VII in worn gear. Bludgeoning, piercing and
slashing keep Ward I–VIII and have no immunity: their hits are smaller, and with flaws a slashing immunity would be
rare. Binding to the body pays the wrong slot with Resolve (Deflection, Bound Resistance and Bound Immunity take a
higher Resolve), so **no recipe makes worth**: a meld, branch, fusion or flaw out gives at most what goes in.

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
| Blur, Spell Slot, Force, Radiant, Bound Resistance | top | 100 | 300 | 900 |
| other damage, elemental wards, Resistance, Ability Scores, Renewal, Swiftness, Alertness, Spell Ward, the senses | 80 % | 80 | 260 | 780 |
| Poison (damage), Abilities, Swimming, Climbing, Darkvision | 60 % | 60 | 220 | 660 |
| Vitality | 50 % | 50 | 200 | 600 |
| Skills (III at the Gloves of Thievery's 400 gp) | ⅙ | 20 | 140 | 420 |
| the bonus essences (+1 / +2 / +3, Deflection) and Missile Ward | 100 gp per worth, like the DMG's +N items | | | |

- An imbued item's rarity follows the worth of its essences, its price adds their prices.
- **Magic:** an item counts as magical (past resistance to nonmagical attacks) once what is imbued in it reaches
  level III, worth 4: a Fire Essence I alone does not make a sword magical, Fire I and Might II together do. A magical
  item stays magical.

## Flaws

A **flaw** is a condition on an essence or a trophy, never an essence of its own. The piece keeps its name and does
what it always does; a small icon on it shows the flaw. It counts as fewer levels: for its worth, its price, its rarity
and the socket it fits. So a flawed essence of a higher level can be found early, and a strong one fits a weaker
socket. A flaw is a drawback that stays: a curse is none, Remove Curse ends it.

| Flaw | Icon | Levels off | What it does |
|---|---|---|---|
| Attuned | <i class="fa-solid fa-link"></i> | 1 | It works only while its item is attuned: the item needs attunement as long as an attuned piece is in it |
| Vulnerable to an element | <i class="fa-solid fa-heart-crack"></i> | 1 | While it works you have vulnerability to that damage type (acid, cold, fire, force, lightning, necrotic, poison, psychic, radiant, thunder; never its own) |
| Vulnerable to a weapon type | <i class="fa-solid fa-heart-crack"></i> | 2 | The same for bludgeoning, piercing or slashing: monsters deal them three to four times as often (24–45 % of the SRD's monsters, an element 3–12 %) |
| Exposed to a creature type | <i class="fa-solid fa-crosshairs"></i> | 1 | While it works creatures of that type have advantage on attack rolls against you |
| Only against a creature type | <i class="fa-solid fa-bullseye"></i> | 1 | It works only against creatures of that type: the extra damage, Vicious, Might, Edge, Honed (Dragon Slayer's 3d6 against dragons costs like the Vicious Weapon's 2d6 against all) |
| Disadvantage against a creature type | <i class="fa-solid fa-hand"></i> | 1 | While it works your attack rolls against creatures of that type have disadvantage (Demon Armor) |
| Disadvantage on an ability's checks | <i class="fa-solid fa-circle-down"></i> | 1 | While it works that ability's checks, and so all its skills, have disadvantage |
| Disadvantage on Perception or Stealth | <i class="fa-solid fa-circle-down"></i> | 1 | While it works that skill has disadvantage (Perception: your passive −5); other single skills are too small to be a flaw |
| Disadvantage on a save | <i class="fa-solid fa-shield-halved"></i> | 1 (Strength, Intelligence, Charisma), 2 (Dexterity, Constitution, Wisdom) | While it works those saving throws have disadvantage |

Exposed, disadvantage against and only against: aberrations, beasts, celestials, constructs, dragons, elementals, fey, fiends, giants,
humanoids, monstrosities, undead (the types of 3 % or more of the SRD's monsters).

- **The flaw stays in the piece.** Unsocketed, sold, bought or socketed again, it keeps its flaws and its flawed
  price.
- **Flaws are found**, never added by a recipe. A Gamemaster can set them on an essence or a trophy
  (`game.modules.get("beavers-imbued-gear").api.setFlaws(item, ["attuned", "exposed-undead"])`).
- **Several flaws add up**, at most 4 levels. A flaw always takes its full levels off: a flawed essence exists from
  twice its flaws' levels (attuned from II, a weapon-type vulnerability from IV, 4 levels from VIII).
- **Attunement binds the whole item.** dnd5e switches off the effects of an item that needs attunement while it is not
  attuned, and this module its enchantments too (Fire, Honed): an attuned essence switches off its neighbours with it.
  Several attuned pieces share the item's one attunement. When the last one comes out, the item needs attunement only
  if it did before.
- **Melding** takes essences of exactly the same flaws and keeps them (three attuned Fire V: one attuned Fire VI);
  different flaws never meld together.
- **A flaw out.** Meld Essences: three of the same flawed essence for each level the flaw takes off give one of the same
  level without it (three attuned Fire V: one Fire V; nine for a weapon-type vulnerability). Fuse Essences: a flawed
  essence and any trophy worth at least what the flaw takes off (attuned Fire V: worth 81 plain, 27 attuned, a trophy
  of 54 or more); the trophy is gone. An attuned-only step (IX) keeps its attunement.
- **In play, with and without midi-qol:** an essence only against a creature type joins the attack and damage rolls when
  every target is of that type (its extra damage a roll of its own type, Vicious the weapon's); exposed gives the
  attacker advantage when every target is exposed to its type, unless something says no advantage; disadvantage
  against a type gives your attack disadvantage when every target is of it; the checks, skills and saves are dnd5e's
  own disadvantage.
- **Found** (1.6.0): an essence or a magical trophy found rolls its flaws first: 20 % for a flaw, and with one 20 % for
  another while one more fits (a flaw needs twice its levels). A flawed one is cheaper, so it is found more often
  ([Loot](#essences), [Trophies](#trophies)): about one essence in three that drops is flawed. Which flaw: attuned
  40 %, vulnerable 20 % (an element twice as often as a weapon type), exposed, disadvantage against a type, on checks
  (an ability's, or Perception, Stealth) and on a save 10 % each; an essence aimed at a target (the extra damage,
  Vicious, Might, Edge, Honed): attuned 35 %, vulnerable 15 %, exposed and disadvantage against 10 % each, checks and a
  save 5 % each, only against 20 % (never a trophy). Never a drawback of its own power: no vulnerability to what it
  deals or protects against, no disadvantage on what it gives advantage on.
- **Essences from before 1.4.0** get their new names and prices once, when the Gamemaster opens the world; those whose
  plain price went up (the kinds a level more, Deflection, the physical resistances) become attuned ones, nearer
  the price they had, and the items they are in now need attunement. A Bane becomes Vicious of the same dice, only
  against its creature type (attuned where it can be; Bane VI's 6d6 becomes Vicious VIII's 5d6); an elemental Ward VI,
  VII or VIII becomes one, three or nine Immunity VI (the same worth; beyond the one a socket holds, to the owner).

## Recipes

In the compendium "Imbuing" (folder "Beaver's Imbued Gear").

| Recipe | | Check | On a fail |
|---|---|---|---|
| Imbue Weapon / Armor / Gear | an essence into a free socket it fits | Jeweler's Tools or Arcana, DC 10 + 2 per melding step of its worth | nothing is lost |
| Unsocket | choose an essence: it comes out, the socket stays empty | none | — (1%, a d100 in chat: the item breaks, every essence in it comes back) |
| Upgrade Socket | **at a forge**: an empty socket one tier up (200 / 2000 gp) | the tool that fits the item, DC 15 / 20 | half the price is lost |
| Add Socket | **at a forge**: a new faint socket (100 gp, at most 6); 1% (a d100 in chat, only after the check passed): the item breaks, every essence in it comes back | the tool, DC 12 + 3 per socket the item has | half the price is lost |
| Meld Essences | 3 of a level → 1 of the next (9 where a kind skips a level: an ability's checks, Missile Ward); 10 of a bonus → the next bonus (+1 → +2 → +3; Might +1 eight, Honed +1 nine); or a branch: 3 Ward III → that Resistance (bludgeoning, piercing, slashing: 3 Ward V), 3 Ward V of an element or 9 of its Resistance → that Immunity VI, 9 of an ability's checks II → that ability's Score III; or a flaw out: 3 of the same flawed essence per level the flaw takes off → 1 of the same level without it | Alchemist's Supplies or Arcana, DC 5 + 2 × the level of the result | nothing is lost |
| Fuse Essences | one Might +1 + two Edge +1 → Honed +1, Spellstrike + Spellbind → Focus of the same bonus; Warding + Resolve → Deflection (+1: Resolve +2; +2: Resolve +3; +3: six Resolve +3); a Resistance + Resolve +2 → its Bound Resistance (bludgeoning, piercing, slashing Resolve +3), an Immunity + Resolve +3 → its Bound Immunity (worn gear); a flawed essence + any trophy worth what the flaw takes off → the essence without it | the same | nothing is lost |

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
creature (its flag *dropsGear*). With Beaver's Looting 2.2.0, Search the Body set to *always* in the Loot section of its
sheet makes it drop gear too; items dropped onto that section are found by the search and roll their sockets by the
creature's challenge rating (unless they have sockets already).

- The setting **Loot from bodies** decides how generous the gear is (the essences have their own setting, below):

  | | Low | Normal (default) | High |
  |---|---|---|---|
  | A searched body drops one piece of gear, on top of the coins | 25 % | 35 % | 50 % |
  | A creature with legendary actions or resistance | 25 % | 70 % | always |
  | Sockets at least | none | none | 1 |
  | Sockets rolled as of loot level | the CR | CR + 2 | CR + 5 |
  | Strong and mythic sockets | as the table | twice as often | three times as often |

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

Part of what a body is worth (in gp, Beaver's Looting) can come as essences: the more, the likelier. ECONOMY.md has
every CR, mode, level and worth; in short:

1. **A lucky find** first: an essence of the level above what the coins pay for. Its flaws first ([Flaws](#flaws)),
   then the chance: 15 % × the mode × the coins / its price after the flaws, so it is worth 15 % × the mode × the coins
   on average. It replaces one essence of the top level: it takes the price of the cheapest one (all the coins when
   they pay for none).
2. **Then from the top level** the coins pay for: an essence, its flaws first, then the chance 15 % × how often the
   cheapest essence of the level its flaws leave fits into the coins. A hit takes the plain essence's price and starts
   again from the top, a miss goes one level lower; two misses in a row end it, and it never goes lower than 3 levels
   below the top level the coins paid for at first.
3. What is left of the coins drops as coins.

- **Met alone** (legendary actions or resistance, a lair, or the only one of its kind in the fight, the dead counted):
  22.5 % instead of 15 %.
- **The setting "Magical essences"**: the lucky find's chance ×1 (Low), ×2 (Normal), ×3 (High); the rest stays.

Cheapest essence of each level: I 20 gp, II 140, III 420, IV 1,300, V 3,900, VI 11,700, VII 35,100, VIII 145,800 gp.

| CR (Normal) | Worth on average | Essences, in a group | Their share of the worth | Met alone | Their share |
|---|---|---|---|---|---|
| 5 | 34 gp | 0.3 | 49 % | 0.5 | 75 % |
| 10 | 255 gp | 2.0 | 80 % | 2.3 | 100 % |
| 20 | 7,745 gp | 3.2 | 72 % | 4.2 | 98 % |
| 30 | 74,970 gp | 2.8 | 67 % | 3.5 | 90 % |

**Which essence: what the creature stands out for.** The strongest first; several essences of one body are of
different kinds where it can, the same kind again only when nothing else fits.

| The creature | Essence |
|---|---|
| immune to a damage type | an element's Immunity (VI), then that Resistance (IV; bludgeoning, piercing and slashing VI), else that Ward |
| resists a damage type | that Ward |
| deals an element (attacks, breath) | that damage essence |
| deals only one kind of physical damage (a wolf's bite) | Bludgeoning, Piercing or Slashing |
| Multiattack with Strength or Dexterity 18 or more | Might |
| Pounce, Charge, Trample, Siege Monster | Edge |
| Parry, or a shield and Armor Class 18 or more | Missile Ward |
| Regeneration | Renewal |
| Legendary Resistance / Magic Resistance | Resolve / Spell Ward |
| an ability score of 24 or more | that ability's Score (level III and up), else that ability |
| an ability score of 20 or more | that ability |
| a skill of +10 or more; a trait that shows it (Keen Senses → Perception, Pack Tactics → Survival …) | that skill |
| Armor Class 20 or more without armor or shield (a deva, a monk) | Deflection, then Warding |
| Armor Class 20 or more | Warding |
| walks 40 ft or more / swims / climbs | Swiftness / Swimming / Climbing |
| truesight, blindsight, tremorsense, darkvision 120 ft | that sense |
| invisible, shape-shifting, incorporeal, ethereal (Etherealness, Ethereal Jaunt), Amorphous, Shadow Stealth, Nimble Escape | Blur |
| casts spells | Spellstrike (Intelligence) or Spellbind (Wisdom, Charisma); many spells: Spell Slot |
| hit points of 1.5 × the usual for its CR | Vitality |
| Dexterity 18 or more | Alertness |
| nothing of these | Vicious only against its own creature type (not an ooze or plant) |

One essence in ten is a **stray** one: any essence of its level, something a former victim of the creature carried
(the DMG: individual treasure is "left behind by the monster's previous victims"). So every essence can drop.

For example: a Troll Renewal and Constitution, a Fire Elemental Fire Resistance (level IV) or Fire Ward and Fire, an Ochre Jelly Lightning Ward and
Acid, an Adult Red Dragon Strength Score, Fire Resistance or Fire Ward and Fire, a Wolf Swiftness, a Bandit Vicious only against humanoids.

## Trophies

The trophies of Beaver's Looting (Take Trophies, 111 of them) go into sockets too, **the magical ones** (1.6.0). A
trophy is **unique**: one per item, never melded. A weapon trophy goes into a weapon, an armor trophy into armor or a
shield, a worn-gear trophy into any item with sockets. It goes in with the same recipes as an essence (Imbue Weapon,
Armor, Gear; drag it onto a socket) and comes out with Unsocket.

**Magical or not.** A trophy drops as a plain thing at Looting's price. When it first lands in an inventory it is
rolled once: its flaws first ([Flaws](#flaws); never narrow), then the chance it is magical: 15 % × Looting's trophy
value of the body's CR / its power's price after the flaws, at most 100 %; 30 % instead of 15 % for a monster met
alone. The setting **Magical trophies** counts the power's price in full (Low), half (Normal), a quarter (High), for the
chance only. Nothing is magical for sure at Normal. A plain trophy stays as Looting made it and goes into no socket; a
magical one costs its power on top, says so on its sheet and in its description, and shows a wand next to its name in
the inventory (dnd5e's property Magical too). Given on, it stays as it was rolled;
the Gamemaster can roll a trophy again on its sheet, as often as they like, and set the CR of its body there (a trophy from before
1.6.0 has none; without one the roll asks). The body's CR
and whether it was met alone come from Looting, once it writes them on the trophy; until then the trophy's own monster
and how it is usually met count. Trophies from before 1.6.0 (converted once when the Gamemaster opens the world): one in a socket stays magical
and gets its 1.6.0 power (the uses spent kept); the others are plain, the Gamemaster can roll each once.

**What a trophy is worth**: its power has a level and a price by what it does (a power of a creature of CR 1 or less
is weak: level I, 5–20 gp). The level sets its rarity, the socket it fits (I–II faint, III–V strong, VI and up
mythic) and the DC of imbuing it. The same trophy twice (in two items): only the higher one works.

| Trophy (Normal) | From | Power | Magical |
|---|---|---|---|
| Glow Gland | Giant Fire Beetle (CR 0) | I, 10 gp | 15 % |
| Hell Hound Tongue | Hell Hound (CR 3) | II, 160 gp | 24 % |
| Owlbear Feather | Owlbear (CR 3, alone) | II, 140 gp | 45 % |
| Vampire Fang | Vampire (CR 13, legendary) | IV, 1,300 gp | 66 % |
| Lich Dust | Lich (CR 21, legendary) | VI, 16,200 gp | 40 % |

Every trophy, every monster and mode: [ECONOMY.md](ECONOMY.md#trophies).

**What a trophy does** is its own, never what an essence does, and about its level: cantrips at will; a fixed spell
once a day of at most the trophy's level (a level I trophy a 1st-level spell, a level II trophy a 2nd-level spell …);
breaths, gazes and blows once a day; a defense as a **reaction once a day** against one hit. The powers are
**activities** on the item with their uses (they leave with the trophy). What needs the GM's ruling stays a sentence
(the last column). A trigger such as "on a hit" or "on a critical hit" is the player's: use the activity then.

**One-use trophies** stay in their socket when used up: their power is spent, the trophy **dim** (also when taken out
and put back). They are rekindled: the Angel Tear with **Rekindle Trophy** (a diamond worth 500 gp and a Radiant
Essence III or higher), the Phoenix Feather the same (a Fire Essence V or higher), the Jeweled Skull with **Release a
Soul** (a gem is free again), the Wail in a Bottle with **Catch a Wail** next to a dead banshee (right-click it).

<!-- trophies:start -->
<details><summary><b>Weapons</b> (28)</summary>

| Trophy | Monster (CR) | Level | Rarity | Socket | In a socket | The GM rules |
|---|---|---|---|---|---|---|
| Basilisk Eye | basilisk (3) | I | common | faint | Petrifying Gaze once a day after a critical hit: the target makes a Constitution save (DC 11). |  |
| Cave Fisher Filament | cave fisher (3) | I | common | faint | Tether once a day on a thrown or ranged hit: Strength save (DC 11). |  |
| Griffon Feather | griffon (2) | I | common | faint | Fletching: the long range of this weapon is 30 feet longer. |  |
| Horror Hook | hook horror (3) | I | common | faint | Hook once a day on a hit: you pull the target 10 feet toward you (Large or smaller). |  |
| Mimic Adhesive | mimic (2) | I | common | faint | Sticky once a day on a hit: Strength save (DC 11). | You can't drop this weapon unwillingly. |
| Peryton Feather | peryton (2) | I | common | faint | Dive once a day: a ranged hit after you moved 20 feet in a straight line deals 2d6 extra piercing damage. |  |
| Rust Monster Antenna | rust monster (1/2) | I | common | faint | Corrode once a day on a hit: the target's nonmagical metal armor or shield gets −1 AC for 1d4 + 1 rounds. |  |
| Stirge Proboscis | stirge (1/8) | I | common | faint | Blood Drain once a day on a hit: you regain 1 hit point. |  |
| Winter Wolf Frost Fang | winter wolf (3) | I | common | faint | Frozen Ground once a day on a hit: Strength save (DC 11). |  |
| Yeti Claw | yeti (3) | I | common | faint | Chilling Gaze once a day: a creature within 30 feet makes a Constitution save (DC 11), 2d6 cold damage. |  |
| Annis Iron Claw | annis hag (6) | II | uncommon | faint | Crushing Hug once a day on a hit: Strength save (DC 13), 2d10 bludgeoning damage. |  |
| Burrower Mandible | umber hulk (5) | II | uncommon | faint | Confusing Gaze once a day: a creature within 30 feet that sees you makes a Wisdom save (DC 13). |  |
| Frost Gland | frost salamander (9) | II | uncommon | faint | Frost Bite once a day on a hit: 2d6 extra cold damage, and the target's speed is halved until the start of your next turn. |  |
| Grell Beak | grell (3) | II | uncommon | faint | Grell Poison once a day on a hit: Constitution save (DC 11). |  |
| Kyuss Worm | spawn of kyuss (5) | II | uncommon | faint | Kyuss Worm once a day on a hit: Constitution save (DC 13). |  |
| Manticore Tail Spike | manticore (3) | II | uncommon | faint | Spike Volley once a day: three ranged attacks (100 feet) as one action, 1d6 piercing each. |  |
| Paralytic Tentacle | carrion crawler (2) | II | uncommon | faint | Paralytic Tentacle once a day on a hit: Constitution save (DC 11). |  |
| Redcap's Cap | redcap (3) | II | uncommon | faint | Bloodthirsty once a day: after a hit, make one more attack with this weapon. |  |
| Salamander Fire Gland | salamander (5) | II | uncommon | faint | Ignite once a day on a hit: the target burns, 2d6 fire damage at the start of each of its turns until it puts the fire out (an action). |  |
| Wyvern Stinger | wyvern (6) | II | uncommon | faint | Wyvern Venom once a day on a hit: Constitution save (DC 13), 3d6 poison damage, half on a success. |  |
| Death Kiss Tentacle | death kiss (10) | III | uncommon | strong | Its reach is at least 10 feet. Blood Drain once a day on a hit: 2d6 extra lightning damage, you regain half of it. |  |
| Golem Rune Stone | stone golem (10) | III | uncommon | strong | Slow once a day on a hit: the target makes a Wisdom save (DC 15). |  |
| Treant Heartwood | treant (9) | III | uncommon | strong | Animate Tree once a day: a tree within 60 feet fights for you for 1 minute. |  |
| Hellfire Ember | death knight (17) | IV | rare | strong | Hellfire Orb once a day: a 20-foot sphere within 120 feet, Dexterity save (DC 17), 5d6 fire and 5d6 necrotic damage, half on a success. |  |
| Purple Worm Stinger | purple worm (15) | IV | rare | strong | Tail Sting once a day on a hit: Constitution save (DC 15), 8d6 poison damage, half on a success. |  |
| Vampire Fang | vampire (13, legendary) | IV | rare | strong | Life Drain once a day on a hit: 4d6 extra necrotic damage, and you regain that many hit points. |  |
| Iron Golem Core | iron golem (16) | V | rare | strong | Fire Absorption once a day: as a reaction, fire damage that hits you heals you instead. Poison Blast once a day on a hit: creatures within 10 feet of you make a Constitution save (DC 17), 6d8 poison damage, half on a success. |  |
| Pit Fiend Horn | pit fiend (20, legendary) | V | rare | strong | Immune to the frightened condition. Infernal Strike once a day on a hit: 6d6 extra fire damage, and the target can't regain hit points until the start of your next turn. |  |

</details>

<details><summary><b>Armor and shields</b> (20)</summary>

| Trophy | Monster (CR) | Level | Rarity | Socket | In a socket | The GM rules |
|---|---|---|---|---|---|---|
| Cube Jelly | gelatinous cube (2) | I | common | faint | Slippery once a day: as a reaction you escape a grapple or being engulfed. |  |
| Flail Snail Shell | flail snail (3) | I | common | faint | Antimagic Shell once a day: as a reaction, a spell that targets only you fails on a 5 or 6 on a d6. |  |
| Giant Strider Fire Plume | giant strider (1) | I | common | faint | Fire Shrug once a day: as a reaction the fire damage you take is reduced by 1d4. |  |
| Imp Stinger | imp (1) | I | common | faint | Vanish once a day: as a reaction when you are hit you turn invisible until the start of your next turn. |  |
| Lycanthrope Pelt | werewolf (3) | I | common | faint | Wolf Hide once a day: as a reaction you halve the bludgeoning, piercing or slashing damage of a nonmagical, nonsilvered weapon. |  |
| Shadow Tar | banderhobb (5) | I | common | faint | Shadow Stealth once a day: in dim light or darkness you hide as a bonus action, with advantage. |  |
| Bulette Back Plate | bulette (5) | II | uncommon | faint | Deadly Leap once a day: you jump onto creatures, Dexterity save (DC 13), 3d6 bludgeoning damage. |  |
| Cloaker Wing Membrane | cloaker (8) | II | uncommon | faint | Shadow Cloak once a day: as a reaction, attacks against you have disadvantage until your next turn. |  |
| Gargoyle Heartstone | gargoyle (2) | II | uncommon | faint | Stone Skin once a day: as a reaction you have resistance to the bludgeoning, piercing or slashing damage of one hit. |  |
| Phase Silk | phase spider (3) | II | uncommon | faint | Ethereal Jaunt once a day: as a bonus action you step into the Ethereal Plane until the start of your next turn. |  |
| Shadow Mastiff Hide | shadow mastiff (2) | II | uncommon | faint | Shadow Blend once a day: in dim light or darkness you become invisible as a bonus action, until you move or attack. |  |
| Shimmering Hide | displacer beast (3) | II | uncommon | faint | Displacement once a day: as a reaction a critical hit against you becomes a normal hit. |  |
| Brass Ember | efreeti (11) | III | uncommon | strong | Brass Skin once a day: as a reaction you halve the fire damage you take. Heat Metal once a day. |  |
| Living Clay | clay golem (9) | III | uncommon | strong | Acid Absorption once a day: as a reaction the acid damage you take heals you instead. | Damage can't reduce your hit point maximum. |
| Remorhaz Heat Plate | remorhaz (11) | III | uncommon | strong | Heated Body once a day for 1 minute: a creature that hits you with a melee attack takes 2d6 fire damage. |  |
| Phylactery Shard | dracolich (17, legendary) | IV | rare | strong | Advantage on death saving throws. Undeath once a day: as a reaction you drop to 1 hit point instead of 0. |  |
| Shadow Scale | shadow dragon (13) | IV | rare | strong | Living Shadow once a day for 1 minute: in dim light or darkness you have resistance to all damage but force, psychic and radiant. |  |
| Balor Ember | balor (19, legendary) | V | rare | strong | Fire Aura once a day for 1 minute: resistance to fire; a creature that ends its turn within 5 feet of you takes 3d6 fire damage, and one that hits you in melee takes 3d6 fire damage. |  |
| Zaratan Shell Fragment | zaratan (22, legendary) | V | rare | strong | Shell Defense at will: you withdraw into the shell (AC +5, advantage on Strength and Constitution saves, speed 0) until you come out as a bonus action. |  |
| Tarrasque Scale | tarrasque (30, legendary) | VII | very rare | mythic | Reflective Carapace once a day: as a reaction, a spell that targets only you is reflected at its caster on a 5 or 6 on a d6. Frightful Presence once a day: creatures within 120 feet make a Wisdom save (DC 18). | Advantage on saves against spells. |

</details>

<details><summary><b>Worn gear</b> (63)</summary>

| Trophy | Monster (CR) | Level | Rarity | Socket | In a socket | The GM rules |
|---|---|---|---|---|---|---|
| Blink Dog Tuft | blink dog (1/4) | I | common | faint | Blink once a day: as part of your movement you teleport 5 feet to a space you can see (through bars, past a creature, out of a grapple). |  |
| Captured Wisp Light | will-o'-wisp (2) | I | common | faint | Light and Dancing Lights at will. |  |
| Cockatrice Beak | cockatrice (1/2) | I | common | faint | Stiffening Peck once a day: a creature you touch makes a Constitution save (DC 11) or its speed is 10 feet lower until the start of your next turn. |  |
| Cranium Rat Brain | cranium rat (0) | I | common | faint | Telepathy 10 feet, only with a creature you touch. |  |
| Darkness Sac | darkmantle (1/2) | I | common | faint | Darkness Puff once a day: nonmagical darkness 5 feet around you until the start of your next turn (darkvision sees through it). |  |
| Doppelganger Skin | doppelganger (3) | I | common | faint | Disguise Self once a day. |  |
| Dryad Blossom | dryad (1) | I | common | faint | Druidcraft at will. |  |
| Ever-Burning Skull | flameskull (4) | I | common | faint | Light at will. Flame Bolt: when you score a critical hit, a fire bolt hits a random enemy within 30 feet of the target, 1d10 fire damage. |  |
| Faerie Dragon Scale | faerie dragon (1) | I | common | faint | Euphoria Breath once a day: one creature within 5 feet makes a Wisdom save (DC 11). |  |
| Glow Gland | fire beetle (0) | I | common | faint | Light at will: the gland glows, you can cover it. |  |
| Harpy Song Feather | harpy (1) | I | common | faint | Siren Song: advantage on one Performance check a day. |  |
| Pegasus Feather | pegasus (2) | I | common | faint | Feather Fall once a day. |  |
| Shrieker Cap | shrieker (0) | I | common | faint | Alarm once a day: the cap shrieks when any creature (allies too) comes within 10 feet of you. |  |
| Babbling Tongue | gibbering mouther (2) | II | uncommon | faint | Gibbering once a day: creatures within 10 feet that hear you make a Wisdom save (DC 11). |  |
| Bodak Eye | bodak (6) | II | uncommon | faint | Death Gaze once a day: a creature within 30 feet that sees you makes a Constitution save (DC 13), 3d10 psychic damage. |  |
| Catoblepas Eye | catoblepas (5) | II | uncommon | faint | Death Ray once a day: a creature within 30 feet makes a Constitution save (DC 13), 3d8 necrotic damage, half on a success. |  |
| Corpse Flower Bloom | corpse flower (8) | II | uncommon | faint | Raise Corpse once a day: a humanoid corpse within 10 feet rises as a zombie that fights for you for 1 minute. |  |
| Couatl Rainbow Feather | couatl (4) | II | uncommon | faint | Truthful Mind once a day: as a reaction you have advantage on a save against being charmed. Shield once a day. |  |
| Cyclops Eye | cyclops (6) | II | uncommon | faint | Augury once a day. |  |
| Devourer Brain | intellect devourer (2) | II | uncommon | faint | Devour Intellect once a day: a creature within 10 feet makes an Intelligence save (DC 11), 2d10 psychic damage. |  |
| Galvanic Heart | flesh golem (5) | II | uncommon | faint | Galvanic once a day: as a reaction, lightning damage that hits you heals half of it instead. |  |
| Gazer Eye | gazer (6) | II | uncommon | faint | Eye Ray once a day: a creature within 60 feet makes a save (DC 13); the ray dazes, frightens, freezes (2d8 cold) or pushes 30 feet. |  |
| Graystaff Splinter | bheur hag (7) | II | uncommon | faint | Levitate once a day. |  |
| Hag's Gnarled Finger | green hag (3) | II | uncommon | faint | Bane once a day (save DC 11); Minor Illusion at will. |  |
| Hag's Heartstone | night hag (5) | II | uncommon | faint | See Invisibility once a day. | Magic can't put you to sleep. |
| Hell Hound Tongue | hell hound (3) | II | uncommon | faint | Fire Breath once a day: a 15-foot cone, Dexterity save (DC 11), 3d6 fire damage, half on a success. |  |
| Korred Hair | korred (7) | II | uncommon | faint | Entangling Hair once a day: a creature within 20 feet makes a Strength save (DC 13). |  |
| Meenlock Fear Gland | meenlock (2) | II | uncommon | faint | Fear Aura once a day: creatures within 10 feet make a Wisdom save (DC 11). |  |
| Memory Gel | oblex (5) | II | uncommon | faint | Eat Memories once a day: a creature you hit makes an Intelligence save (DC 13). |  |
| Nothic's Weeping Eye | nothic (2) | II | uncommon | faint | Detect Magic once a day; advantage on one Insight check a day. |  |
| Owlbear Feather | owlbear (3) | II | uncommon | faint | Advantage on one Athletics check a day (the owlbear's hug). |  |
| Sea Hag's Eye | sea hag (2) | II | uncommon | faint | Horrific Glare once a day: a creature within 30 feet makes a Wisdom save (DC 11). |  |
| Seasonal Blossom | eladrin (10) | II | uncommon | faint | Fey Step once a day: Misty Step. | With the season's rider: spring charms, summer burns, autumn calms, winter frightens. |
| Troll's Regrowing Hand | troll (5) | II | uncommon | faint | Regenerate once a day: as a bonus action you regain hit points equal to your Constitution score. |  |
| Unicorn Horn | unicorn (5, legendary) | II | uncommon | faint | Lay on Hands once a day: you heal 2d8 hit points and end the poisoned condition. |  |
| Xorn Gizzard | xorn (5) | II | uncommon | faint | Treasure Sense: Locate Object once a day (precious metals and stones). |  |
| Behir Lightning Gland | behir (11) | III | uncommon | strong | Lightning Breath once a day: a 20-foot line, Dexterity save (DC 15), 5d10 lightning damage, half on a success. |  |
| Bottled Breeze | djinni (11) | III | uncommon | strong | Whirlwind once a day: a creature within 30 feet makes a Strength save (DC 15). |  |
| Gorgon Breath Sac | gorgon (5) | III | uncommon | strong | Petrifying Breath once a day: a 30-foot cone, Constitution save (DC 13). |  |
| Hydra Blood | hydra (8) | III | uncommon | strong | Regrow once a day: as a reaction you drop to 1 hit point instead of 0 (a new head grows). |  |
| Medusa's Serpent Lock | medusa (6) | III | uncommon | strong | Immune to the petrified condition. |  |
| Mind Tentacle | mind flayer (9) | III | uncommon | strong | Mind Blast once a day: a 30-foot cone, Intelligence save (DC 15), 3d8 psychic damage. |  |
| Slaad Tadpole Tongue | slaad (8) | III | uncommon | strong | Chaos Reroll once a day: when you roll a 1 on a d20 Test, reroll it. |  |
| Unseen Essence | invisible stalker (6) | III | uncommon | strong | Invisibility once a day. |  |
| Wail in a Bottle | banshee (4) | III | uncommon | strong | Wail once: creatures within 30 feet that hear it make a Constitution save (DC 11); then the wail is spent. <em>Catch a Wail: next to a dead banshee the trophy catches its last wail (right-click it).</em> |  |
| Aboleth Mucus | aboleth (10, legendary) | IV | rare | strong | Charm Monster once a day. | You can breathe water. |
| Angel Tear | deva (10) | IV | rare | strong | Raise Dead once, without the diamond: then the tear is dim. <em>Rekindle Trophy: a diamond worth 500 gp and a Radiant Essence III or higher.</em> |  |
| Antimagic Eye | beholder (13, legendary) | IV | rare | strong | Antimagic Gaze once a day: creatures in a 30-foot cone make an Intelligence save (DC 15). |  |
| Embalmed Heart | mummy (15, legendary) | IV | rare | strong | Immune to the frightened condition. Dreadful Glare once a day: a creature within 60 feet you see makes a Wisdom save (DC 17). |  |
| Froghemoth Tongue | froghemoth (10) | IV | rare | strong | Tongue once a day: a creature within 20 feet makes a Strength save (DC 15) or is pulled next to you and restrained until the start of your next turn. |  |
| Ki-rin Horn | ki-rin (12, legendary) | IV | rare | strong | Immune to the charmed condition. Lesser Restoration once a day. |  |
| Rakshasa's Reversed Hand | rakshasa (13) | IV | rare | strong | Remove Curse once a day. Reversed Ward once a day: as a reaction you have advantage on a save against a spell. |  |
| Roc Feather | roc (11) | IV | rare | strong | Fly once a day. |  |
| Sphinx Riddle Plume | sphinx (11, legendary) | IV | rare | strong | Divination once a day; advantage on Initiative. |  |
| Elder Brain Fragment | elder brain (14, legendary) | V | rare | strong | Telepathy 1 mile. Mind Blast once a day: a 60-foot cone, Intelligence save (DC 17), 5d10 psychic damage, half on a success. |  |
| Jeweled Skull | demilich (18, legendary) | V | rare | strong | Trap Soul, four gems: a creature you kill has its soul trapped in a gem; it can't be raised until you release it. <em>Release a Soul: a gem is free again (the creature can be raised).</em> |  |
| Kraken Ink | kraken (23, legendary) | V | rare | strong | Lightning Storm once a day: up to three creatures within 120 feet make a Dexterity save (DC 18), 4d10 lightning damage, half on a success. | You can breathe water. |
| Leviathan Pearl | leviathan (20, legendary) | V | rare | strong | Great Wave once a day: a 60-foot line of water, Dexterity save (DC 18), 8d10 bludgeoning damage, half on a success. | You can breathe water. |
| Phoenix Feather | phoenix (16, legendary) | V | rare | strong | Fiery Rebirth once: when you die you burst into flame (20 feet, Dexterity save DC 17, 4d10 fire) and come back at the next dawn with all your hit points; then the feather is ash. <em>Rekindle Trophy: a Fire Essence V or higher grows the feather back from its ash.</em> |  |
| Archfiend Essence | archfiend (20, legendary) | VI | very rare | mythic | Infernal Gift once a day: you cast a spell you know of 6th level or lower without a spell slot. | Your fiendish patron is listening. |
| Empyrean Ichor | empyrean (23, legendary) | VI | very rare | mythic | Bolster once a day: allies within 120 feet add 1d4 + 1 to their d20 Tests for 1 minute. |  |
| Lich Dust | lich (21, legendary) | VI | very rare | mythic | Advantage on death saving throws. Undying three times a day: as a reaction (so once a round) you drop to 1 hit point instead of 0. | Immune to death spells: magic that kills outright (Power Word Kill, a Disintegrate that would kill) leaves you at 1 hit point. Lich's Hunger: while you have 1 hit point, the damage you deal with an attack heals you as much. |
| Storm Pearl | elder tempest (23, legendary) | VI | very rare | mythic | Chain Lightning once a day. |  |

</details>

<!-- trophies:end -->

## How some essences work in play

Spell Slot adds its slot after dnd5e
worked out the slots (Foundry 14's final phase); a new slot starts expended, and when the essence stops working
(unsocketed, the item unequipped) the slot and its charge go with it.

| Essence | What happens | With midi-qol |
|---|---|---|
| Vicious | a weapon attack's damage gets the Vicious dice, in the weapon's damage type (doubled on a crit); only against a creature type: when every target is of it | the same |
| Missile Ward | a ranged attack (weapon or spell) against the wearer takes the ward as a malus | the same |
| Spell Ward | a save against a spell (rolled from the spell's card) gets the ward as a bonus; a save rolled by hand does not | from midi's save request |
| Renewal | at the start of the wearer's turn in combat: temporary hit points (I–IV) or hit points (V–VIII, not after fire or acid damage since the last turn), shown in dnd5e's turn card | the same |
| Blur | a hit on the wearer misses on a d100 of the chance or lower; a critical hit always hits; only attack rolls, so areas and saves never meet it | midi deals the missed target no damage |

Only the highest of the same essence counts ([see above](#essences-level-worth-rarity)). **Blur's d100** (setting "Blur: who rolls the d100"): the player of the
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
| <img src="icons/essences/vicious-1.webp" width="64" alt=""> | Vicious Essence I | I | 80 gp (1) | common | faint | A hit with this weapon deals 1 extra damage of the weapon's type. |
| <img src="icons/essences/vicious-2.webp" width="64" alt=""> | Vicious Essence II | II | 260 gp (3) | uncommon | faint | A hit with this weapon deals 1d4 extra damage of the weapon's type. |
| <img src="icons/essences/vicious-3.webp" width="64" alt=""> | Vicious Essence III | III | 780 gp (9) | uncommon | strong | A hit with this weapon deals 1d6 extra damage of the weapon's type. |
| <img src="icons/essences/vicious-4.webp" width="64" alt=""> | Vicious Essence IV | IV | 2,400 gp (27) | rare | strong | A hit with this weapon deals 2d4 extra damage of the weapon's type. |
| <img src="icons/essences/vicious-5.webp" width="64" alt=""> | Vicious Essence V | V | 7,200 gp (81) | rare | strong | A hit with this weapon deals 2d6 extra damage of the weapon's type. |
| <img src="icons/essences/vicious-6.webp" width="64" alt=""> | Vicious Essence VI | VI | 21,600 gp (243) | very rare | mythic | A hit with this weapon deals 3d6 extra damage of the weapon's type. |
| <img src="icons/essences/vicious-7.webp" width="64" alt=""> | Vicious Essence VII | VII | 64,800 gp (729) | very rare | mythic | A hit with this weapon deals 4d6 extra damage of the weapon's type. |
| <img src="icons/essences/vicious-8.webp" width="64" alt=""> | Vicious Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | A hit with this weapon deals 5d6 extra damage of the weapon's type. |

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
| | **Fire Resistance**: the same for each of the 13 damage types (three Ward III melded; bludgeoning, piercing, slashing: three Ward V) | | | | | |
| <img src="icons/essences/resist-fire-5.webp" width="64" alt=""> | Fire Resistance Essence IV | IV | 2,400 gp (27) | rare | strong | You have resistance to fire damage. |
| | **Fire Immunity**: the same for each of the 10 elements (three Ward V or nine Resistance melded) | | | | | |
| <img src="icons/essences/immune-fire-6.webp" width="64" alt=""> | Fire Immunity Essence VI | VI | 24,300 gp (243) | very rare | mythic | You have immunity to fire damage. |
| <img src="icons/essences/blur-1.webp" width="64" alt=""> | Blur Essence II | II | 300 gp (3) | uncommon | faint | A hit against you misses on a 5 % chance. |
| <img src="icons/essences/blur-2.webp" width="64" alt=""> | Blur Essence III | III | 900 gp (9) | uncommon | strong | A hit against you misses on a 10 % chance. |
| <img src="icons/essences/blur-3.webp" width="64" alt=""> | Blur Essence IV | IV | 2,700 gp (27) | rare | strong | A hit against you misses on a 15 % chance. |
| <img src="icons/essences/blur-4.webp" width="64" alt=""> | Blur Essence V | V | 8,100 gp (81) | rare | strong | A hit against you misses on a 20 % chance. |
| <img src="icons/essences/blur-5.webp" width="64" alt=""> | Blur Essence VI | VI | 24,300 gp (243) | very rare | mythic | A hit against you misses on a 25 % chance. |
| <img src="icons/essences/blur-6.webp" width="64" alt=""> | Blur Essence VII | VII | 72,900 gp (729) | very rare | mythic | A hit against you misses on a 30 % chance. |
| <img src="icons/essences/blur-7.webp" width="64" alt=""> | Blur Essence VIII | VIII | 218,700 gp (2187) | legendary | mythic | A hit against you misses on a 35 % chance. |
| <img src="icons/essences/blur-8.webp" width="64" alt=""> | Blur Essence IX 🔗 attuned | VIII | 218,700 gp (2187) | legendary | mythic | A hit against you misses on a 40 % chance. |
| <img src="icons/essences/missileward-1.webp" width="64" alt=""> | Missile Ward Essence II | II | 300 gp (3) | uncommon | faint | Your Armor Class against ranged attacks +1. |
| <img src="icons/essences/missileward-3.webp" width="64" alt=""> | Missile Ward Essence IV | IV | 2,700 gp (27) | rare | strong | Your Armor Class against ranged attacks +2. |
| <img src="icons/essences/missileward-5.webp" width="64" alt=""> | Missile Ward Essence VI | VI | 24,300 gp (243) | very rare | mythic | Your Armor Class against ranged attacks +3. |
| <img src="icons/essences/spellward-1.webp" width="64" alt=""> | Spell Ward Essence II | II | 260 gp (3) | uncommon | faint | Saving throws against spells +1. |
| <img src="icons/essences/spellward-2.webp" width="64" alt=""> | Spell Ward Essence III | III | 780 gp (9) | uncommon | strong | Saving throws against spells +2. |
| <img src="icons/essences/spellward-3.webp" width="64" alt=""> | Spell Ward Essence IV | IV | 2,400 gp (27) | rare | strong | Saving throws against spells +3. |
| <img src="icons/essences/spellward-4.webp" width="64" alt=""> | Spell Ward Essence V | V | 7,200 gp (81) | rare | strong | Saving throws against spells +4. |
| <img src="icons/essences/spellward-5.webp" width="64" alt=""> | Spell Ward Essence VI | VI | 21,600 gp (243) | very rare | mythic | Saving throws against spells +5. |

</details>

<details><summary><b>Worn gear</b></summary>

| | Essence | Level | Price (worth) | Rarity | Socket | Effect |
|---|---|---|---|---|---|---|
| <img src="icons/essences/resolve-1.webp" width="64" alt=""> | Resolve Essence III | III | 600 gp (6) | uncommon | strong | Saving throws +1. |
| <img src="icons/essences/resolve-2.webp" width="64" alt=""> | Resolve Essence V | V | 6,000 gp (60) | rare | strong | Saving throws +2. |
| <img src="icons/essences/resolve-3.webp" width="64" alt=""> | Resolve Essence VII | VII | 60,000 gp (600) | very rare | mythic | Saving throws +3. |
| <img src="icons/essences/spellstrike-1.webp" width="64" alt=""> | Spellstrike Essence III | III | 600 gp (6) | uncommon | strong | Spell attack rolls +1. |
| <img src="icons/essences/spellstrike-2.webp" width="64" alt=""> | Spellstrike Essence V | V | 6,000 gp (60) | rare | strong | Spell attack rolls +2. |
| <img src="icons/essences/spellstrike-3.webp" width="64" alt=""> | Spellstrike Essence VII | VII | 60,000 gp (600) | very rare | mythic | Spell attack rolls +3. |
| <img src="icons/essences/spellbind-1.webp" width="64" alt=""> | Spellbind Essence III | III | 600 gp (6) | uncommon | strong | Spell save DC +1. |
| <img src="icons/essences/spellbind-2.webp" width="64" alt=""> | Spellbind Essence V | V | 6,000 gp (60) | rare | strong | Spell save DC +2. |
| <img src="icons/essences/spellbind-3.webp" width="64" alt=""> | Spellbind Essence VII | VII | 60,000 gp (600) | very rare | mythic | Spell save DC +3. |
| <img src="icons/essences/focus-1.webp" width="64" alt=""> | Focus Essence IV | IV | 1,200 gp (12) | rare | strong | Spell attack rolls and spell save DC +1. |
| <img src="icons/essences/focus-2.webp" width="64" alt=""> | Focus Essence VI | VI | 12,000 gp (120) | very rare | mythic | Spell attack rolls and spell save DC +2. |
| <img src="icons/essences/focus-3.webp" width="64" alt=""> | Focus Essence VIII | VIII | 120,000 gp (1200) | legendary | mythic | Spell attack rolls and spell save DC +3. |
| <img src="icons/essences/vitality-1.webp" width="64" alt=""> | Vitality Essence I | I | 50 gp (1) | common | faint | Your hit point maximum increases by 0.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-2.webp" width="64" alt=""> | Vitality Essence II | II | 200 gp (3) | uncommon | faint | Your hit point maximum increases by 1 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-3.webp" width="64" alt=""> | Vitality Essence III | III | 600 gp (9) | uncommon | strong | Your hit point maximum increases by 1.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-4.webp" width="64" alt=""> | Vitality Essence IV | IV | 1,800 gp (27) | rare | strong | Your hit point maximum increases by 2 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-5.webp" width="64" alt=""> | Vitality Essence V | V | 5,400 gp (81) | rare | strong | Your hit point maximum increases by 2.5 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-6.webp" width="64" alt=""> | Vitality Essence VI | VI | 16,200 gp (243) | very rare | mythic | Your hit point maximum increases by 3 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-7.webp" width="64" alt=""> | Vitality Essence VII | VII | 48,600 gp (729) | very rare | mythic | Your hit point maximum increases by 4 for each of your levels (rounded down). |
| <img src="icons/essences/vitality-8.webp" width="64" alt=""> | Vitality Essence VIII | VIII | 145,800 gp (2187) | legendary | mythic | Your hit point maximum increases by 5 for each of your levels (rounded down). |
| <img src="icons/essences/renewal-1.webp" width="64" alt=""> | Renewal Essence II | II | 260 gp (3) | uncommon | faint | At the start of your turn in combat you gain 1 temporary hit points. |
| <img src="icons/essences/renewal-2.webp" width="64" alt=""> | Renewal Essence III | III | 780 gp (9) | uncommon | strong | At the start of your turn in combat you gain 2 temporary hit points. |
| <img src="icons/essences/renewal-3.webp" width="64" alt=""> | Renewal Essence IV | IV | 2,400 gp (27) | rare | strong | At the start of your turn in combat you gain 3 temporary hit points. |
| <img src="icons/essences/renewal-4.webp" width="64" alt=""> | Renewal Essence V | V | 7,200 gp (81) | rare | strong | At the start of your turn in combat you gain 4 temporary hit points. |
| <img src="icons/essences/renewal-5.webp" width="64" alt=""> | Renewal Essence VI | VI | 21,600 gp (243) | very rare | mythic | At the start of your turn in combat you regain 1 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-6.webp" width="64" alt=""> | Renewal Essence VII | VII | 64,800 gp (729) | very rare | mythic | At the start of your turn in combat you regain 2 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-7.webp" width="64" alt=""> | Renewal Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | At the start of your turn in combat you regain 3 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/renewal-8.webp" width="64" alt=""> | Renewal Essence IX 🔗 attuned | VIII | 194,400 gp (2187) | legendary | mythic | At the start of your turn in combat you regain 5 hit points, unless you took fire or acid damage since your last turn. |
| <img src="icons/essences/swiftness-1.webp" width="64" alt=""> | Swiftness Essence I | I | 80 gp (1) | common | faint | Your walking speed increases by 5 feet. |
| <img src="icons/essences/swiftness-2.webp" width="64" alt=""> | Swiftness Essence II | II | 260 gp (3) | uncommon | faint | Your walking speed increases by 10 feet. |
| <img src="icons/essences/swiftness-3.webp" width="64" alt=""> | Swiftness Essence III | III | 780 gp (9) | uncommon | strong | Your walking speed increases by 15 feet. |
| <img src="icons/essences/swiftness-4.webp" width="64" alt=""> | Swiftness Essence IV | IV | 2,400 gp (27) | rare | strong | Your walking speed increases by 20 feet. |
| <img src="icons/essences/swiftness-5.webp" width="64" alt=""> | Swiftness Essence V | V | 7,200 gp (81) | rare | strong | Your walking speed increases by 30 feet. |
| <img src="icons/essences/swiftness-6.webp" width="64" alt=""> | Swiftness Essence VI | VI | 21,600 gp (243) | very rare | mythic | Your walking speed increases by 40 feet. |
| <img src="icons/essences/swiftness-7.webp" width="64" alt=""> | Swiftness Essence VII | VII | 64,800 gp (729) | very rare | mythic | Your walking speed increases by 50 feet. |
| <img src="icons/essences/swiftness-8.webp" width="64" alt=""> | Swiftness Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | Your walking speed increases by 60 feet. |
| <img src="icons/essences/swimming-1.webp" width="64" alt=""> | Swimming Essence I | I | 60 gp (1) | common | faint | You have a swimming speed of 20 feet. |
| <img src="icons/essences/swimming-2.webp" width="64" alt=""> | Swimming Essence II | II | 220 gp (3) | uncommon | faint | You have a swimming speed of 30 feet. |
| <img src="icons/essences/swimming-3.webp" width="64" alt=""> | Swimming Essence III | III | 660 gp (9) | uncommon | strong | You have a swimming speed of 40 feet. |
| <img src="icons/essences/swimming-4.webp" width="64" alt=""> | Swimming Essence IV | IV | 2,000 gp (27) | rare | strong | You have a swimming speed of 60 feet. |
| <img src="icons/essences/swimming-5.webp" width="64" alt=""> | Swimming Essence V | V | 6,000 gp (81) | rare | strong | You have a swimming speed of 80 feet. |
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
| <img src="icons/essences/skill-ste-1.webp" width="64" alt=""> | Stealth Essence I | I | 20 gp (1) | common | faint | Stealth checks +1. |
| <img src="icons/essences/skill-ste-2.webp" width="64" alt=""> | Stealth Essence II | II | 140 gp (3) | uncommon | faint | Stealth checks +3. |
| <img src="icons/essences/skill-ste-3.webp" width="64" alt=""> | Stealth Essence III | III | 420 gp (9) | uncommon | strong | Stealth checks +5. |
| <img src="icons/essences/skill-ste-4.webp" width="64" alt=""> | Stealth Essence IV | IV | 1,300 gp (27) | rare | strong | Stealth checks have advantage. |
| <img src="icons/essences/skill-ste-5.webp" width="64" alt=""> | Stealth Essence V | V | 3,900 gp (81) | rare | strong | Stealth checks have advantage and +2. |
| <img src="icons/essences/skill-ste-6.webp" width="64" alt=""> | Stealth Essence VI | VI | 11,700 gp (243) | very rare | mythic | Stealth checks have advantage and +4. |
| <img src="icons/essences/skill-ste-7.webp" width="64" alt=""> | Stealth Essence VII | VII | 35,100 gp (729) | very rare | mythic | Stealth checks have advantage and +6. |
| | **Strength**: the same for each ability | | | | | |
| <img src="icons/essences/ability-str-1.webp" width="64" alt=""> | Strength Essence II | II | 220 gp (3) | uncommon | faint | Strength checks, and so every skill of Strength, +1. |
| <img src="icons/essences/ability-str-3.webp" width="64" alt=""> | Strength Essence IV | IV | 2,000 gp (27) | rare | strong | Strength checks, and so every skill of Strength, +2. |
| <img src="icons/essences/ability-str-5.webp" width="64" alt=""> | Strength Essence VI | VI | 18,000 gp (243) | very rare | mythic | Strength checks, and so every skill of Strength, +3. |
| <img src="icons/essences/ability-str-7.webp" width="64" alt=""> | Strength Essence VIII | VIII | 162,000 gp (2187) | legendary | mythic | Strength checks, and so every skill of Strength, +4. |
| | **Strength Score**: the same for each ability (nine of its checks II melded) | | | | | |
| <img src="icons/essences/score-str-3.webp" width="64" alt=""> | Strength Score Essence IV | IV | 2,400 gp (27) | rare | strong | Your Strength score is at least 19. |
| <img src="icons/essences/score-str-4.webp" width="64" alt=""> | Strength Score Essence V | V | 7,200 gp (81) | rare | strong | Your Strength score is at least 21. |
| <img src="icons/essences/score-str-5.webp" width="64" alt=""> | Strength Score Essence VI | VI | 21,600 gp (243) | very rare | mythic | Your Strength score is at least 22. |
| <img src="icons/essences/score-str-6.webp" width="64" alt=""> | Strength Score Essence VII | VII | 64,800 gp (729) | very rare | mythic | Your Strength score is at least 23. |
| <img src="icons/essences/score-str-7.webp" width="64" alt=""> | Strength Score Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | Your Strength score is at least 25. |
| <img src="icons/essences/score-str-8.webp" width="64" alt=""> | Strength Score Essence IX 🔗 attuned | VIII | 194,400 gp (2187) | legendary | mythic | Your Strength score is at least 27. |
| <img src="icons/essences/deflection-1.webp" width="64" alt=""> | Deflection Essence V | V | 3,600 gp (36) | rare | strong | Armor Class +1. |
| <img src="icons/essences/deflection-2.webp" width="64" alt=""> | Deflection Essence VII | VII | 36,000 gp (360) | very rare | mythic | Armor Class +2. |
| <img src="icons/essences/deflection-3.webp" width="64" alt=""> | Deflection Essence VIII | VIII | 360,000 gp (3600) | legendary | mythic | Armor Class +3. |
| | **Bound Fire Resistance**: the same for each of the 13 damage types (a Resistance + Resolve +2 fused; bludgeoning, piercing, slashing Resolve +3) | | | | | |
| <img src="icons/essences/bound-resist-fire-5.webp" width="64" alt=""> | Bound Fire Resistance Essence V | V | 8,100 gp (81) | rare | strong | You have resistance to fire damage. |
| | **Bound Fire Immunity**: the same for each of the 10 elements (an Immunity + Resolve +3 fused) | | | | | |
| <img src="icons/essences/bound-immune-fire-7.webp" width="64" alt=""> | Bound Fire Immunity Essence VII | VII | 72,900 gp (729) | very rare | mythic | You have immunity to fire damage. |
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
| <img src="icons/essences/tremorsense-2.webp" width="64" alt=""> | Tremorsense Essence III | III | 780 gp (9) | uncommon | strong | You have tremorsense out to 5 feet. |
| <img src="icons/essences/tremorsense-3.webp" width="64" alt=""> | Tremorsense Essence IV | IV | 2,400 gp (27) | rare | strong | You have tremorsense out to 10 feet. |
| <img src="icons/essences/tremorsense-4.webp" width="64" alt=""> | Tremorsense Essence V | V | 7,200 gp (81) | rare | strong | You have tremorsense out to 15 feet. |
| <img src="icons/essences/tremorsense-5.webp" width="64" alt=""> | Tremorsense Essence VI | VI | 21,600 gp (243) | very rare | mythic | You have tremorsense out to 20 feet. |
| <img src="icons/essences/tremorsense-6.webp" width="64" alt=""> | Tremorsense Essence VII | VII | 64,800 gp (729) | very rare | mythic | You have tremorsense out to 30 feet. |
| <img src="icons/essences/tremorsense-7.webp" width="64" alt=""> | Tremorsense Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | You have tremorsense out to 60 feet. |
| <img src="icons/essences/blindsight-3.webp" width="64" alt=""> | Blindsight Essence IV | IV | 2,400 gp (27) | rare | strong | You have blindsight out to 5 feet. |
| <img src="icons/essences/blindsight-4.webp" width="64" alt=""> | Blindsight Essence V | V | 7,200 gp (81) | rare | strong | You have blindsight out to 10 feet. |
| <img src="icons/essences/blindsight-5.webp" width="64" alt=""> | Blindsight Essence VI | VI | 21,600 gp (243) | very rare | mythic | You have blindsight out to 15 feet. |
| <img src="icons/essences/blindsight-6.webp" width="64" alt=""> | Blindsight Essence VII | VII | 64,800 gp (729) | very rare | mythic | You have blindsight out to 20 feet. |
| <img src="icons/essences/blindsight-7.webp" width="64" alt=""> | Blindsight Essence VIII | VIII | 194,400 gp (2187) | legendary | mythic | You have blindsight out to 30 feet. |
| <img src="icons/essences/blindsight-8.webp" width="64" alt=""> | Blindsight Essence IX 🔗 attuned | VIII | 194,400 gp (2187) | legendary | mythic | You have blindsight out to 60 feet. |
| <img src="icons/essences/truesight-5.webp" width="64" alt=""> | Truesight Essence VI | VI | 21,100 gp (243) | very rare | mythic | You have truesight out to 10 feet. |
| <img src="icons/essences/truesight-6.webp" width="64" alt=""> | Truesight Essence VII | VII | 63,300 gp (729) | very rare | mythic | You have truesight out to 20 feet. |
| <img src="icons/essences/truesight-7.webp" width="64" alt=""> | Truesight Essence VIII | VIII | 189,900 gp (2187) | legendary | mythic | You have truesight out to 30 feet. |
| <img src="icons/essences/truesight-8.webp" width="64" alt=""> | Truesight Essence IX 🔗 attuned | VIII | 191,700 gp (2187) | legendary | mythic | You have truesight out to 60 feet. |

</details>

<!-- essences:end -->
