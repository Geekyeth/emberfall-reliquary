// Card and relic catalogue for Emberfall Reliquary.
// Every card is data: the combat engine reads these fields, the renderer draws them.
// Effect fields: dmg, hits, block, burn, soak, weak, vuln, draw, energy, heal,
// strength, selfBurn, all (hits every enemy), exhaust, retain, kind, rarity, art.

export const CARDS = {
  ember_strike: { name: "Ember Strike", cost: 1, kind: "attack", rarity: "starter", art: "flame",
    text: "Deal 6 damage.", dmg: 6, up: { dmg: 9, text: "Deal 9 damage." } },
  brass_guard: { name: "Brass Guard", cost: 1, kind: "skill", rarity: "starter", art: "shield",
    text: "Gain 5 Block.", block: 5, up: { block: 8, text: "Gain 8 Block." } },
  wick_trim: { name: "Wick Trim", cost: 0, kind: "skill", rarity: "starter", art: "wick",
    text: "Draw 1 card. Gain 1 Energy next turn.", draw: 1, energyNext: 1,
    up: { draw: 2, text: "Draw 2 cards. Gain 1 Energy next turn." } },
  lantern_swing: { name: "Lantern Swing", cost: 2, kind: "attack", rarity: "common", art: "lantern",
    text: "Deal 11 damage. Apply 2 Burn.", dmg: 11, burn: 2,
    up: { dmg: 14, burn: 3, text: "Deal 14 damage. Apply 3 Burn." } },
  floodwater: { name: "Floodwater", cost: 1, kind: "skill", rarity: "common", art: "wave",
    text: "Apply 3 Soak to ALL enemies. Gain 4 Block.", soak: 3, all: true, block: 4,
    up: { soak: 4, block: 6, text: "Apply 4 Soak to ALL enemies. Gain 6 Block." } },
  steam_burst: { name: "Steam Burst", cost: 1, kind: "attack", rarity: "common", art: "steam",
    text: "Deal 4 damage to ALL enemies. Soaked enemies take 4 more.", dmg: 4, all: true, soakBonus: 4,
    up: { dmg: 6, soakBonus: 6, text: "Deal 6 damage to ALL enemies. Soaked enemies take 6 more." } },
  cinder_dart: { name: "Cinder Dart", cost: 0, kind: "attack", rarity: "common", art: "dart",
    text: "Deal 3 damage. Apply 1 Burn.", dmg: 3, burn: 1,
    up: { dmg: 5, text: "Deal 5 damage. Apply 1 Burn." } },
  drowned_bell: { name: "Drowned Bell", cost: 1, kind: "skill", rarity: "common", art: "bell",
    text: "Apply 2 Weak. Draw 1 card.", weak: 2, draw: 1,
    up: { weak: 3, text: "Apply 3 Weak. Draw 1 card." } },
  oil_slick: { name: "Oil Slick", cost: 1, kind: "skill", rarity: "common", art: "oil",
    text: "Apply 2 Vulnerable. Apply 2 Burn.", vuln: 2, burn: 2,
    up: { vuln: 3, burn: 3, text: "Apply 3 Vulnerable. Apply 3 Burn." } },
  reliquary_wall: { name: "Reliquary Wall", cost: 2, kind: "skill", rarity: "common", art: "wall",
    text: "Gain 13 Block.", block: 13, up: { block: 17, text: "Gain 17 Block." } },
  twin_flames: { name: "Twin Flames", cost: 1, kind: "attack", rarity: "common", art: "twin",
    text: "Deal 4 damage twice.", dmg: 4, hits: 2, up: { dmg: 5, text: "Deal 5 damage twice." } },
  sluice_gate: { name: "Sluice Gate", cost: 1, kind: "attack", rarity: "common", art: "gate",
    text: "Deal 7 damage. Gain Block equal to unblocked damage.", dmg: 7, blockFromDmg: true,
    up: { dmg: 10, text: "Deal 10 damage. Gain Block equal to unblocked damage." } },
  prayer_of_ash: { name: "Prayer of Ash", cost: 1, kind: "skill", rarity: "uncommon", art: "ash",
    text: "Heal 4. Exhaust.", heal: 4, exhaust: true,
    up: { heal: 7, text: "Heal 7. Exhaust." } },
  kindled_heart: { name: "Kindled Heart", cost: 1, kind: "power", rarity: "uncommon", art: "heart",
    text: "Gain 2 Strength. Your Burn ticks twice as hard.", strength: 2, burnBoost: true, exhaust: true,
    up: { strength: 3, text: "Gain 3 Strength. Your Burn ticks twice as hard." } },
  undertow: { name: "Undertow", cost: 2, kind: "attack", rarity: "uncommon", art: "undertow",
    text: "Deal 9 damage to ALL enemies. Apply 2 Soak to ALL.", dmg: 9, all: true, soak: 2,
    up: { dmg: 12, soak: 3, text: "Deal 12 damage to ALL enemies. Apply 3 Soak to ALL." } },
  glass_phial: { name: "Glass Phial", cost: 0, kind: "skill", rarity: "uncommon", art: "phial",
    text: "Gain 2 Energy. Exhaust.", energy: 2, exhaust: true,
    up: { energy: 3, text: "Gain 3 Energy. Exhaust." } },
  deep_breath: { name: "Deep Breath", cost: 1, kind: "skill", rarity: "uncommon", art: "breath",
    text: "Draw 3 cards.", draw: 3, up: { draw: 4, text: "Draw 4 cards." } },
  scalding_rain: { name: "Scalding Rain", cost: 2, kind: "attack", rarity: "uncommon", art: "rain",
    text: "Deal 5 damage to ALL enemies. Apply 3 Burn to ALL.", dmg: 5, all: true, burn: 3,
    up: { dmg: 7, burn: 4, text: "Deal 7 damage to ALL enemies. Apply 4 Burn to ALL." } },
  iron_vesper: { name: "Iron Vesper", cost: 2, kind: "skill", rarity: "uncommon", art: "vesper",
    text: "Gain 9 Block. Gain 1 Strength.", block: 9, strength: 1,
    up: { block: 12, strength: 2, text: "Gain 12 Block. Gain 2 Strength." } },
  candle_snuff: { name: "Candle Snuff", cost: 1, kind: "attack", rarity: "uncommon", art: "snuff",
    text: "Deal 8 damage. If the enemy is Burning, draw 2 cards.", dmg: 8, drawIfBurning: 2,
    up: { dmg: 11, text: "Deal 11 damage. If the enemy is Burning, draw 2 cards." } },
  tide_priest_oath: { name: "Tide-Priest's Oath", cost: 1, kind: "power", rarity: "uncommon", art: "oath",
    text: "At the start of your turn, gain 4 Block.", blockPerTurn: 4, exhaust: true,
    up: { blockPerTurn: 6, text: "At the start of your turn, gain 6 Block." } },
  pyre_offering: { name: "Pyre Offering", cost: 1, kind: "attack", rarity: "rare", art: "pyre",
    text: "Deal 16 damage. Take 2 damage. Apply 4 Burn.", dmg: 16, selfDmg: 2, burn: 4,
    up: { dmg: 21, burn: 5, text: "Deal 21 damage. Take 2 damage. Apply 5 Burn." } },
  saint_of_embers: { name: "Saint of Embers", cost: 3, kind: "power", rarity: "rare", art: "saint",
    text: "At the start of your turn, deal 6 damage to ALL enemies and apply 2 Burn.",
    emberAura: 6, exhaust: true,
    up: { emberAura: 9, text: "At the start of your turn, deal 9 damage to ALL enemies and apply 2 Burn." } },
  deluge: { name: "Deluge", cost: 3, kind: "attack", rarity: "rare", art: "deluge",
    text: "Deal 14 damage to ALL enemies. Apply 4 Soak and 2 Weak to ALL.",
    dmg: 14, all: true, soak: 4, weak: 2,
    up: { dmg: 18, text: "Deal 18 damage to ALL enemies. Apply 4 Soak and 2 Weak to ALL." } },
  second_dawn: { name: "Second Dawn", cost: 2, kind: "skill", rarity: "rare", art: "dawn",
    text: "Heal 8. Draw 2 cards. Exhaust.", heal: 8, draw: 2, exhaust: true,
    up: { heal: 12, draw: 3, text: "Heal 12. Draw 3 cards. Exhaust." } },
  executioners_lamp: { name: "Executioner's Lamp", cost: 2, kind: "attack", rarity: "rare", art: "lamp",
    text: "Deal 12 damage. Double damage to enemies below half HP.", dmg: 12, execute: true,
    up: { dmg: 16, text: "Deal 16 damage. Double damage to enemies below half HP." } },
  brimstone_choir: { name: "Brimstone Choir", cost: 2, kind: "attack", rarity: "rare", art: "choir",
    text: "Deal 3 damage 4 times. Each hit applies 1 Burn.", dmg: 3, hits: 4, burnPerHit: 1,
    up: { dmg: 4, text: "Deal 4 damage 4 times. Each hit applies 1 Burn." } },
  vault_of_salt: { name: "Vault of Salt", cost: 1, kind: "skill", rarity: "rare", art: "vault",
    text: "Gain 7 Block. Retain your hand this turn.", block: 7, retain: true,
    up: { block: 10, text: "Gain 10 Block. Retain your hand this turn." } },
};

export const STARTER_DECK = [
  "ember_strike", "ember_strike", "ember_strike", "ember_strike",
  "brass_guard", "brass_guard", "brass_guard", "brass_guard",
  "wick_trim", "lantern_swing",
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => CARDS[id].rarity !== "starter",
);

export const RELICS = {
  everburn_wick: { name: "Everburn Wick", glyph: "✦",
    text: "Start each combat with 1 extra Energy on turn one." },
  brass_lung: { name: "Brass Lung", glyph: "◎",
    text: "Heal 6 HP after every combat victory." },
  drowned_coin: { name: "Drowned Coin", glyph: "◉",
    text: "Enemies drop 40% more gold." },
  salt_amulet: { name: "Salt Amulet", glyph: "✚",
    text: "Start each combat with 8 Block." },
  ember_bead: { name: "Ember Bead", glyph: "◆",
    text: "Your first attack each combat applies 3 Burn." },
  tide_chart: { name: "Tide Chart", glyph: "≋",
    text: "Draw 1 extra card on the first turn of each combat." },
  saint_finger: { name: "Saint's Finger", glyph: "†",
    text: "Rest sites heal 50% more. Card removal is free once." },
  glass_eye: { name: "Glass Eye", glyph: "◐",
    text: "See one extra card at every reward (choose 1 of 4)." },
};

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.upgraded) return base;
  return { ...base, ...base.up, name: base.name + "+" };
}

export function makeCard(id, upgraded = false) {
  return { uid: Math.random().toString(36).slice(2, 9), id, upgraded };
}

export function rarityWeight(rarity) {
  return { common: 62, uncommon: 29, rare: 9 }[rarity] ?? 10;
}

export function shopPrice(card) {
  const base = { common: 48, uncommon: 78, rare: 145, starter: 35 }[card.rarity] ?? 60;
  return base;
}
