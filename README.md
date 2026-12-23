# Beaver's Imbued Gear

![Latest Release](https://img.shields.io/github/v/release/AngryBeaver/beavers-imbued-gear)
![Foundry Core Compatible Version](https://img.shields.io/endpoint?url=https%3A%2F%2Ffoundryshields.com%2Fversion%3Fstyle%3Dflat%26url%3Dhttps%3A%2F%2Fgithub.com%2FAngryBeaver%2Fbeavers-imbued-gear%2Freleases%2Flatest%2Fdownload%2Fmodule.json)
![Foundry Systems](https://img.shields.io/endpoint?url=https%3A%2F%2Ffoundryshields.com%2Fsystem%3FnameType%3Draw%26showVersion%3D1%26style%3Dflat%26url%3Dhttps%3A%2F%2Fgithub.com%2FAngryBeaver%2Fbeavers-imbued-gear%2Freleases%2Flatest%2Fdownload%2Fmodule.json)
![Download Count](https://img.shields.io/github/downloads/AngryBeaver/beavers-imbued-gear/total?color=green)
![Magic items](https://img.shields.io/badge/magic%20items-80%2C000%2B-blueviolet)
![Powers](https://img.shields.io/badge/powers-614-blue)
![Automated](https://img.shields.io/badge/automated-93%25-brightgreen)
![Actors](https://img.shields.io/badge/actors-1%20forge-orange)


**Sockets and essences for dnd5e: magic items that grow with you.**

Make loot exciting again. Every weapon, armor and ring your party finds can come with up to 6 sockets: faint, strong
or mythic. Fill them with essences: +2d6 fire damage, +2 to hit, a fire ward, darkvision, Blur, an extra spell slot …
529 essences over 8 levels, melded from common to legendary, and 111 trophies: 614 different powers to socket, more than
the DMG has magic items, for over 80,000 different magic items with up to two powers. 574 of the 614 powers (93 %) are
fully automated; the other 40, all trophies, count their uses and leave the effect to the Gamemaster. Your gear grows
with your character: the plain longsword from level 1 can become your legendary blade at level 17.

![A Fighter's gear with sockets](pictures/inventory.png)

For D&D 5e (2024 rules, dnd5e 6) on Foundry VTT 14, built on
[Beaver's Crafting](https://github.com/AngryBeaver/beavers-crafting) (5.3.2 or newer) and
[Beaver's Looting](https://github.com/AngryBeaver/beavers-looting) (2.1.0 or newer): searched bodies drop the gear
and the essences. Plain dnd5e effects, rarity and
price by the DMG, with or without midi-qol. All numbers and tables: **[GAME-RULES.md](GAME-RULES.md)**.
For the players, on paper: **[HANDOUT.html](HANDOUT.html)** (open it in a browser and print it: four A4 pages with the
rules, every essence's value per level and a sheet for your gear and its sockets).


## Lucky finds

Any sword, armor or ring that lands in an inventory may come with sockets: most have none or one faint socket, a few
have more, and a strong or even a mythic socket is a real find. The higher the level of the loot (the creature's CR,
the character's level, or the Gamemaster's choice), the more and the stronger the sockets.

The rings under an item's name and next to it in the inventory show its sockets: grey faint, blue strong, gold mythic.

**Flawed essences.** Now and then an essence drops with a flaw: attuned, a vulnerability, exposed to a creature type
(it has advantage on you), disadvantage against one, on an ability's checks or on a save, or only against one. It does what it always does, but counts as fewer levels: a stronger
essence, found earlier, that fits a weaker socket. An attuned essence makes its item need attunement. With or without
midi-qol, the rolls know it: Fire only against undead joins the damage when you hit a zombie, and a Vicious blade only against dragons is
a Dragon Slayer.

## Loot from the bodies

With [Beaver's Looting](https://github.com/AngryBeaver/beavers-looting), a slain creature gives more than coins:
- **Search the Body** finds gear now and then (35 %; the setting *Loot from bodies*: Low 25 %, Normal, High 50 % with
  more and better sockets): only a creature of humanoid form carries it (humanoids, giants,
  dragons, a creature with a weapon or armor, shape-shifters, and the names of the setting *Creatures that drop gear,
  by name*: a Ghoul, a Medusa, a Sphinx …). A weapon of the kind it fought with, armor by its Armor Class, or a ring,
  amulet, cloak … A creature with weapons or armor of its own drops one of those 60 % of the time. Its sockets are
  rolled by the creature's CR.
- **Draw Essence** gives essences, on any dead creature: part of what a body is worth comes as essences of what the
  creature stands out for (a troll's Renewal, a red dragon's Fire Ward, a lich's Arcana), now and then a lucky find a
  level higher. One try: a failed check loses them.
- A body's loot is rolled once, by whichever of the two comes first: the essences come off its coins, and either order
  gives the same. The gear's sockets are rolled with it: the chat card of the search shows them, the item gets those.

![Search the Body on an Adult Copper Dragon: its coins and Plate Armor with three sockets](pictures/loot-search-card.png)

| Kind | Chance of a drop | With weapons or armor of its own | Sockets at most |
|---|---|---|---|
| Weapon | 35 % | 60 % together: | 6 |
| Armor or shield | 13 % | one of its own | 6 |
| Ring | 14 % | 11 % | 6 |
| Amulet | 9 % | 7 % | 2 |
| Cloak | 7 % | 5 % | 2 |
| Hat | 6 % | 5 % | 2 |
| Boots | 5 % | 4 % | 2 |
| Belt | 4 % | 3 % | 2 |
| Gloves | 4 % | 3 % | 2 |
| Robe | 3 % | 2 % | 2 |
| Wand or rod (only from a spellcaster) | 11 % of a spellcaster's drops | 8 % of a spellcaster's drops | 6 |

The kinds drop as often as the Dungeon Master's Guide has magic items of them; other worn items (eyes, trinkets) take
no sockets. The plain worn items are in the compendium (folder Loot Items). Like any item that can take sockets, a
Loot Item rolls its sockets when it first lands in an inventory, and it gets one of Foundry's pictures of its kind at
random: a dropped one, and one dragged from the compendium alike. Both happen once; a trade keeps them, and a picture
you set yourself stays. All rules and tables, and what each creature stands out for:
[GAME-RULES.md](GAME-RULES.md#loot-gear-and-essences-from-a-body), also in the compendium journal **Rules**.

![The Loot Items in the compendium](pictures/loot-items.png)
![Gear found on a few bodies: a Bandit Captain, a Mage, a Knight, an Adult Red Dragon, a Lich, a Balor …](pictures/loot-drops.png)

## Imbue

The **Sockets** tab of the item sheet shows each socket and what its essence does. **Imbue** fills an empty socket,
**Unsocket** takes the essence out again. Or drag an essence from the inventory onto a socket.

In the crafting window an Imbue recipe reads like any recipe: **required** is the item, picked like an AnyOf and shown
with its sockets, its first empty one marked (click another ring to take that one); the **cost** is the essence,
listed are only those that fit the socket; the **result** is the item with the essence and what it does.

![The Sockets tab](pictures/sockets-tab.png)

![Imbue Weapon: the Longsword picked, the essences that fit its socket](pictures/crafting-imbue-pick.png)

![Imbue Armor in the crafting window](pictures/crafting-imbue.png)


## Meld and fuse

Three essences of a level meld into one of the next, ten bonus essences into the next bonus. Fusing makes one that
does both: one Might (to hit) and two Edge (damage) become Honed. Some essences branch: three Fire Ward III meld into a
Fire Resistance instead, three Fire Ward V (or nine Resistances) into a Fire Immunity, three Strength III into a
Strength Score; Resolve binds armor magic to worn gear (Warding →
Deflection, a ring's Armor Class). A flaw comes out again: meld three of the same flawed essence into one without it,
or fuse it with a trophy.

![Meld Essences](pictures/crafting-meld.png)
![Fuse Essences](pictures/crafting-fuse.png)

## The forge

More sockets, or a stronger one, only at a **forge**: the Gamemaster places the Forge of the compendium (or any token
called *forge*) where the party may improve its gear. A character next to it right-clicks the forge, or
opens the crafting window there.

![Right-click the forge](pictures/forge-menu.png)

It opens the crafting window with the forge filled in: choose the item and start.

![Add Socket at the forge](pictures/forge-window.png)

## 529 essences

Extra damage of every type and of the weapon's own (Vicious), to hit and damage, Armor Class, wards and resistance against every
damage type, immunity to the elements, Blur, saving throws, spell attack and DC, hit points, regeneration, speed, swimming, climbing,
initiative, every skill and ability, ability scores (Belt of Giant Strength), Armor Class from a ring or cloak, spell slots, darkvision up to truesight. The full list: [GAME-RULES.md](GAME-RULES.md#all-essences).

![The essences in the compendium](pictures/essences-compendium.png)

Blurred: when you are hit, you roll the d100 to make the attack miss.

![The Blur popup](pictures/blur-popup.png)

## 111 trophies

The trophies Beaver's Looting takes from monsters go into sockets too, each with a power of its monster: a Hell Hound
Tongue breathes fire once a day, a Gargoyle Heartstone shrugs off one blow, a Vampire Fang drains life on a hit. One
trophy per item; it is worth its price, which sets the socket it fits. One-use trophies
(Angel Tear, Phoenix Feather, Jeweled Skull, Wail in a Bottle) stay in their socket when used up and can be rekindled.
The full list: [GAME-RULES.md](GAME-RULES.md#trophies).

## For module developers

- `game.modules.get("beavers-imbued-gear").api`: `imbue(itemUuid, essenceUuid, at?)`, `unsocket(itemUuid, index)`,
  `socketsOf(item)`, `socketOdds(level)`, `isForge(actor, token)`, `kinds`, `essenceName`, `worthOf`.
- An item created with `flags["beavers-imbued-gear"].lootLevel` (1–20) rolls its sockets at that level, e.g. the CR
  of the creature it was looted from.
- The hook `beavers-imbued-gear.attackRollComplete` fires after an attack roll, before damage, with the targets it
  hits, from dnd5e or from midi-qol (never both). `ctx.miss(target, reason)` turns a hit into a miss,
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
