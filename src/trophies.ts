// Beaver's Looting's 111 trophies as socket pieces (FEATURES.md 7a, decided with the user 2026-12-18). Pure data, no
// Foundry: the module and the generator use the same.
//
// - A trophy is unique: one per item, never melded. It fits the kind of item of its row (weapon, armor and shields,
//   worn gear), nothing else.
// - Balance (decided 2026-12-18, TROPHY-BALANCE.md): a trophy drops on every passed Take Trophies check, so it is worth
//   what Beaver's Looting sells it for (its price by CR, doubled for legendary monsters). That price sets its level the
//   way an essence's price does (I up to 100 gp, II up to 300 …), and with it its worth, rarity, socket and imbue DC.
//   Its effect is about that level, unique, never what an essence does:
//   cantrips at will; a fixed spell once a day of at most the price level (I: 1st, II: 2nd …); uses once a day, not
//   per short rest; defense as a reaction once a day for one hit; one thing per trophy.
// - What dnd5e can do by itself: effects (immunities, advantage, senses, reach), and activities with uses (spells,
//   breaths, gazes, a heal, a damage the player adds on a hit or a crit, reactions). Socketing copies them onto the
//   item, unsocketing takes them off. What only the GM can rule stays a sentence (gm).
// - One-use trophies (Angel Tear, Phoenix Feather, Jeweled Skull, Wail in a Bottle) stay in their socket when used:
//   their power is spent ("dim") until it is rekindled (recharge: a recipe of this module).
// - specials: an essence effect of this module's own code (Blur, Spell Ward, Bane) the trophy does at that level.
//
// The ids are Beaver's Looting's system.identifier of the trophy items (the slug of the name).

import type { Change, Slot } from "./catalogue.ts";

/** how often an activity can be used: at will, once a day (or n times), once a short / long rest, or charges that
 *  never come back */
export type Uses = "will" | "day" | "sr" | "lr" | { day: number } | { charges: number };

type Action = "action" | "bonus" | "reaction";

export interface CastDef {
  type: "cast";
  /** the spell's name in dnd5e's SRD 5.2 spells (dnd5e.spells24) */
  spell: string;
  uses: Uses;
  /** a fixed save DC (else the caster's own) */
  dc?: number;
  /** cast at this level (else the spell's own) */
  level?: number;
}

export interface SaveDef {
  type: "save";
  name: string;
  uses: Uses;
  ability: string;
  dc: number;
  /** [formula, damage type][] */
  damage?: [string, string][];
  /** half the damage on a success (else none) */
  half?: boolean;
  /** an area: cone / line / radius in feet */
  area?: { type: "cone" | "line" | "radius"; size: number };
  /** range in feet (touch: 5) */
  range?: number;
  /** what happens on a failed save, for the chat card */
  fail: string;
  action?: Action;
}

export interface HealDef {
  type: "heal";
  name: string;
  uses: Uses;
  formula: string;
  action?: Action;
  text: string;
}

export interface UtilityDef {
  type: "utility";
  name: string;
  uses: Uses;
  text: string;
  action?: Action;
}

export interface AttackDef {
  type: "attack";
  name: string;
  uses: Uses;
  range: number;
  damage: [string, string][];
  text: string;
}

/** damage the player rolls on a trigger (a hit, a crit): no attack, no save */
export interface DamageDef {
  type: "damage";
  name: string;
  uses: Uses;
  damage: [string, string][];
  text: string;
}

export type ActivityDef = CastDef | SaveDef | HealDef | UtilityDef | AttackDef | DamageDef;

/** how a spent one-use trophy is rekindled (a recipe of this module, src/kinds.ts "rekindle") */
export interface Recharge {
  recipe: "rekindle" | "release" | "wail";
  /** gold it costs */
  gp?: number;
  /** an essence it takes: this kind, this level or higher */
  essence?: { kind: string; level: number };
  /** uses it gives back (else all) */
  restores?: number;
  /** how it is done, for the description */
  text: string;
}

export interface Trophy {
  /** Beaver's Looting's system.identifier */
  id: string;
  name: string;
  monster: string;
  cr: number;
  legendary: boolean;
  slot: Slot;
  /** what works, in one or two sentences (the socket's tooltip, the Sockets tab) */
  does: string;
  /** what the GM rules (no automation), shown after it */
  gm?: string;
  changes: Change[];
  activities: ActivityDef[];
  specials?: { kind: string; level: number }[];
  recharge?: Recharge;
}

/* ---------------------------------------------------------------- */
/*  Price, level and worth: by Beaver's Looting's price               */
/* ---------------------------------------------------------------- */

/** Beaver's Looting's trophy value by CR (its src/data.ts trophyValue), doubled for legendary monsters */
const CR_VALUE: [number, number][] = [[0, 5], [0.125, 5], [0.25, 10], [0.5, 15], [1, 25], [2, 50], [3, 75], [4, 100], [5, 150],
  [6, 200], [7, 250], [8, 300], [9, 400], [10, 500], [11, 750], [12, 1000], [13, 1250], [14, 1500], [15, 2000], [16, 2500],
  [17, 3000], [18, 4000], [19, 5000], [20, 6000], [21, 7500], [22, 9000], [23, 10000], [24, 12500], [30, 25000]];

export function trophyPrice(t: Pick<Trophy, "cr" | "legendary">): number {
  const value = [...CR_VALUE].reverse().find(([c]) => t.cr >= c)?.[1] ?? 5;
  return t.legendary ? value * 2 : value;
}

/** the price bands of the essences (catalogue.ts priceTop): level n up to 100 gp × 3^(n − 1) */
export function trophyLevel(t: Pick<Trophy, "cr" | "legendary">): number {
  const gp = trophyPrice(t);
  let level = 1;
  while (level < 8 && gp > 100 * 3 ** (level - 1)) level++;
  return level;
}

/** the worth of a trophy: a plain essence of its level (I 1, II 3, III 9 …): its rarity, socket and imbue DC */
export function trophyWorth(t: Pick<Trophy, "cr" | "legendary">): number {
  return 3 ** (trophyLevel(t) - 1);
}

/** the save DC of a trophy's power: by its level (I 11, II 13, III–IV 15, V 17, VI+ 18) */
const dcOf = (level: number) => [0, 11, 13, 15, 15, 17, 18, 18, 18][level];

/* ---------------------------------------------------------------- */
/*  Changes and activities                                            */
/* ---------------------------------------------------------------- */

const actor = (key: string, type: Change["type"], value: Change["value"]): Change => ({ on: "actor", key, type, value });
const immuneTo = (...conditions: string[]) => conditions.map((c) => actor("system.traits.ci.value", "add", c));
const deathAdvantage = actor("system.attributes.death.roll.mode", "add", 1);
const skillAdvantage = (skill: string) => [actor(`system.skills.${skill}.roll.mode`, "add", 1)];
const telepathy = (feet: number) => [
  actor("system.traits.languages.communication.telepathy.value", "upgrade", feet),
  actor("system.traits.languages.communication.telepathy.units", "override", "ft"),
];

const cast = (spell: string, uses: Uses, more: Partial<CastDef> = {}): CastDef => ({ type: "cast", spell, uses, ...more });
const utility = (name: string, uses: Uses, text: string, action?: Action): UtilityDef => ({ type: "utility", name, uses, text, action });
const save = (name: string, uses: Uses, ability: string, dc: number, fail: string, more: Partial<SaveDef> = {}): SaveDef =>
  ({ type: "save", name, uses, ability, dc, fail, ...more });
const damage = (name: string, uses: Uses, parts: [string, string][], text: string): DamageDef => ({ type: "damage", name, uses, damage: parts, text });
const heal = (name: string, uses: Uses, formula: string, text: string, action?: Action): HealDef => ({ type: "heal", name, uses, formula, text, action });

/* ---------------------------------------------------------------- */
/*  The trophies (decided 2026-12-18)                                 */
/* ---------------------------------------------------------------- */

type Row = [name: string, monster: string, cr: number, legendary: boolean, slot: Slot,
  build: (dc: number) => Omit<Trophy, "id" | "name" | "monster" | "cr" | "legendary" | "slot">];

const none = { changes: [] as Change[] };

const ROWS: Row[] = [
  /* ---------- price I (CR 0–4): up to a 1st-level spell once a day ---------- */
  ["Cranium Rat Brain", "cranium rat", 0, false, "gear", () => ({
    does: "Telepathy 30 feet.", changes: telepathy(30), activities: [],
  })],
  ["Glow Gland", "fire beetle", 0, false, "gear", () => ({
    does: "Light at will: the gland glows, you can cover it.", ...none, activities: [cast("Light", "will")],
  })],
  ["Shrieker Cap", "shrieker", 0, false, "gear", () => ({
    does: "Alarm once a day: the cap shrieks.", ...none, activities: [cast("Alarm", "day")],
  })],
  ["Slaad Tadpole Tongue", "slaad", 0.125, false, "gear", () => ({
    does: "Chaos Reroll once a day: when you roll a 1 on a d20 Test, reroll it.",
    ...none, activities: [utility("Chaos Reroll", "day", "You reroll a 1 on a d20 Test and must use the new roll.", "reaction")],
  })],
  ["Stirge Proboscis", "stirge", 0.125, false, "weapon", () => ({
    does: "Blood Drain once a day on a hit: you regain 1d4 hit points.",
    ...none, activities: [heal("Blood Drain", "day", "1d4", "On a hit with this weapon.", "bonus")],
  })],
  ["Blink Dog Tuft", "blink dog", 0.25, false, "gear", () => ({
    does: "Blink once a day: as a bonus action you teleport up to 10 feet to a space you can see.",
    ...none, activities: [utility("Blink", "day", "You teleport up to 10 feet to an unoccupied space you can see.", "bonus")],
  })],
  ["Cockatrice Beak", "cockatrice", 0.5, false, "gear", (dc) => ({
    does: `Stone Peck once a day: a creature you touch makes a Constitution save (DC ${dc}).`,
    ...none, activities: [save("Stone Peck", "day", "con", dc, "restrained by creeping stone until the end of its next turn", { range: 5 })],
  })],
  ["Rust Monster Antenna", "rust monster", 0.5, false, "weapon", () => ({
    does: "Corrode once a day on a hit: the target's nonmagical metal armor or shield gets −1 AC until it is mended.",
    ...none, activities: [utility("Corrode", "day", "The target's nonmagical metal armor or shield: −1 AC until mended.")],
  })],
  ["Darkness Sac", "darkmantle", 0.5, false, "gear", () => ({
    does: "Darkness Aura once a day: magical darkness 10 feet around you until the start of your next turn.",
    ...none, activities: [utility("Darkness Aura", "day", "Magical darkness in 10 feet around you until the start of your next turn.")],
  })],
  ["Dryad Blossom", "dryad", 1, false, "gear", () => ({
    does: "Druidcraft three times a day.", ...none, activities: [cast("Druidcraft", { day: 3 })],
  })],
  ["Giant Strider Fire Plume", "giant strider", 1, false, "armor", () => ({
    does: "Fire Shrug once a day: as a reaction the fire damage you take is reduced by 1d10.",
    ...none, activities: [utility("Fire Shrug", "day", "Reduce the fire damage you take by 1d10.", "reaction")],
  })],
  ["Imp Stinger", "imp", 1, false, "armor", () => ({
    does: "Vanish once a day: as a reaction when you are hit you turn invisible until the start of your next turn.",
    ...none, activities: [utility("Vanish", "day", "You are invisible until the start of your next turn.", "reaction")],
  })],
  ["Harpy Song Feather", "harpy", 1, false, "gear", (dc) => ({
    does: `Charm Person once a day (save DC ${dc}).`, ...none, activities: [cast("Charm Person", "day", { dc })],
  })],
  ["Faerie Dragon Scale", "faerie dragon", 1, false, "gear", (dc) => ({
    does: `Euphoria Breath once a day: a 5-foot cone, Wisdom save (DC ${dc}).`,
    ...none, activities: [save("Euphoria Breath", "day", "wis", dc, "no reactions, it moves randomly for 1 round", { area: { type: "cone", size: 5 } })],
  })],
  ["Nothic's Weeping Eye", "nothic", 2, false, "gear", () => ({
    does: "Detect Magic once a day; advantage on Insight checks.", changes: skillAdvantage("ins"), activities: [cast("Detect Magic", "day")],
  })],
  ["Babbling Tongue", "gibbering mouther", 2, false, "gear", (dc) => ({
    does: `Gibbering once a day: creatures within 10 feet that hear you make a Wisdom save (DC ${dc}).`,
    ...none, activities: [save("Gibbering", "day", "wis", dc, "it can take no reactions until your next turn", { area: { type: "radius", size: 10 } })],
  })],
  ["Mimic Adhesive", "mimic", 2, false, "weapon", (dc) => ({
    does: `Sticky once a day on a hit: Strength save (DC ${dc}).`,
    ...none, activities: [save("Sticky", "day", "str", dc, `grappled (escape DC ${dc})`)],
    gm: "You can't drop this weapon unwillingly.",
  })],
  ["Pegasus Feather", "pegasus", 2, false, "gear", () => ({
    does: "Feather Fall once a day.", ...none, activities: [cast("Feather Fall", "day")],
  })],
  ["Sea Hag's Eye", "sea hag", 2, false, "gear", (dc) => ({
    does: `Horrific Glare once a day: a creature within 30 feet makes a Wisdom save (DC ${dc}).`,
    ...none, activities: [save("Horrific Glare", "day", "wis", dc, "frightened of you until the end of its next turn", { range: 30 })],
  })],
  ["Captured Wisp Light", "will-o'-wisp", 2, false, "gear", () => ({
    does: "Light and Dancing Lights at will.", ...none, activities: [cast("Light", "will"), cast("Dancing Lights", "will")],
  })],
  ["Cube Jelly", "gelatinous cube", 2, false, "armor", () => ({
    does: "Slippery once a day: as a reaction you escape a grapple or being engulfed.",
    ...none, activities: [utility("Slippery", "day", "You escape a grapple or being engulfed.", "reaction")],
  })],
  ["Gargoyle Heartstone", "gargoyle", 2, false, "armor", () => ({
    does: "Stone Skin once a day: as a reaction you have resistance to the bludgeoning, piercing or slashing damage of one hit.",
    ...none, activities: [utility("Stone Skin", "day", "Resistance to the bludgeoning, piercing or slashing damage of this hit.", "reaction")],
  })],
  ["Griffon Feather", "griffon", 2, false, "weapon", () => ({
    does: "Fletching: the long range of this weapon is 30 feet longer.",
    changes: [{ on: "item", key: "system.range.long", type: "add", value: 30 }], activities: [],
  })],
  ["Paralytic Tentacle", "carrion crawler", 2, false, "weapon", (dc) => ({
    does: `Paralytic Tentacle once a day on a hit: Constitution save (DC ${dc}).`,
    ...none, activities: [save("Paralytic Tentacle", "day", "con", dc, "paralyzed until the end of its next turn")],
  })],
  ["Shadow Mastiff Hide", "shadow mastiff", 2, false, "armor", () => ({
    does: "Shadow Blend once a day: in dim light or darkness you become invisible as a bonus action, until you move or attack.",
    ...none, activities: [utility("Shadow Blend", "day", "Invisible until you move or attack; only in dim light or darkness.", "bonus")],
  })],
  ["Meenlock Fear Gland", "meenlock", 2, false, "gear", (dc) => ({
    does: `Fear Aura once a day: creatures within 10 feet make a Wisdom save (DC ${dc}).`,
    ...none, activities: [save("Fear Aura", "day", "wis", dc, "frightened until the end of its next turn", { area: { type: "radius", size: 10 } })],
  })],
  ["Devourer Brain", "intellect devourer", 2, false, "gear", (dc) => ({
    does: `Devour Intellect once a day: a creature within 10 feet makes an Intelligence save (DC ${dc}), 2d10 psychic damage.`,
    ...none, activities: [save("Devour Intellect", "day", "int", dc, "2d10 psychic damage", { damage: [["2d10", "psychic"]], range: 10 })],
  })],
  ["Peryton Feather", "peryton", 2, false, "weapon", () => ({
    does: "Dive once a day: a ranged hit after you moved 20 feet in a straight line deals 2d6 extra piercing damage.",
    ...none, activities: [damage("Dive", "day", [["2d6", "piercing"]], "After you moved 20 feet in a straight line.")],
  })],
  ["Basilisk Eye", "basilisk", 3, false, "weapon", (dc) => ({
    does: `Petrifying Gaze once a day after a critical hit: the target makes a Constitution save (DC ${dc}).`,
    ...none, activities: [save("Petrifying Gaze", "day", "con", dc, "restrained by creeping stone; petrified on a second fail")],
  })],
  ["Owlbear Feather", "owlbear", 3, false, "gear", () => ({
    does: "Advantage on Athletics checks (the owlbear's hug).", changes: skillAdvantage("ath"), activities: [],
  })],
  ["Phase Silk", "phase spider", 3, false, "armor", () => ({
    does: "Ethereal Jaunt once a day: as a bonus action you step into the Ethereal Plane until the start of your next turn.",
    ...none, activities: [utility("Ethereal Jaunt", "day", "You are in the Ethereal Plane until the start of your next turn.", "bonus")],
  })],
  ["Hell Hound Tongue", "hell hound", 3, false, "gear", (dc) => ({
    does: `Fire Breath once a day: a 15-foot cone, Dexterity save (DC ${dc}), 3d6 fire damage, half on a success.`,
    ...none, activities: [save("Fire Breath", "day", "dex", dc, "3d6 fire damage", { damage: [["3d6", "fire"]], half: true, area: { type: "cone", size: 15 } })],
  })],
  ["Hag's Gnarled Finger", "green hag", 3, false, "gear", (dc) => ({
    does: `Bane once a day (save DC ${dc}); Minor Illusion at will.`, ...none, activities: [cast("Bane", "day", { dc }), cast("Minor Illusion", "will")],
  })],
  ["Manticore Tail Spike", "manticore", 3, false, "weapon", () => ({
    does: "Spike Volley once a day: three ranged attacks (100 feet) as one action, 1d6 piercing each.",
    ...none, activities: [{ type: "attack", name: "Spike Volley", uses: "day", range: 100, damage: [["1d6", "piercing"]], text: "Roll it three times, one action." }],
  })],
  ["Doppelganger Skin", "doppelganger", 3, false, "gear", () => ({
    does: "Disguise Self once a day.", ...none, activities: [cast("Disguise Self", "day")],
  })],
  ["Winter Wolf Frost Fang", "winter wolf", 3, false, "weapon", (dc) => ({
    does: `Frozen Ground once a day on a hit: Strength save (DC ${dc}).`,
    ...none, activities: [save("Frozen Ground", "day", "str", dc, "its speed is 0 until the end of its next turn")],
  })],
  ["Lycanthrope Pelt", "werewolf", 3, false, "armor", () => ({
    does: "Wolf Hide once a day: as a reaction you halve the bludgeoning, piercing or slashing damage of a nonmagical, nonsilvered weapon.",
    ...none, activities: [utility("Wolf Hide", "day", "Halve the damage of this hit (a nonmagical, nonsilvered weapon).", "reaction")],
  })],
  ["Cave Fisher Filament", "cave fisher", 3, false, "weapon", (dc) => ({
    does: `Tether once a day on a thrown or ranged hit: Strength save (DC ${dc}).`,
    ...none, activities: [save("Tether", "day", "str", dc, `it can't move farther away from you (escape DC ${dc} Strength)`)],
  })],
  ["Redcap's Cap", "redcap", 3, false, "weapon", () => ({
    does: "Bloodthirsty once a day: after a hit, make one more attack with this weapon.",
    ...none, activities: [utility("Bloodthirsty", "day", "Make one more attack with this weapon.", "bonus")],
  })],
  ["Flail Snail Shell", "flail snail", 3, false, "armor", () => ({
    does: "Antimagic Shell once a day: as a reaction, a spell that targets only you fails on a 5 or 6 on a d6.",
    ...none, activities: [{ type: "utility", name: "Antimagic Shell", uses: "day", text: "On a 5 or 6 the spell fails.", action: "reaction" }],
  })],
  ["Shimmering Hide", "displacer beast", 3, false, "armor", () => ({
    does: "Displacement once a day: as a reaction a critical hit against you becomes a normal hit.",
    ...none, activities: [utility("Displacement", "day", "This critical hit is a normal hit.", "reaction")],
  })],
  ["Horror Hook", "hook horror", 3, false, "weapon", () => ({
    does: "Hook once a day on a hit: you pull the target 10 feet toward you (Large or smaller).",
    ...none, activities: [utility("Hook", "day", "Pull the target 10 feet toward you.")],
  })],
  ["Grell Beak", "grell", 3, false, "weapon", (dc) => ({
    does: `Grell Poison once a day on a hit: Constitution save (DC ${dc}).`,
    ...none, activities: [save("Grell Poison", "day", "con", dc, "poisoned; paralyzed while poisoned this way (a save at the end of each turn)")],
  })],
  ["Yeti Claw", "yeti", 3, false, "weapon", (dc) => ({
    does: `Chilling Gaze once a day: a creature within 30 feet makes a Constitution save (DC ${dc}), 2d6 cold damage.`,
    ...none, activities: [save("Chilling Gaze", "day", "con", dc, "2d6 cold damage and speed 0 for a round", { damage: [["2d6", "cold"]], range: 30 })],
  })],
  ["Couatl Rainbow Feather", "couatl", 4, false, "gear", () => ({
    does: "Truthful Mind once a day: as a reaction you have advantage on a save against being charmed.",
    ...none, activities: [utility("Truthful Mind", "day", "Advantage on this save against being charmed.", "reaction")],
  })],
  ["Ever-Burning Skull", "flameskull", 4, false, "gear", () => ({
    does: "Light at will. Flame Bolt: when you score a critical hit, a fire bolt hits a random enemy within 30 feet of the target, 1d10 fire damage.",
    ...none, activities: [cast("Light", "will"), damage("Flame Bolt", "will", [["1d10", "fire"]], "On a critical hit: a random enemy within 30 feet of the target.")],
  })],
  ["Wail in a Bottle", "banshee", 4, false, "gear", (dc) => ({
    does: `Wail once: creatures within 30 feet that hear it make a Constitution save (DC ${dc}); then the wail is spent.`,
    ...none, activities: [save("Wail", { charges: 1 }, "con", dc, "with 20 hit points or fewer it drops to 0 (not constructs and undead); others take 3d6 psychic", { area: { type: "radius", size: 30 } })],
    recharge: { recipe: "wail", text: "Catch a Wail: next to a dead banshee the trophy catches its last wail (right-click it)." },
  })],

  /* ---------- price II (CR 5–8): up to a 2nd-level spell once a day ---------- */
  ["Bulette Back Plate", "bulette", 5, false, "armor", (dc) => ({
    does: `Deadly Leap once a day: you jump onto creatures, Dexterity save (DC ${dc}), 3d6 bludgeoning damage.`,
    ...none, activities: [save("Deadly Leap", "day", "dex", dc, "3d6 bludgeoning damage and prone", { damage: [["3d6", "bludgeoning"]], area: { type: "radius", size: 5 } })],
  })],
  ["Troll's Regrowing Hand", "troll", 5, false, "gear", () => ({
    does: "Regenerate once a day: as a bonus action you regain hit points equal to your Constitution score.",
    ...none, activities: [heal("Regenerate", "day", "@abilities.con.value", "Not after fire or acid damage this turn.", "bonus")],
  })],
  ["Salamander Fire Gland", "salamander", 5, false, "weapon", () => ({
    does: "Ignite once a day on a hit: the target burns, 2d6 fire damage at the start of each of its turns until it puts the fire out (an action).",
    ...none, activities: [damage("Ignite", "day", [["2d6", "fire"]], "At the start of each of its turns until it puts the fire out.")],
  })],
  ["Hag's Heartstone", "night hag", 5, false, "gear", () => ({
    does: "See Invisibility once a day.", ...none, activities: [cast("See Invisibility", "day")],
    gm: "Magic can't put you to sleep.",
  })],
  ["Galvanic Heart", "flesh golem", 5, false, "gear", () => ({
    does: "Galvanic once a day: as a reaction, lightning damage that hits you heals half of it instead.",
    ...none, activities: [utility("Galvanic", "day", "Regain half the lightning damage as hit points instead of taking it.", "reaction")],
  })],
  ["Xorn Gizzard", "xorn", 5, false, "gear", () => ({
    does: "Treasure Sense: Locate Object once a day (precious metals and stones).", ...none, activities: [cast("Locate Object", "day")],
  })],
  ["Catoblepas Eye", "catoblepas", 5, false, "gear", (dc) => ({
    does: `Death Ray once a day: a creature within 30 feet makes a Constitution save (DC ${dc}), 3d8 necrotic damage, half on a success.`,
    ...none, activities: [save("Death Ray", "day", "con", dc, "3d8 necrotic damage", { damage: [["3d8", "necrotic"]], half: true, range: 30 })],
  })],
  ["Shadow Tar", "banderhobb", 5, false, "armor", () => ({
    does: "Shadow Stealth once a day: in dim light or darkness you hide as a bonus action, with advantage.",
    ...none, activities: [utility("Shadow Stealth", "day", "Hide with advantage; only in dim light or darkness.", "bonus")],
  })],
  ["Burrower Mandible", "umber hulk", 5, false, "weapon", (dc) => ({
    does: `Confusing Gaze once a day: a creature within 30 feet that sees you makes a Wisdom save (DC ${dc}).`,
    ...none, activities: [save("Confusing Gaze", "day", "wis", dc, "confused (as the spell Confusion) until the end of its next turn", { range: 30 })],
  })],
  ["Kyuss Worm", "spawn of kyuss", 5, false, "weapon", (dc) => ({
    does: `Kyuss Worm once a day on a hit: Constitution save (DC ${dc}).`,
    ...none, activities: [save("Kyuss Worm", "day", "con", dc, "infested: 2d6 necrotic at the start of each of its turns until cured (Lesser Restoration) or a save at the end of its turn")],
  })],
  ["Memory Gel", "oblex", 5, false, "gear", (dc) => ({
    does: `Eat Memories once a day: a creature you hit makes an Intelligence save (DC ${dc}).`,
    ...none, activities: [save("Eat Memories", "day", "int", dc, "it forgets the last minute; you learn one thing it knew")],
  })],
  ["Gorgon Breath Sac", "gorgon", 5, false, "gear", (dc) => ({
    does: `Petrifying Breath once a day: a 30-foot cone, Constitution save (DC ${dc}).`,
    ...none, activities: [save("Petrifying Breath", "day", "con", dc, "restrained; petrified on a second fail", { area: { type: "cone", size: 30 } })],
  })],
  ["Unicorn Horn", "unicorn", 5, true, "gear", () => ({
    does: "Lay on Hands once a day: you heal 2d8 hit points and end the poisoned condition.",
    ...none, activities: [heal("Lay on Hands", "day", "2d8", "It also ends the poisoned condition.")],
  })],
  ["Medusa's Serpent Lock", "medusa", 6, false, "gear", () => ({
    does: "Immune to the petrified condition.", changes: immuneTo("petrified"), activities: [],
  })],
  ["Wyvern Stinger", "wyvern", 6, false, "weapon", (dc) => ({
    does: `Wyvern Venom once a day on a hit: Constitution save (DC ${dc}), 3d6 poison damage, half on a success.`,
    ...none, activities: [save("Wyvern Venom", "day", "con", dc, "3d6 poison damage", { damage: [["3d6", "poison"]], half: true })],
  })],
  ["Unseen Essence", "invisible stalker", 6, false, "gear", () => ({
    does: "Invisibility once a day.", ...none, activities: [cast("Invisibility", "day")],
  })],
  ["Gazer Eye", "gazer", 6, false, "gear", (dc) => ({
    does: `Eye Ray once a day: a creature within 60 feet makes a save (DC ${dc}); the ray dazes, frightens, freezes (2d8 cold) or pushes 30 feet.`,
    ...none, activities: [save("Eye Ray", "day", "dex", dc, "the ray you chose: dazed (incapacitated), frightened, 2d8 cold, or pushed 30 feet", { damage: [["2d8", "cold"]], range: 60 })],
  })],
  ["Bodak Eye", "bodak", 6, false, "gear", (dc) => ({
    does: `Death Gaze once a day: a creature within 30 feet that sees you makes a Constitution save (DC ${dc}), 3d10 psychic damage.`,
    ...none, activities: [save("Death Gaze", "day", "con", dc, "3d10 psychic damage", { damage: [["3d10", "psychic"]], range: 30 })],
  })],
  ["Annis Iron Claw", "annis hag", 6, false, "weapon", (dc) => ({
    does: `Crushing Hug once a day on a hit: Strength save (DC ${dc}), 2d10 bludgeoning damage.`,
    ...none, activities: [save("Crushing Hug", "day", "str", dc, `2d10 bludgeoning damage and grappled (escape DC ${dc})`, { damage: [["2d10", "bludgeoning"]] })],
  })],
  ["Cyclops Eye", "cyclops", 6, false, "gear", () => ({
    does: "Augury once a day.", ...none, activities: [cast("Augury", "day")],
  })],
  ["Graystaff Splinter", "bheur hag", 7, false, "gear", () => ({
    does: "Levitate once a day.", ...none, activities: [cast("Levitate", "day")],
  })],
  ["Korred Hair", "korred", 7, false, "gear", (dc) => ({
    does: `Entangling Hair once a day: a creature within 20 feet makes a Strength save (DC ${dc}).`,
    ...none, activities: [save("Entangling Hair", "day", "str", dc, "restrained by the rope of hair", { range: 20 })],
  })],
  ["Cloaker Wing Membrane", "cloaker", 8, false, "armor", () => ({
    does: "Shadow Cloak once a day: as a reaction, attacks against you have disadvantage until your next turn.",
    ...none, activities: [utility("Shadow Cloak", "day", "Attacks against you have disadvantage until your next turn.", "reaction")],
  })],
  ["Hydra Blood", "hydra", 8, false, "gear", () => ({
    does: "Regrow once a day: as a reaction you drop to 1 hit point instead of 0 (a new head grows).",
    ...none, activities: [utility("Regrow", "day", "You drop to 1 hit point instead of 0.", "reaction")],
  })],
  ["Corpse Flower Bloom", "corpse flower", 8, false, "gear", () => ({
    does: "Raise Corpse once a day: a humanoid corpse within 10 feet rises as a zombie that fights for you for 1 minute.",
    ...none, activities: [utility("Raise Corpse", "day", "A humanoid corpse within 10 feet rises as a zombie under your command for 1 minute.")],
  })],

  /* ---------- price III (CR 9–11): up to a 3rd-level spell once a day ---------- */
  ["Treant Heartwood", "treant", 9, false, "weapon", () => ({
    does: "Animate Tree once a day: a tree within 60 feet fights for you for 1 minute.",
    ...none, activities: [utility("Animate Tree", "day", "One tree within 60 feet animates and fights for you for 1 minute.")],
  })],
  ["Living Clay", "clay golem", 9, false, "armor", () => ({
    does: "Clay Body once a day: as a reaction you halve the acid damage you take.",
    ...none, activities: [utility("Clay Body", "day", "Halve the acid damage you take.", "reaction")],
    gm: "Damage can't reduce your hit point maximum.",
  })],
  ["Mind Tentacle", "mind flayer", 9, false, "gear", (dc) => ({
    does: `Mind Blast once a day: a 30-foot cone, Intelligence save (DC ${dc}), 3d8 psychic damage.`,
    ...none, activities: [save("Mind Blast", "day", "int", dc, "3d8 psychic damage and stunned until the end of its next turn", { damage: [["3d8", "psychic"]], area: { type: "cone", size: 30 } })],
  })],
  ["Frost Gland", "frost salamander", 9, false, "weapon", () => ({
    does: "Frost Bite once a day on a hit: 2d6 extra cold damage, and the target's speed is halved until the start of your next turn.",
    ...none, activities: [damage("Frost Bite", "day", [["2d6", "cold"]], "The target's speed is halved until the start of your next turn.")],
  })],
  ["Golem Rune Stone", "stone golem", 10, false, "weapon", (dc) => ({
    does: `Slow once a day on a hit: the target makes a Wisdom save (DC ${dc}).`,
    ...none, activities: [save("Slow", "day", "wis", dc, "slowed as the spell Slow for 1 minute")],
  })],
  ["Angel Tear", "deva", 10, false, "gear", () => ({
    does: "Raise Dead once, without the diamond: then the tear is dim.", ...none, activities: [cast("Raise Dead", { charges: 1 })],
    recharge: { recipe: "rekindle", gp: 500, essence: { kind: "radiant", level: 3 }, text: "Rekindle Trophy: a diamond worth 500 gp and a Radiant Essence III or higher." },
  })],
  ["Froghemoth Tongue", "froghemoth", 10, false, "gear", (dc) => ({
    does: `Tongue once a day: a creature within 20 feet makes a Strength save (DC ${dc}).`,
    ...none, activities: [save("Tongue", "day", "str", dc, `grappled (escape DC ${dc}) and pulled next to you`, { range: 20 })],
  })],
  ["Death Kiss Tentacle", "death kiss", 10, false, "weapon", () => ({
    does: "Its reach is at least 10 feet. Blood Drain once a day on a hit: 2d6 extra lightning damage, you regain half of it.",
    changes: [{ on: "item", key: "system.range.reach", type: "upgrade", value: 10 }],
    activities: [damage("Blood Drain", "day", [["2d6", "lightning"]], "You regain hit points equal to half of it.")],
  })],
  ["Seasonal Blossom", "eladrin", 10, false, "gear", () => ({
    does: "Fey Step once a day: Misty Step.", ...none, activities: [cast("Misty Step", "day")],
    gm: "With the season's rider: spring charms, summer burns, autumn calms, winter frightens.",
  })],
  ["Remorhaz Heat Plate", "remorhaz", 11, false, "armor", () => ({
    does: "Heated Body once a day for 1 minute: a creature that hits you with a melee attack takes 2d6 fire damage.",
    ...none, activities: [damage("Heated Body", "day", [["2d6", "fire"]], "For 1 minute: to a creature that hits you with a melee attack.")],
  })],
  ["Roc Feather", "roc", 11, false, "gear", () => ({
    does: "Fly once a day.", ...none, activities: [cast("Fly", "day")],
  })],
  ["Bottled Breeze", "djinni", 11, false, "gear", (dc) => ({
    does: `Whirlwind once a day: a creature within 30 feet makes a Strength save (DC ${dc}).`,
    ...none, activities: [save("Whirlwind", "day", "str", dc, "restrained in the whirlwind until the end of its next turn", { range: 30 })],
  })],
  ["Brass Ember", "efreeti", 11, false, "armor", () => ({
    does: "Brass Skin once a day: as a reaction you halve the fire damage you take. Heat Metal once a day.",
    ...none, activities: [utility("Brass Skin", "day", "Halve the fire damage you take.", "reaction"), cast("Heat Metal", "day")],
  })],
  ["Behir Lightning Gland", "behir", 11, false, "gear", (dc) => ({
    does: `Lightning Breath once a day: a 20-foot line, Dexterity save (DC ${dc}), 5d10 lightning damage, half on a success.`,
    ...none, activities: [save("Lightning Breath", "day", "dex", dc, "5d10 lightning damage", { damage: [["5d10", "lightning"]], half: true, area: { type: "line", size: 20 } })],
  })],

  /* ---------- price IV (CR 12–16, legendary 10–13): up to a 4th-level spell once a day ---------- */
  ["Aboleth Mucus", "aboleth", 10, true, "gear", () => ({
    does: "Charm Monster once a day.", ...none, activities: [cast("Charm Monster", "day")],
    gm: "You can breathe water.",
  })],
  ["Sphinx Riddle Plume", "sphinx", 11, true, "gear", () => ({
    does: "Divination once a day; advantage on Initiative.",
    changes: [actor("system.attributes.init.roll.mode", "add", 1)], activities: [cast("Divination", "day")],
  })],
  ["Ki-rin Horn", "ki-rin", 12, true, "gear", () => ({
    does: "Immune to the charmed condition. Lesser Restoration once a day.", changes: immuneTo("charmed"), activities: [cast("Lesser Restoration", "day")],
  })],
  ["Rakshasa's Reversed Hand", "rakshasa", 13, false, "gear", () => ({
    does: "Remove Curse once a day. Reversed Ward once a day: as a reaction you have advantage on a save against a spell.",
    ...none, activities: [cast("Remove Curse", "day"), utility("Reversed Ward", "day", "Advantage on this save against a spell.", "reaction")],
  })],
  ["Shadow Scale", "shadow dragon", 13, false, "armor", () => ({
    does: "Living Shadow once a day for 1 minute: in dim light or darkness you have resistance to all damage but force, psychic and radiant.",
    ...none, activities: [utility("Living Shadow", "day", "For 1 minute, while in dim light or darkness: resistance to all damage but force, psychic and radiant.", "bonus")],
  })],
  ["Vampire Fang", "vampire", 13, true, "weapon", () => ({
    does: "Life Drain once a day on a hit: 4d6 extra necrotic damage, and you regain that many hit points.",
    ...none, activities: [damage("Life Drain", "day", [["4d6", "necrotic"]], "You regain hit points equal to it.")],
  })],
  ["Antimagic Eye", "beholder", 13, true, "gear", (dc) => ({
    does: `Antimagic Gaze once a day: creatures in a 30-foot cone make an Intelligence save (DC ${dc}).`,
    ...none, activities: [save("Antimagic Gaze", "day", "int", dc, "it can't cast spells until the end of your next turn", { area: { type: "cone", size: 30 } })],
  })],
  ["Purple Worm Stinger", "purple worm", 15, false, "weapon", (dc) => ({
    does: `Tail Sting once a day on a hit: Constitution save (DC ${dc}), 8d6 poison damage, half on a success.`,
    ...none, activities: [save("Tail Sting", "day", "con", dc, "8d6 poison damage", { damage: [["8d6", "poison"]], half: true })],
  })],
  ["Iron Golem Core", "iron golem", 16, false, "armor", () => ({
    does: "Fire Absorption once a day: as a reaction, fire damage that hits you heals you instead.",
    ...none, activities: [utility("Fire Absorption", "day", "Regain hit points equal to the fire damage instead of taking it.", "reaction")],
  })],

  /* ---------- price V (CR 17–21, legendary 14–18): up to a 5th-level spell once a day ---------- */
  ["Elder Brain Fragment", "elder brain", 14, true, "gear", (dc) => ({
    does: `Telepathy 1 mile. Mind Blast once a day: a 60-foot cone, Intelligence save (DC ${dc}), 5d10 psychic damage, half on a success.`,
    changes: telepathy(5280), activities: [save("Mind Blast", "day", "int", dc, "5d10 psychic damage and stunned until the end of its next turn", { damage: [["5d10", "psychic"]], half: true, area: { type: "cone", size: 60 } })],
  })],
  ["Embalmed Heart", "mummy", 15, true, "gear", (dc) => ({
    does: `Immune to the frightened condition. Dreadful Glare once a day: a creature within 60 feet you see makes a Wisdom save (DC ${dc}).`,
    changes: immuneTo("frightened"), activities: [save("Dreadful Glare", "day", "wis", dc, "frightened and paralyzed until the end of its next turn", { range: 60 })],
  })],
  ["Phoenix Feather", "phoenix", 16, true, "gear", (dc) => ({
    does: `Fiery Rebirth once: when you die you burst into flame (20 feet, Dexterity save DC ${dc}, 4d10 fire) and come back at the next dawn with all your hit points; then the feather is ash.`,
    ...none, activities: [save("Fiery Rebirth", { charges: 1 }, "dex", dc, "4d10 fire damage", { damage: [["4d10", "fire"]], half: true, area: { type: "radius", size: 20 }, action: "reaction" })],
    recharge: { recipe: "rekindle", essence: { kind: "fire", level: 5 }, text: "Rekindle Trophy: a Fire Essence V or higher grows the feather back from its ash." },
  })],
  ["Hellfire Ember", "death knight", 17, false, "weapon", (dc) => ({
    does: `Hellfire Orb once a day: a 20-foot sphere within 120 feet, Dexterity save (DC ${dc}), 5d6 fire and 5d6 necrotic damage, half on a success.`,
    ...none, activities: [save("Hellfire Orb", "day", "dex", dc, "5d6 fire and 5d6 necrotic damage", { damage: [["5d6", "fire"], ["5d6", "necrotic"]], half: true, area: { type: "radius", size: 20 }, range: 120 })],
  })],
  ["Phylactery Shard", "dracolich", 17, true, "armor", () => ({
    does: "Advantage on death saving throws. Undeath once a day: as a reaction you drop to 1 hit point instead of 0.",
    changes: [deathAdvantage], activities: [utility("Undeath", "day", "You drop to 1 hit point instead of 0.", "reaction")],
  })],
  ["Jeweled Skull", "demilich", 18, true, "gear", () => ({
    does: "Trap Soul, four gems: a creature you kill has its soul trapped in a gem; it can't be raised until you release it.",
    ...none, activities: [utility("Trap Soul", { charges: 4 }, "The soul of a creature you just killed goes into a gem of the skull.", "reaction")],
    recharge: { recipe: "release", restores: 1, text: "Release a Soul: a gem is free again (the creature can be raised)." },
  })],

  /* ---------- price VI (legendary CR 19–23): up to a 6th-level spell once a day ---------- */
  ["Balor Ember", "balor", 19, true, "armor", () => ({
    does: "Fire Aura once a day for 1 minute: a creature that ends its turn within 5 feet of you takes 3d6 fire damage.",
    ...none, activities: [damage("Fire Aura", "day", [["3d6", "fire"]], "For 1 minute: to a creature that ends its turn within 5 feet of you.")],
  })],
  ["Pit Fiend Horn", "pit fiend", 20, true, "weapon", () => ({
    does: "Immune to the frightened condition. Infernal Strike once a day on a hit: 6d6 extra fire damage, and the target can't regain hit points until the start of your next turn.",
    changes: immuneTo("frightened"), activities: [damage("Infernal Strike", "day", [["6d6", "fire"]], "The target can't regain hit points until the start of your next turn.")],
  })],
  ["Leviathan Pearl", "leviathan", 20, true, "gear", (dc) => ({
    does: `Great Wave once a day: a 60-foot line of water, Dexterity save (DC ${dc}), 8d10 bludgeoning damage, half on a success.`,
    ...none, activities: [save("Great Wave", "day", "dex", dc, "8d10 bludgeoning damage and prone", { damage: [["8d10", "bludgeoning"]], half: true, area: { type: "line", size: 60 } })],
    gm: "You can breathe water.",
  })],
  ["Archfiend Essence", "archfiend", 20, true, "gear", () => ({
    does: "Infernal Gift once a day: you cast a spell you know of 6th level or lower without a spell slot.",
    ...none, activities: [utility("Infernal Gift", "day", "Cast a spell you know of 6th level or lower without a spell slot.")],
    gm: "Your fiendish patron is listening.",
  })],
  ["Lich Dust", "lich", 21, true, "gear", () => ({
    does: "Advantage on death saving throws. Undying three times a day: as a reaction (so once a round) you drop to 1 hit point instead of 0.",
    changes: [deathAdvantage], activities: [utility("Undying", { day: 3 }, "You drop to 1 hit point instead of 0.", "reaction")],
    gm: "Immune to death spells: magic that kills outright (Power Word Kill, a Disintegrate that would kill) leaves you at 1 hit point. Lich's Hunger: while you have 1 hit point, the damage you deal with an attack heals you as much.",
  })],
  ["Zaratan Shell Fragment", "zaratan", 22, true, "armor", () => ({
    does: "Shell Defense at will: you withdraw into the shell (AC +5, advantage on Strength and Constitution saves, speed 0) until you come out as a bonus action.",
    ...none, activities: [utility("Shell Defense", "will", "AC +5, advantage on Strength and Constitution saves, speed 0, until you come out as a bonus action.")],
  })],
  ["Kraken Ink", "kraken", 23, true, "gear", (dc) => ({
    does: `Lightning Storm once a day: up to three creatures within 120 feet make a Dexterity save (DC ${dc}), 4d10 lightning damage, half on a success.`,
    ...none, activities: [save("Lightning Storm", "day", "dex", dc, "4d10 lightning damage", { damage: [["4d10", "lightning"]], half: true, range: 120 })],
    gm: "You can breathe water.",
  })],
  ["Storm Pearl", "elder tempest", 23, true, "gear", () => ({
    does: "Chain Lightning once a day.", ...none, activities: [cast("Chain Lightning", "day")],
  })],
  ["Empyrean Ichor", "empyrean", 23, true, "gear", () => ({
    does: "Bolster once a day: allies within 120 feet add 1d4 to their d20 Tests for 1 minute.",
    ...none, activities: [utility("Bolster", "day", "Allies within 120 feet add 1d4 to their d20 Tests for 1 minute.", "bonus")],
  })],

  /* ---------- price VII ---------- */
  ["Tarrasque Scale", "tarrasque", 30, true, "armor", (dc) => ({
    does: `Reflective Carapace once a day: as a reaction, a spell that targets only you is reflected at its caster on a 6 on a d6. Frightful Presence once a day: creatures within 120 feet make a Wisdom save (DC ${dc}).`,
    ...none, activities: [utility("Reflective Carapace", "day", "On a 6 on a d6 the spell is reflected at its caster.", "reaction"),
      save("Frightful Presence", "day", "wis", dc, "frightened of you for 1 minute", { area: { type: "radius", size: 120 } })],
  })],
];

export const slugOf = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const TROPHIES: Trophy[] = ROWS.map(([name, monster, cr, legendary, slot, build]) => ({
  id: slugOf(name), name, monster, cr, legendary, slot, ...build(dcOf(trophyLevel({ cr, legendary }))),
}));

const BY_ID = new Map(TROPHIES.map((t) => [t.id, t]));

export function trophyById(id: string | undefined): Trophy | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/** the trophy an item is (Beaver's Looting's identifier, or the name) */
export function trophyOfData(item: any): Trophy | undefined {
  return trophyById(item?.system?.identifier) ?? trophyById(slugOf(String(item?.name ?? "")));
}

/** what a trophy does, with what the GM rules */
export function describeTrophy(t: Trophy): string {
  return [t.does, t.gm, t.recharge?.text].filter(Boolean).join(" ");
}

/** the charges of an activity that never come back by themselves (one-use trophies), else undefined */
export const chargesOf = (uses: Uses): number | undefined => (typeof uses === "object" && "charges" in uses ? uses.charges : undefined);

/** the uses of a trophy that never come back by themselves (one-use trophies) */
export const spendable = (t: Trophy) => t.activities.some((a) => chargesOf(a.uses) !== undefined);
