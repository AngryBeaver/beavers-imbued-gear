# Changelog

## 1.6.1
- Needs Beaver's Looting 2.4.0 or newer.
- **Slaad Tongue:** Beaver's Looting 2.4.0 renames the Slaad Tadpole Tongue (the grown slaads' trophy, CR 8). Both
  names are known: trophies and sockets of your world keep working.
- A trophy's plain price is the one Beaver's Looting 2.4.0 gives it by the body it came from (far lower now: 2 gp a CR);
  a magical one costs its power on top. How likely it is magical stays the same.
- A second trophy of the same kind taken from a body no longer lands on the stack of the first one (Looting 2.4.0):
  each is rolled on its own.

## 1.6.0
⚠️ **trophies are magical only now and then.** A trophy Beaver's Looting drops is rolled once when it first lands in an
inventory: most are plain and go into no socket. Your trophies are converted once when the Gamemaster opens the world:
those in a socket stay magical with their 1.6.0 powers (the uses spent kept); the others are plain now, and the
Gamemaster can roll each once on its sheet, with the CR of the body it came from.

- **magical trophies** (GAME-RULES.md "Trophies", ECONOMY.md "Trophies"): flaws first, then the chance 15 % × the
  trophy value of the body's CR / the power's price after the flaws; 30 % for a monster met alone. Each power has a
  price of its own by what it does, on top of the plain trophy's; its level sets the rarity, the socket and the DC.
  A magical trophy shows a wand next to its name in the inventory (and dnd5e's property Magical); its sheet says
  whether it is magical. There the Gamemaster can set the CR of its body (a warning when none is stored, as on trophies
  from before) and roll it again, as often as they like
- **new settings** *Magical trophies* and *Magical essences* (Low, Normal, High): the power's price counts in full,
  half or a quarter for a trophy's chance; the lucky find of an essence ×1, ×2 or ×3
- **essences have their flaws first** (GAME-RULES.md "Loot", ECONOMY.md "Essences"): one or more flaws (20 %, then 20 %
  again while one more fits); a flawed essence is likelier found for its lower price, the coins pay the plain one. The
  lucky find replaces one essence of the top level instead of all the coins; the essences go no lower than 3 levels
  below the top level
- **a creature met alone gives more**: legendary actions or resistance, a lair, or the only one of its kind in the
  fight: essences 22.5 % instead of 15 %, a trophy 30 % instead of 15 % (once Beaver's Looting writes it on the trophy;
  until then the monster's legendary status and how it is usually met count)
- **trophies**: a worn-gear trophy goes into any item with sockets; the same trophy twice only works once (the higher);
  trophy flaws are never against their own power (no vulnerability to what it protects against or deals, no
  disadvantage on what it gives advantage on)
- **changed powers**: the trophies of creatures of CR 1 or less are weak (level I, 5–20 gp): Cranium Rat Brain,
  Shrieker Cap, Stirge Proboscis, Blink Dog Tuft, Cockatrice Beak, Rust Monster Antenna, Darkness Sac, Dryad Blossom
  (Druidcraft at will), Giant Strider Fire Plume, Harpy Song Feather (advantage on one Performance check a day), Faerie
  Dragon Scale. Nothic's Weeping Eye and Owlbear Feather give advantage once a day; Couatl Rainbow Feather adds Shield
  once a day; Living Clay absorbs acid; Froghemoth Tongue pulls and restrains (DC 15); Iron Golem Core is a weapon
  trophy with a Poison Blast on a hit (DC 17, 6d8); Balor Ember's Fire Aura adds fire resistance and burns who hits
  you; Empyrean Ichor adds 1d4 + 1; Tarrasque Scale reflects on a 5 or 6 and gives advantage on saves against spells
- ECONOMY.md (`pnpm balance`): what a body gives as essences (every CR, group and alone, every mode: each level
  unflawed, flawed and lucky, the worth and the coins left) and the chance of every trophy from every monster
- for module developers: `isSolo(actor, token)`, `trophyOfAny(item)`, `rerollTrophy(item, cr?)`, `magicChance`,
  `powerPrice`; a trophy's flags `cr` and `solo` (its body) are used by the roll, `magic` says it was rolled

## 1.5.0
⚠️ **rebalance: gear you have can get weaker.** Two of the same essence no longer add up (only the highest works),
and skills, an ability's checks and Missile Ward have the DMG's lower bonuses now. Your essences are converted once when
the Gamemaster opens the world; check your characters' gear after the update.

- **only the highest of an essence works** (GAME-RULES.md "Essences: level, worth, rarity"): two of
  the same essence never add up, whatever their levels (Stealth III and Stealth IV: only IV); different essences do
  (Stealth and Dexterity checks, Warding and Deflection). The PHB's rule for the same spell, the most potent applies
  - what an essence gives its owner: the highest over all the owner's items, the weaker one shows as suppressed
  - what it gives its weapon or armor: the highest in that item (another weapon is another item)
  - only against a creature type: against that type the plain and the narrow one of an essence meet, only the higher
    counts (a plain Fire III and a Fire VI only against undead: against a zombie only the 3d6)
  - not a Spell Slot (for now): each one is another slot, two give two
- **rebalancing by the DMG** (its Magic Item Power by Rarity, and the DMG items for one skill):
  - **skills** +1 / +3 / +5 at I–III, advantage at IV, advantage and +2 / +4 / +6 at V–VII (were +2 / +5 / +7 / +10 at
    I–IV); the +5 at the Gloves of Thievery's price (III, 420 gp); advantage cancels a disadvantage (heavy armor)
  - **an ability's checks** (and so its skills) +1 / +2 / +3 / +4 at II / IV / VI / VIII (were +1 / +3 / +5 / +7 at
    II–V), melded nine to one; an Ability Score III from nine of II (was three of III)
  - **Missile Ward** +1 / +2 / +3 at II / IV / VI (were +1 … +5 at II–VI), melded nine to one
- **migrations** (src/migrations.ts): a world's essences are brought to each version once, by the Gamemaster at ready;
  the setting migratedVersion keeps the last step, so a step never runs again (1.4.0's conversion is its first step).
  1.5.0's step: every essence keeps its level and takes that level's values (a Stealth IV +10 gives advantage); a level
  that is gone becomes the level below (an ability's checks III → II, V → IV; Missile Ward III → II, V → IV)
- **loot by the new worth**: the skills, now the cheapest essences of levels I–VII (I 20 gp, was 50), count for how
  often a body has essences: more of them, fewer coins (a CR 10 body 1.7 essences on average, was 1.2)
- **a player handout** (HANDOUT.html, from `pnpm generate`): four A4 pages to print for a table without Foundry: the
  rules (sockets, levels, recipes, only the highest, flaws), every essence's value per level in the color of the socket
  it needs, and a sheet for the gear, its sockets and the essences carried
- 529 essences now (477: +54 skills V–VII, −2 Missile Ward); README numbers recounted without duplicate powers (the
  same power from two essences counts once: Warding and Deflection, a Resistance or Immunity in armor and in gear):
  614 powers, 80,000+ magic items with up to two different powers, 93 % automated

## 1.4.0
- **flawed essences and trophies** (GAME-RULES.md "Flaws"): a flaw is a condition on an essence or a
  trophy, never an essence of its own. The piece keeps its name and its effect, a small icon on it shows the flaw (on
  its ring, in the Sockets tab, in the inventory); it counts as fewer levels for its worth, price, rarity, the socket it
  fits and its checks. A flaw is a drawback that stays (a curse is none: Remove Curse ends it)
  - **attuned** (−1 level): the item needs attunement while an attuned piece is in it; not attuned, its effects are
    off, this module's enchantments too (Fire, Honed), and it counts as magical
  - **vulnerable to a damage type** (−1; bludgeoning, piercing, slashing −2): the vulnerability while it works
  - **exposed to a creature type** (−1): creatures of that type have advantage on attack rolls against you
  - **only against a creature type** (−1; the extra damage, Vicious, Might, Edge, Honed): it joins the attack and
    damage rolls only when every target is of that type, the extra damage as a roll of its own type
  - **disadvantage against a creature type** (−1): your attack rolls against it
  - **disadvantage on an ability's checks** (−1, so on all its skills), **on Perception or Stealth** (−1; Perception's
    passive −5), **on a save** (−1 Strength, Intelligence, Charisma; −2 Dexterity, Constitution, Wisdom): dnd5e's own
    roll modes
  - they work with and without midi-qol (dnd5e's roll hooks, which midi fires too; a "no advantage" of midi's stays)
  - several add up, at most 4 levels; a flawed essence exists from twice its flaws' levels, so the same flaws always
    meld; a flaw stays in its piece (unsocketed, sold, socketed again); a flawed essence is no stack of the plain one
  - flaws are found, never crafted; one comes out again: **Meld Essences** takes three of the same flawed essence per
    level the flaw takes off and gives one of the same level without it, **Fuse Essences** a flawed essence and any
    trophy worth at least what the flaw takes off
  - drops: an essence found is flawed on a chance of 20 %: one of a higher level that counts as the level found
    (attuned 40 %, vulnerable 20 %, exposed, disadvantage against, checks, a save 10 % each; an essence aimed at a
    target can also be only against a type), never a drawback of its own power
  - `api.setFlaws(item, flaws)` (the Gamemaster, an essence or trophy item), `api.flawOf(id)`, `api.flawChance`
- **prices checked against the DMG with and without attunement**: the DMG gives an attuned item the rarity of a plain
  one with a little less power (Vicious Weapon and Flame Tongue, Ring and Armor of Resistance), so attunement is one
  level, and an essence is priced by the DMG item without attunement where there is one
  - the extra damage stays priced by the Vicious Weapon (2d6 rare, level V)
  - priced only by items that need attunement, a level more plain, as before attuned: Blur, Spell Ward, Renewal,
    Tremorsense, Blindsight, Truesight, the abilities' checks and Scores, Resolve, Spellstrike, Spellbind, Focus. Their
    names follow their worth (Blur Essence I is Blur Essence II now, its icon too); their top step (IX) exists only
    attuned
  - **Vicious** replaces Bane: the extra damage of the weapon's own type (I–VIII, like Fire); a Bane is Vicious only
    against a creature type (Dragon Slayer: 3d6 is Vicious VI only against dragons, V, rare). A creature drops Vicious
    only against its own type where it dropped its Bane
  - **Swimming** a level less: 20 / 30 / 40 / 60 / 80 feet at I–V (Ring of Swimming, 40 feet, uncommon: III)
  - a power in a slot it does not belong to costs more: Deflection (AC in worn gear) worth 36 / 360 / 3,600
  - Resistance is priced by the Ring of Resistance: IV in armor (melded from three Ward III), V bound in worn gear;
    bludgeoning, piercing and slashing two levels more (VI from three Ward V, bound VII)
- **the defence branch** (FEATURES.md 14): an element's Ward ends at V; **Immunity** VI to an element (armor), melded
  from three Ward V or nine Resistances; **Bound Immunity** VII (worn gear) fused from an Immunity and a Resolve +3. A
  creature immune to an element drops its Immunity first. No immunity to bludgeoning, piercing, slashing
- **no recipe makes worth** (checked by the generator for every meld, branch, fusion and flaw out): Might +1 → +2 takes
  eight, Honed +1 → +2 nine; Honed is fused only at +1 (Honed +2, +3 by melding); Deflection takes Warding and Resolve
  +2 (+2: Resolve +3; +3: six Resolve +3), a Bound Resistance Resolve +2 (bludgeoning, piercing, slashing +3)
- 477 essences now (563: −84 Bane, +8 Vicious, −30 Ward VI–VIII of the elements, +20 Immunity); README numbers
  recounted (588 powers, 63,000+ magic items, 93 % automated)
- essences from before get their new names and prices once, when the Gamemaster opens the world; those whose plain
  price went up become attuned ones (their price stays nearer the old one, the items they are in need attunement); a
  Bane becomes Vicious only against its type, an elemental Ward VI / VII / VIII one / three / nine Immunity VI
- README: badges for the magic items, powers, automation and the forge

## 1.3.0
- three new essences, 563 essences now:
  - **Resistance** (armor and shields): resistance to one damage type, level V (7,100 gp, Armor of Resistance). Meld
    Essences branches: three Ward IV of a type become that Ward V, or that Resistance instead
  - **Ability Score** (worn gear): an ability score at least 19 / 21 / 22 / 23 / 25 / 27 at levels III–VIII (Gauntlets of
    Ogre Power, the Belts of Giant Strength). Meld Essences branches: three of an ability's checks II become its III, or
    its Score III instead; a Score melds up its own levels
  - **Deflection** (worn gear): Armor Class +1 / +2 / +3 (Ring and Cloak of Protection, Bracers of Defense). Resolve
    binds armor magic to the body: Fuse Essences makes Warding and Resolve of the same bonus a Deflection, a Resistance
    and a Resolve +1 a **Bound Resistance** (the same resistance in a ring or cloak, 8,100 gp)
- the list of Meld Essences shows a branch with an arrow ("Fire Ward Essence IV → Fire Resistance"); a melding or fusing
  never loses gold and a branch is a melding step (at least three essences a level), checked when the compendium is built
- which essence a body gives: a creature immune to a damage type gives that Resistance (level V), else that Ward; an
  ability score of 24 or more gives that ability's Score (level III and up); Armor Class 20 or more without armor or
  shield (a deva, a monk) gives Deflection before Warding. How many essences a body gives and their worth stay as they
  were (checked by a simulation of 20,000 bodies per CR)
- with Beaver's Looting 2.2.0: Search the Body set to "always" on the NPC sheet makes the creature drop gear (its own
  flag `dropsGear` still decides above all); items the Gamemaster drops onto the sheet's Loot section roll their
  sockets by the creature's challenge rating when found (unless they have sockets already)

## 1.2.0
- the trophies of Beaver's Looting go into sockets (GAME-RULES.md "Trophies"): all 111, each with
  a power of its own. A trophy is unique (one per item, never melded) and fits the kind of item of its row (weapon,
  armor and shields, worn gear). It is worth its price in Beaver's Looting: the price sets its level like an essence's
  (I up to 100 gp …), and so its rarity, socket and imbue DC; its power is about that level (a fixed spell once a day
  of at most its level, cantrips at will, a reaction once a day for one hit). It goes in with Imbue Weapon / Armor /
  Gear (also by dragging it onto a socket) and comes out with Unsocket
- a trophy's power is effects (an immunity, advantage, telepathy, reach) and activities on the item with their uses
  (a spell, a breath, a gaze, a blow on a hit or a crit, a heal, a reaction); a spell's copy on the actor goes with it.
  What needs the GM stays a sentence in its description
- one-use trophies stay in their socket when used up: dim (a grey ring), also when taken out and put back. New
  recipes rekindle them: Rekindle Trophy (Angel Tear: a 500 gp diamond and a Radiant Essence III or higher; Phoenix
  Feather: a Fire Essence V or higher), Release a Soul (Jeweled Skull: a gem free again, after any trapped soul), Catch
  a Wail (Wail in a Bottle: next to a dead banshee, also by right-clicking it)
- the cost line of the Imbue recipes reads "A Weapon Essence or Trophy" (Armor, Gear the same)
- `api.trophies`, `api.trophyOf(item)`, `api.trophyWorth(trophy)`, `api.isDim(item, socket)`, `api.isSpent(item, socket)`;
  `api.imbue` and `api.unsocket` take trophies too

## 1.1.0
- needs Beaver's Crafting 5.3.2 (a result with flags: looted gear keeps its loot level) and Beaver's Looting 2.1.0 or
  newer: its hooks give a body's loot once (the first Search the Body or Draw
  Essence): Search the Body the coins left and the gear (also offered on creatures that drop gear, e.g. a troll), Draw
  Essence the essences (offered on any dead creature); the gear's sockets are rolled with the loot and shown in its
  row of the search's chat card (Crafting 5.3.2 hook `beavers-crafting.chatCardResult`)
- the rules as a journal in the compendium ("Rules": Beaver's Imbued Gear, a page per chapter of GAME-RULES.md and every
  essence), made from the same files as the GitHub pages
- loot from a body for Beaver's Looting (GAME-RULES.md "Loot"): which creatures drop gear (humanoid
  form), the gear (the kinds weighted by the magic items of the DMG; wands and rods from spellcasters; a creature
  with weapons or armor of its own drops one of those 60 % of the time), the
  essences part of the coins come as (by what the creature stands out for, a lucky find that leaves 20 % of the coins,
  now and then a stray one);
  `api.loot` for modules; the setting "Creatures that drop gear, by name" for those humanoid in form with only claws
  and bites
- the setting "Loot from bodies" (Low / Normal / High, default Normal): how generous the gear of a body is, coins and
  essences stay. Low 25 % gear, sockets by the CR; Normal 35 % (legendary 70 %), at least one socket, as of 2 CR
  higher, strong and mythic twice as often; High 50 % (legendary always), at least one, as of 5 CR higher, three times
  as often
- plain worn items in the compendium (folder Loot Items: Ring, Amulet, Cloak, Robe, Hat, Gloves, Boots, Belt, Wand,
  Rod); the first time one lands in an inventory (dropped by a body or dragged from the compendium) it gets a picture
  of its kind at random, once: a trade keeps it, a picture set by hand stays
- sockets by the kind of item: a weapon, armor, ring, wand or rod up to 6, other worn gear (amulet, cloak, robe, hat,
  gloves, boots, belt) at most 2; worn gear the DMG makes no magic items of (eyes, a plain trinket) takes none
- tool checks: Imbue is a Jeweler's Tools or an Arcana check, Meld and Fuse an Alchemist's Supplies or an Arcana check,
  the crafter picks (the DCs stay); without the tool only Arcana

## 1.0.2
- Meld and Fuse read like recipes: the cost is the essences that go in, picked like an AnyOf;
  listed is every essence there is, also when there are too few (the line shows have / need and is not met). Fuse
  adds the other parts as a second cost line (2 × Edge, a Spellbind). The result is the essence that comes out, a
  question mark until the cost is picked
- Upgrade Socket and Add Socket: the two gold lines of the price say which half is lost on a fail and which comes back
- the recipes in the crafting window: in the folder Upgrade (was Imbuing); the required line reads as what to do
  (Select a Weapon, Select an Armor, Select a Gear, Select an Item, Select an Imbued Item) with the recipe's icon, the
  cost is short (A Weapon Essence, An Armor Essence, A Gear Essence), the result until picked too (Weapon + Essence,
  Armor + Essence, Gear + Essence)
- the crafting window: the essence in a mythic socket no longer sticks out under its ring (the line scrolled), all
  rings of an item the same size
- setting "Imbuing without checks": Meld, Fuse, Upgrade Socket and Add Socket show no roll also before anything is
  picked (before: an Arcana check until the essences or the item were picked)
- Upgrade Socket and Add Socket are listed in the crafting window too (before: only by right-clicking a forge); they
  still need a forge next to you

## 1.0.1
- the README: pictures first; the rules and tables in GAME-RULES.md, the essence lists there with bigger icons
- new pictures: the Fighter with four weapons (three with sockets), Imbue Armor in the crafting window, the forge's
  right-click menu and its crafting window; the crafting window with only the Imbuing recipes open
- the Forge's token shows its name, no hit point bar
- for module developers: the API and the loot level flag in the README
- essence prices vary inside each level: each level has a price band (I up to 100 gp, II 101–300,
  III 301–900, … × 3 a level) and the price tells the level; Blur, Spell Slot, Force and Radiant cost the most of their
  level (Blur I 100 gp), skills and Vitality the least (Vitality I 50 gp, Vitality II 200 gp). Melding never loses
  gold, a step over several levels takes at least 3 essences per level (both checked when the compendium is built). The level, socket, rarity and melding stay by worth; an imbued item's price adds its essences' prices
- Meld and Fuse look like recipes: the essences they take on the left, the one they give on the right
- Empower Essence is part of Meld Essences (8 recipes): ten of a bonus → the next bonus
- Might +2 is level IV (worth 22, 2,200 gp), Might +3 level VI (220, 22,000 gp); Might +1 → +2 takes seven
- Fuse: one Might and two Edge become Honed; Honed is worth what goes in (5 / 42 / 420: 500 / 4,200 / 42,000 gp),
  Honed +1 → +2 takes eight
- an item counts as magical only when what is imbued in it reaches level III (worth 4): before, any weapon essence made
  it magical. Items imbued in 1.0.0 keep the magic of their old effects until the essence is taken out and imbued again
- needs Beaver's Crafting 5.3.0
- Imbue reads like a recipe: required is the item, picked in the crafting window like an AnyOf and
  drawn with its sockets, the first empty one picked (a click on another ring takes that one); the cost is the
  essence, listed are only those that fit the picked socket; the result is the item with the essence and what it
  does, a question mark until both are picked. Before, one list of every item and essence
- Unsocket, Upgrade Socket and Add Socket the same way: the item and its socket are required (Add Socket: only
  weapons, armor and worn gear, never loot), the result is what comes of it
- Edge is priced like the extra damage dice: +1 level I (100 gp), +2 level II (300 gp), +3 level
  III (900 gp), three meld into the next; before +2 was level IV (1,000 gp) and +3 level VI (10,000 gp)
- sockets are rarer: at loot levels 1–4 an item has a socket 30 % of the time, two sockets 1 in
  1,000, never three; a socket is strong 1 in 1,000, never mythic. Strong and mythic have their own chances by loot
  level (the setting socketChances takes `strong` and `mythic` per anchor; without them as before)
- Add Socket costs 100 gp (was 1,000 gp)
- Ward I reduces the damage by 2 (was 3) and costs 75 gp, Ward II by 5 (was 6); the higher Wards cost a little less
  too (II 250 gp, III 750 gp, IV 2,300 gp …), their reduction stays
- the 1 % break is rolled in the open: a d100 in chat when Unsocket or Add Socket is carried out (Add Socket only after
  its check passed), and the recipe shows it as a line: "1 %: the item breaks …"

## 1.0.0
- the name: Beaver's Imbued Gear, id beavers-imbued-gear
- the images are under their own license (LICENSE-ASSETS.md): used in Foundry VTT with this module, not changed, not used for other images or AI training; the code stays MIT. The README carries the Wizards of the Coast Fan Content and SRD 5.2 notices
- sockets on weapons, armor and worn gear (dnd5e 6, Foundry 14): rolled once when an item first lands in an
  inventory, kept when it moves; "Roll sockets" for the Gamemaster; the socket row on the item sheet
- 498 essences in the compendium (one item per kind and level), 9 recipes: Imbue Weapon / Armor / Gear, Unsocket,
  Upgrade Socket, Add Socket, Meld Essences, Empower Essence (10 → 1), Fuse Essences (Might + Edge → Honed,
  Spellstrike + Spellbind → Focus)
- worth, rarity and effects priced by the DMG 2024: two levels per rarity, +1 / +2 / +3 like
  +N magic items (worth 2 / 20 / 200, Honed, Focus, Warding twice that), rarity by level (below);
  sockets faint up to 3, strong up to 81; new kinds Bane, Missile Ward,
  Spell Ward, Focus, Swimming, Climbing, Alertness, Truesight; Keen leaves the essences (a unique, later)
- the effects: enchantments of the item (to hit, damage, magical bonus, extra damage, critical, AC) or effects on the
  wearer (damage reduction, saves, spell attack and DC, hit points, speed, skills, abilities, senses); rarity and price
  by worth
- one step per recipe, the check: Arcana for imbuing (DC 10 + 2 per melding step) and melding
  (DC 5 + 2 × the level of the result, nothing lost on a fail); the tool for Upgrade Socket (DC 15 / 20) and Add Socket
  (DC 12 + 3 per socket), without the tool its ability at DC +3, half the price lost on a fail; Unsocket without a
  check, the essence is chosen, 1% the item breaks and every essence in it comes back
- setting "Imbuing without checks": the step is one increment step instead, nothing is rolled
- essence icons: grey orbs painted in GIMP (images/orb-1.png … orb-8.png), coloured per kind with a mark for weapon /
  armor / gear by tools/icons.ts (pnpm icons, needs sharp), 498 icons in icons/essences
- the special essences: Vitality per level (+0.5 … +5 hit points per level) and Spell Slot native
  in dnd5e (the slot goes with the essence); Bane, Missile Ward, Spell Ward, Renewal and Blur by this module's hooks,
  with midi-qol too; Blur's d100 rolled by the blurred character's player in a popup (setting: or automatically)
- the hook `beavers-imbued-gear.attackRollComplete` for other modules: after an attack roll, with the targets it hits,
  from dnd5e or midi-qol
- Foundry 14.371: damage parts of essences are stored as objects (a JSON text is no longer read); the recipes are
  instant again (`time` was missing); Climbing and Alertness show icons that exist
- the sockets on the sheets: the row under the item's name, a Sockets tab on the item sheet with
  the recipes for that item or socket (Imbue into a chosen socket, Upgrade, Unsocket, Add socket), rings in the
  inventory; the three strengths drawn as grey ring / blue double ring / gold ring with a rune circle
- every essence shows its painted icon, also one made by melding or fusing, and on its effect
- recipe icons: Imbue Weapon a glowing dagger, Imbue Armor a glowing shield barrier, Imbue Gear a gem pendant, Meld an
  orb vortex, Empower a glowing orb, Fuse yin and yang
- worth rebalanced: Might +1 / +2 / +3 worth 3 / 30 / 300 and Edge 1 / 10 / 100 (the attack
  bonus carries a +N weapon's price; Edge +1 is worth what Cold I is), Honed stays 4 / 40 / 400; Missile Ward worth
  three times its level (I = 3 … V = 243), below Warding (like a Cloak of Protection); an essence's orb follows its worth
- levels are bands of worth: a level holds up to the worth of a plain essence of that level (I 1,
  II 3, III 9, … VIII above 729); the level is the orb, the rarity (I common, II–III uncommon, IV–V rare, VI–VII very
  rare, VIII legendary) and the recipe DCs; every melding step ends in a higher level (the generator checks it);
  Honed, Focus, Warding +1 are level III; Missile Ward is named +1 … +5; the level shows in the socket tooltip, the
  Sockets tab and the essence's description
- every essence is named by its level: Might +1 is Might Essence II, Edge +1 Edge Essence I,
  Honed +1 Honed Essence III; the bonus is in the description; empty sockets say "fits level II / V or lower"
- the Sockets tab: the buttons show the recipes' icons; no "Add socket" button (adding a socket
  is meant to be rare); imbuing by drag and drop of an essence onto a socket
- Add Socket: 1% chance the item breaks, every essence in it comes back (the same setting as unsocketing)
- sockets by loot level: the loot level (1–20) is the item's flag `lootLevel` (e.g. a slain
  creature's CR), else the setting "Loot level", else the receiving actor's level or CR; higher levels give more and
  stronger sockets (no socket 60 % at level 1, 10 % at 20; 4 or more 0.1 % at 1, 1 % at 10, 20 % at 20); a socket is
  strong as often as 3+ sockets, mythic as often as 4+; the table in the README is generated from the rule
- the forge: Add Socket and Upgrade Socket only next to a forge, started by right-clicking it
  (crafting's token context), not from the crafting window or the Sockets tab; the compendium "Forges" has one to place;
  any token whose name says "forge" counts too (`isForge(actor, token)` in the API)
- essences are their own loot type "Essence" (not "Gemstone")
- the pictures (README and the module's media, the cover the Fighter's inventory): the Player's Handbook's Fighter with
  PHB equipment and realistic sockets, the Sockets tab, Meld and Fuse in the crafting window, the compendium, Blur
- the module API: `imbue(itemUuid, essenceUuid, at?)` and `unsocket(itemUuid, index)`, without a recipe or check; `socketOdds(level)`
- the essence tables: every essence with icon, level, price, rarity, socket and effect in ESSENCES.md, each kind in
  the README (`pnpm essences`, run by `pnpm generate` too, from src/catalogue.ts)
- not yet: uniques, attunement, the reader of compendium magic items, decompose
