// Enemy bestiary: eight drowned things that guard the reliquary.
// Each enemy is a small intent machine — moves cycle with seeded randomness,
// and the intent shown above its head is always the move it will really make.

export const ENEMIES = {
  silt_acolyte: {
    name: "Silt Acolyte", hp: [30, 36], art: "acolyte", tier: "normal",
    flavor: "It still rings a bell no one can hear underwater.",
    moves: [
      { kind: "attack", label: "Silt Slap", dmg: 7 },
      { kind: "attack", label: "Mud Chant", dmg: 5, soak: 2 },
      { kind: "defend", label: "Cower", block: 8 },
    ],
  },
  candle_thief: {
    name: "Candle Thief", hp: [26, 32], art: "thief", tier: "normal",
    flavor: "It steals light first. Then it steals everything else.",
    moves: [
      { kind: "attack", label: "Snuff & Stab", dmg: 6, hits: 2 },
      { kind: "attack", label: "Wax Dart", dmg: 9 },
      { kind: "buff", label: "Hoard Flame", strength: 2 },
    ],
  },
  drowned_knight: {
    name: "Drowned Knight", hp: [48, 56], art: "knight", tier: "normal",
    flavor: "His oath held. His lungs did not.",
    moves: [
      { kind: "attack", label: "Rusty Oathblade", dmg: 11 },
      { kind: "defend", label: "Sunken Shield", block: 12 },
      { kind: "attack", label: "Tide Charge", dmg: 8, vuln: 1 },
    ],
  },
  bell_wraith: {
    name: "Bell Wraith", hp: [38, 44], art: "wraith", tier: "normal",
    flavor: "Every toll pulls a little warmth out of the room.",
    moves: [
      { kind: "attack", label: "Cold Toll", dmg: 8, weak: 1 },
      { kind: "attack", label: "Peal of Ash", dmg: 6, burn: 2 },
      { kind: "buff", label: "Gather Echoes", strength: 2 },
    ],
  },
  reliquary_hound: {
    name: "Reliquary Hound", hp: [34, 40], art: "hound", tier: "normal",
    flavor: "It guards bones it can no longer smell.",
    moves: [
      { kind: "attack", label: "Floodbite", dmg: 5, hits: 3 },
      { kind: "attack", label: "Drag Under", dmg: 12 },
      { kind: "defend", label: "Shake Off", block: 7, cleanse: true },
    ],
  },
  tide_oracle: {
    name: "Tide Oracle", hp: [58, 66], art: "oracle", tier: "elite",
    flavor: "She read the flood coming. She stayed to watch.",
    moves: [
      { kind: "attack", label: "Prophecy of Drowning", dmg: 10, soak: 3 },
      { kind: "buff", label: "Read the Current", strength: 3 },
      { kind: "attack", label: "Backwash", dmg: 7, hits: 2 },
      { kind: "defend", label: "Pearl Ward", block: 16 },
    ],
  },
  ash_colossus: {
    name: "Ash Colossus", hp: [78, 88], art: "colossus", tier: "elite",
    flavor: "A crematorium that learned to walk.",
    moves: [
      { kind: "attack", label: "Cinder Fist", dmg: 16 },
      { kind: "attack", label: "Ashfall", dmg: 9, burn: 3 },
      { kind: "buff", label: "Stoke the Furnace", strength: 3 },
      { kind: "defend", label: "Slag Armour", block: 18 },
    ],
  },
  keeper_of_the_deep: {
    name: "Keeper of the Deep", hp: [150, 150], art: "boss", tier: "boss",
    flavor: "The first lantern-keeper. The flood kept him.",
    moves: [
      { kind: "attack", label: "Extinguish", dmg: 14, weak: 1 },
      { kind: "attack", label: "Deluge of Teeth", dmg: 6, hits: 3 },
      { kind: "buff", label: "Drink the Dark", strength: 3 },
      { kind: "attack", label: "Last Bell", dmg: 20 },
      { kind: "defend", label: "Reliquary Aegis", block: 22 },
    ],
  },
};

export const NORMAL_POOL = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === "normal");
export const ELITE_POOL = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier === "elite");

export function spawnEnemy(id, rng, floorScale = 0) {
  const def = ENEMIES[id];
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (1 + floorScale));
  return {
    uid: Math.random().toString(36).slice(2, 9),
    id, name: def.name, art: def.art, flavor: def.flavor, tier: def.tier,
    hp, maxHp: hp, block: 0, burn: 0, soak: 0, weak: 0, vuln: 0,
    strength: 0, moveIndex: rng.int(0, def.moves.length - 1), intent: null,
  };
}

export function chooseIntent(enemy, rng) {
  const moves = ENEMIES[enemy.id].moves;
  // Avoid repeating a buff twice in a row; otherwise walk the pattern with jitter.
  let next = (enemy.moveIndex + 1 + (rng.next() < 0.3 ? 1 : 0)) % moves.length;
  if (moves[next].kind === "buff" && enemy.intent?.kind === "buff") {
    next = (next + 1) % moves.length;
  }
  enemy.moveIndex = next;
  enemy.intent = moves[next];
  return enemy.intent;
}

export function intentText(enemy) {
  const move = enemy.intent;
  if (!move) return { title: "…", sub: "" };
  if (move.kind === "attack") {
    const per = Math.max(0, move.dmg + enemy.strength - (enemy.weak > 0 ? 2 : 0));
    const hits = move.hits ?? 1;
    const extra = [
      move.soak ? `+${move.soak} Soak` : "",
      move.burn ? `+${move.burn} Burn` : "",
      move.weak ? "Weakens you" : "",
      move.vuln ? "Makes you Vulnerable" : "",
    ].filter(Boolean).join(" · ");
    return {
      title: `⚔ ${move.label} — ${per}${hits > 1 ? ` × ${hits}` : ""}`,
      sub: extra || "Incoming damage — Block it or kill first",
    };
  }
  if (move.kind === "defend") {
    return { title: `⛨ ${move.label} — +${move.block} Block`, sub: "It will shield itself" };
  }
  return { title: `✦ ${move.label} — +${move.strength} Strength`, sub: "Its attacks grow stronger" };
}
