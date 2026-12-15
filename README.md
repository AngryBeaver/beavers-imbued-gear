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

![A Fighter's gear with sockets](pictures/inventory.png)

For D&D 5e (2024 rules, dnd5e 6) on Foundry VTT 14, built on
[Beaver's Crafting](https://github.com/AngryBeaver/beavers-crafting) (5.3.0 or newer). Plain dnd5e effects, rarity and
price by the DMG, with or without midi-qol. All numbers and tables: **[GAME-RULES.md](GAME-RULES.md)**.

## Lucky finds

Any sword, armor or ring that lands in an inventory may come with sockets: most have none or one faint socket, a few
have more, and a strong or even a mythic socket is a real find. The higher the level of the loot (the creature's CR,
the character's level, or the Gamemaster's choice), the more and the stronger the sockets.

The rings under an item's name and next to it in the inventory show its sockets: grey faint, blue strong, gold mythic.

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
does both: one Might (to hit) and two Edge (damage) become Honed.

![Meld Essences](pictures/crafting-meld.png)
![Fuse Essences](pictures/crafting-fuse.png)

## The forge

More sockets, or a stronger one, only at a **forge**: the Gamemaster places the Forge of the compendium (or any token
called *forge*) where the party may improve its gear. A character next to it right-clicks the forge, or
opens the crafting window there.

![Right-click the forge](pictures/forge-menu.png)

It opens the crafting window with the forge filled in: choose the item and start.

![Add Socket at the forge](pictures/forge-window.png)

## 498 essences

Extra damage of every type, Bane against every creature type, to hit and damage, Armor Class, wards against every
damage type, Blur, saving throws, spell attack and DC, hit points, regeneration, speed, swimming, climbing,
initiative, every skill and ability, spell slots, darkvision up to truesight. The full list: [GAME-RULES.md](GAME-RULES.md#all-essences).

![The essences in the compendium](pictures/essences-compendium.png)

Blurred: when you are hit, you roll the d100 to make the attack miss.

![The Blur popup](pictures/blur-popup.png)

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
