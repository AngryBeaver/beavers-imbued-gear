# Changelog

## 0.1.0
Not released. The first build:
- the name: Beaver's Imbued Gear, id beavers-imbued-gear (decided 2026-12-13)
- the images are under their own license (LICENSE-ASSETS.md): used in Foundry VTT with this module, not changed, not used for other images or AI training; the code stays MIT. The README carries the Wizards of the Coast Fan Content and SRD 5.2 notices
- sockets on weapons, armor and worn gear (dnd5e 6, Foundry 14): rolled once when an item first lands in an
  inventory, kept when it moves; "Roll sockets" for the Gamemaster; the socket row on the item sheet
- 498 essences in the compendium (one item per kind and level), 9 recipes: Imbue Weapon / Armor / Gear, Unsocket,
  Upgrade Socket, Add Socket, Meld Essences, Empower Essence (10 → 1), Fuse Essences (Might + Edge → Honed,
  Spellstrike + Spellbind → Focus)
- worth, rarity and effects priced by the DMG 2024 (decided 2026-12-12): two levels per rarity, +1 / +2 / +3 like
  +N magic items (worth 2 / 20 / 200, Honed, Focus, Warding twice that), rarity by level (below);
  sockets faint up to 3, strong up to 81; new kinds Bane, Missile Ward,
  Spell Ward, Focus, Swimming, Climbing, Alertness, Truesight; Keen leaves the essences (a unique, later)
- the effects: enchantments of the item (to hit, damage, magical bonus, extra damage, critical, AC) or effects on the
  wearer (damage reduction, saves, spell attack and DC, hit points, speed, skills, abilities, senses); rarity and price
  by worth
- one step per recipe, the check (decided 2026-12-12): Arcana for imbuing (DC 10 + 2 per melding step) and melding
  (DC 5 + 2 × the level of the result, nothing lost on a fail); the tool for Upgrade Socket (DC 15 / 20) and Add Socket
  (DC 12 + 3 per socket), without the tool its ability at DC +3, half the price lost on a fail; Unsocket without a
  check, the essence is chosen, 1% the item breaks and every essence in it comes back
- setting "Imbuing without checks": the step is one increment step instead, nothing is rolled
- essence icons: grey orbs painted in GIMP (images/orb-1.png … orb-8.png), coloured per kind with a mark for weapon /
  armor / gear by tools/icons.ts (pnpm icons, needs sharp), 498 icons in icons/essences
- the special essences (decided 2026-12-13): Vitality per level (+0.5 … +5 hit points per level) and Spell Slot native
  in dnd5e (the slot goes with the essence); Bane, Missile Ward, Spell Ward, Renewal and Blur by this module's hooks,
  with midi-qol too; Blur's d100 rolled by the blurred character's player in a popup (setting: or automatically)
- the hook `beavers-imbued-gear.attackRollComplete` for other modules: after an attack roll, with the targets it hits,
  from dnd5e or midi-qol
- Foundry 14.371: damage parts of essences are stored as objects (a JSON text is no longer read); the recipes are
  instant again (`time` was missing); Climbing and Alertness show icons that exist
- the sockets on the sheets (decided 2026-12-13): the row under the item's name, a Sockets tab on the item sheet with
  the recipes for that item or socket (Imbue into a chosen socket, Upgrade, Unsocket, Add socket), rings in the
  inventory; the three strengths drawn as grey ring / blue double ring / gold ring with a rune circle
- every essence shows its painted icon, also one made by melding or fusing, and on its effect
- recipe icons: Imbue Weapon a glowing dagger, Imbue Armor a glowing shield barrier, Imbue Gear a gem pendant, Meld an
  orb vortex, Empower a glowing orb, Fuse yin and yang
- worth rebalanced (decided 2026-12-13): Might +1 / +2 / +3 worth 3 / 30 / 300 and Edge 1 / 10 / 100 (the attack
  bonus carries a +N weapon's price; Edge +1 is worth what Cold I is), Honed stays 4 / 40 / 400; Missile Ward worth
  three times its level (I = 3 … V = 243), below Warding (like a Cloak of Protection); an essence's orb follows its worth
- levels are bands of worth (decided 2026-12-13): a level holds up to the worth of a plain essence of that level (I 1,
  II 3, III 9, … VIII above 729); the level is the orb, the rarity (I common, II–III uncommon, IV–V rare, VI–VII very
  rare, VIII legendary) and the recipe DCs; every melding step ends in a higher level (the generator checks it);
  Honed, Focus, Warding +1 are level III; Missile Ward is named +1 … +5; the level shows in the socket tooltip, the
  Sockets tab and the essence's description
- every essence is named by its level (decided 2026-12-13): Might +1 is Might Essence II, Edge +1 Edge Essence I,
  Honed +1 Honed Essence III; the bonus is in the description; empty sockets say "fits level II / V or lower"
- the Sockets tab (decided 2026-12-13): the buttons show the recipes' icons; no "Add socket" button (adding a socket
  is meant to be rare); imbuing by drag and drop of an essence onto a socket
- Add Socket: 1% chance the item breaks, every essence in it comes back (the same setting as unsocketing)
- sockets by loot level (decided 2026-12-13): the loot level (1–20) is the item's flag `lootLevel` (e.g. a slain
  creature's CR), else the setting "Loot level", else the receiving actor's level or CR; higher levels give more and
  stronger sockets (no socket 60 % at level 1, 10 % at 20; 4 or more 0.1 % at 1, 1 % at 10, 20 % at 20); a socket is
  strong as often as 3+ sockets, mythic as often as 4+; the table in the README is generated from the rule
- the forge (decided 2026-12-13): Add Socket and Upgrade Socket only next to a forge, started by right-clicking it
  (crafting's token context), not from the crafting window or the Sockets tab; the compendium "Forges" has one to place;
  any token whose name says "forge" counts too (`isForge(actor, token)` in the API)
- essences are their own loot type "Essence" (not "Gemstone")
- the pictures (README and the module's media, the cover the Fighter's inventory): the Player's Handbook's Fighter with
  PHB equipment and realistic sockets, the Sockets tab, Meld and Fuse in the crafting window, the compendium, Blur
- the module API: `imbue(itemUuid, essenceUuid, at?)` and `unsocket(itemUuid, index)`, without a recipe or check; `socketOdds(level)`
- the essence tables: every essence with icon, level, price, rarity, socket and effect in ESSENCES.md, each kind in
  the README (`pnpm essences`, run by `pnpm generate` too, from src/catalogue.ts)
- not yet: uniques, attunement, the reader of compendium magic items, decompose
