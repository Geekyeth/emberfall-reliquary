// Emberfall Reliquary — a roguelike deckbuilder about a lantern-keeper
// descending a flooded reliquary. Combat is on screen the moment the page
// loads: no menu gate, the first room is already trying to kill you.
//
// Loop: branching map -> card combat (energy, hand, block, Burn/Soak,
// enemy intents) -> pick 1 of 3 cards -> rest / shop / event / elite ->
// the Keeper of the Deep. Win and the lantern stays lit; lose and it drowns.

import { CARDS, RELICS, REWARD_POOL, STARTER_DECK, cardDef, makeCard, rarityWeight, shopPrice } from "./cards.js";
import { ELITE_POOL, NORMAL_POOL, chooseIntent, intentText, spawnEnemy } from "./enemies.js";
import { NODE_KINDS, availableNodes, generateMap, makeRng } from "./map.js";
import { cardArtSvg, enemySvg, keeperSvg } from "./art.js";
import { setSoundEnabled, sfx, soundEnabled } from "./audio.js";

const stage = document.getElementById("stage");
const statsBar = document.getElementById("run-stats");
const tooltip = document.getElementById("tooltip");
const toastEl = document.getElementById("toast");
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot") || (location.hash.match(/shot=(\w+)/) || [])[1] || "";

let G = null; // whole run state

function newRun(seed) {
  const rng = makeRng(seed);
  G = {
    seed, rng, screen: "combat", turn: 1, floor: 1,
    hp: 72, maxHp: 72, gold: 99, block: 0, strength: 0,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: ["everburn_wick"],
    map: generateMap(rng),
    combat: null, reward: null, shop: null, event: null,
    selectedUid: null, log: [], kills: 0, cardsPlayed: 0, startedAt: Date.now(),
    freeRemovalUsed: false, powers: { blockPerTurn: 0, emberAura: 0, burnBoost: false },
    message: "",
  };
  document.getElementById("seed-label").textContent = `seed ${seed}`;
  startCombat("battle", { opening: true });
}

function hasRelic(id) { return G.relics.includes(id); }
function logLine(text) { G.log.unshift(text); G.log = G.log.slice(0, 5); }

function toast(text) {
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toastEl.hidden = true; }, 2200);
}

/* ================= combat setup ================= */

function encounterFor(kind) {
  const rng = G.rng;
  const depth = G.map.visited.length;
  if (kind === "boss") return ["keeper_of_the_deep"];
  if (kind === "elite") return [rng.pick(ELITE_POOL)];
  if (depth === 0) return ["silt_acolyte", "candle_thief"];
  if (depth < 2) return rng.shuffle(NORMAL_POOL).slice(0, 2);
  const count = rng.next() < 0.45 ? 3 : 2;
  return rng.shuffle(NORMAL_POOL).slice(0, count);
}

function startCombat(kind, { opening = false } = {}) {
  const scale = Math.min(0.35, G.map.visited.length * 0.035);
  const enemies = encounterFor(kind).map((id) => spawnEnemy(id, G.rng, scale));
  for (const enemy of enemies) chooseIntent(enemy, G.rng);
  G.combat = {
    kind, enemies, turn: 1, energy: 3, maxEnergy: 3,
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energyNext: 0, retainHand: false, firstAttackDone: false, over: false,
    title: kind === "boss" ? "The Keeper of the Deep"
      : kind === "elite" ? "Elite — " + enemies[0].name
      : opening ? "Room I — The Flooded Narthex" : "Flooded chamber",
    subtitle: enemies.map((e) => e.flavor).join(" "),
  };
  G.block = hasRelic("salt_amulet") ? 8 : 0;
  G.strength = 0;
  G.powers = { blockPerTurn: 0, emberAura: 0, burnBoost: false };
  G.screen = "combat";
  G.selectedUid = null;
  logLine(opening
    ? "Water laps at your boots. Two drowned things turn toward the light."
    : `${enemies.map((e) => e.name).join(" and ")} rise from the flood.`);
  beginPlayerTurn(true);
}

function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      logLine("Discard shuffled back into the draw pile.");
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); continue; }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  if (!first) { c.turn += 1; G.block = 0; }
  c.energy = c.maxEnergy + c.energyNext + (first && hasRelic("everburn_wick") ? 1 : 0);
  c.energyNext = 0;
  if (G.powers.blockPerTurn) G.block += G.powers.blockPerTurn;
  if (G.powers.emberAura) {
    for (const enemy of aliveEnemies()) {
      damageEnemy(enemy, G.powers.emberAura, { silent: true });
      enemy.burn += 2;
    }
    logLine(`Saint of Embers scorches the room for ${G.powers.emberAura}.`);
  }
  drawCards(5 + (first && hasRelic("tide_chart") ? 1 : 0));
  if (checkCombatEnd()) return;
  render();
}

function aliveEnemies() { return G.combat.enemies.filter((e) => e.hp > 0); }

function damageEnemy(enemy, amount, { silent = false } = {}) {
  if (enemy.hp <= 0) return 0;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  if (!silent) floatOver(`enemy-${enemy.uid}`, dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "" : "block");
  if (enemy.hp <= 0) { G.kills += 1; logLine(`${enemy.name} sinks beneath the flood.`); }
  return dealt;
}

function damagePlayer(amount, source) {
  const blocked = Math.min(G.block, amount);
  G.block -= blocked;
  const dealt = amount - blocked;
  G.hp = Math.max(0, G.hp - dealt);
  floatOver("keeper", dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "hurt" : "block");
  if (dealt > 0) { sfx.hurt(); shakeStage(); logLine(`${source} hits you for ${dealt}.`); }
  else logLine(`${source} breaks against your Block.`);
  return dealt;
}

function needsTarget(def) {
  return !def.all && (def.dmg !== undefined || def.burn || def.soak || def.weak || def.vuln);
}

function playCard(uid, targetUid = null) {
  const c = G.combat;
  if (!c || c.over) return;
  const index = c.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return;
  const instance = c.hand[index];
  const def = cardDef(instance);
  if (def.cost > c.energy) { sfx.denied(); toast(`Not enough Energy — ${def.name} costs ${def.cost}.`); return; }
  const targets = def.all ? aliveEnemies()
    : needsTarget(def)
      ? aliveEnemies().filter((e) => e.uid === (targetUid || aliveEnemies()[0]?.uid))
      : [];
  if (needsTarget(def) && targets.length === 0) return;

  c.energy -= def.cost;
  c.hand.splice(index, 1);
  G.cardsPlayed += 1;
  G.selectedUid = null;
  sfx.cardPlay();
  logLine(`You play ${def.name}.`);

  if (def.block) { G.block += def.block; sfx.block(); floatOver("keeper", `+${def.block} Block`, "block"); }
  if (def.strength) G.strength += def.strength;
  if (def.heal) { G.hp = Math.min(G.maxHp, G.hp + def.heal); sfx.heal(); floatOver("keeper", `+${def.heal}`, "heal"); }
  if (def.energy) c.energy += def.energy;
  if (def.energyNext) c.energyNext += def.energyNext;
  if (def.retain) c.retainHand = true;
  if (def.blockPerTurn) G.powers.blockPerTurn += def.blockPerTurn;
  if (def.emberAura) G.powers.emberAura += def.emberAura;
  if (def.burnBoost) G.powers.burnBoost = true;
  if (def.selfDmg) damagePlayer(def.selfDmg, def.name);

  let totalDealt = 0;
  for (const enemy of targets) {
    if (def.dmg !== undefined) {
      const hits = def.hits ?? 1;
      for (let hit = 0; hit < hits; hit++) {
        let amount = def.dmg + G.strength;
        if (def.soakBonus && enemy.soak > 0) amount += def.soakBonus;
        if (def.execute && enemy.hp <= enemy.maxHp / 2) amount *= 2;
        totalDealt += damageEnemy(enemy, amount);
        if (def.burnPerHit) enemy.burn += def.burnPerHit;
        if (enemy.hp <= 0) break;
      }
      if (def.kind === "attack") (def.burn || def.burnPerHit ? sfx.fire() : sfx.attack());
    }
    if (def.burn && !def.burnPerHit) enemy.burn += def.burn;
    if (def.soak) { enemy.soak += def.soak; sfx.water(); }
    if (def.weak) enemy.weak += def.weak;
    if (def.vuln) enemy.vuln += def.vuln;
    if (hasRelic("ember_bead") && def.kind === "attack" && !c.firstAttackDone) enemy.burn += 3;
  }
  if (def.kind === "attack") c.firstAttackDone = true;
  if (def.blockFromDmg && totalDealt > 0) G.block += totalDealt;
  if (def.draw) drawCards(def.draw);
  if (def.drawIfBurning && targets[0]?.burn > 0) drawCards(def.drawIfBurning);

  (def.exhaust ? c.exhaust : c.discard).push(instance);
  if (!checkCombatEnd()) render();
}

function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  sfx.turn();
  if (!c.retainHand) { c.discard.push(...c.hand); c.hand = []; }
  c.retainHand = false;
  G.selectedUid = null;

  // Burn and Soak tick before enemies act: fire first, then the flood.
  for (const enemy of aliveEnemies()) {
    if (enemy.burn > 0) {
      const tick = enemy.burn * (G.powers.burnBoost ? 2 : 1);
      enemy.hp = Math.max(0, enemy.hp - tick);
      floatOver(`enemy-${enemy.uid}`, `Burn -${tick}`, "hurt");
      logLine(`${enemy.name} burns for ${tick}.`);
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) G.kills += 1;
    }
    if (enemy.soak > 0 && enemy.hp > 0) {
      enemy.hp = Math.max(0, enemy.hp - enemy.soak);
      floatOver(`enemy-${enemy.uid}`, `Soak -${enemy.soak}`, "block");
      enemy.soak = Math.max(0, enemy.soak - 1);
      if (enemy.hp <= 0) G.kills += 1;
    }
  }
  if (checkCombatEnd()) return;

  for (const enemy of aliveEnemies()) {
    const move = enemy.intent;
    enemy.block = 0;
    if (move.kind === "attack") {
      const per = Math.max(0, move.dmg + enemy.strength - (enemy.weak > 0 ? 2 : 0));
      for (let hit = 0; hit < (move.hits ?? 1); hit++) {
        damagePlayer(per, `${enemy.name}'s ${move.label}`);
        if (G.hp <= 0) break;
      }
      if (move.soak) logLine(`Floodwater soaks your cloak (+${move.soak} Soak — your Block is halved next turn).`);
      if (move.soak) G.block = Math.floor(G.block / 2);
      if (move.burn) damagePlayer(move.burn, "Burning oil");
      if (move.weak) G.strength = Math.max(-3, G.strength - 1);
    } else if (move.kind === "defend") {
      enemy.block += move.block;
      if (move.cleanse) { enemy.burn = 0; enemy.soak = 0; }
      logLine(`${enemy.name} uses ${move.label} (+${move.block} Block).`);
    } else if (move.kind === "buff") {
      enemy.strength += move.strength;
      logLine(`${enemy.name} uses ${move.label} (+${move.strength} Strength).`);
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    chooseIntent(enemy, G.rng);
    if (G.hp <= 0) break;
  }
  if (checkCombatEnd()) return;
  beginPlayerTurn(false);
}

function checkCombatEnd() {
  if (G.hp <= 0) { G.screen = "defeat"; sfx.defeat(); render(); return true; }
  if (G.combat && aliveEnemies().length === 0 && !G.combat.over) {
    G.combat.over = true;
    const kind = G.combat.kind;
    if (hasRelic("brass_lung")) G.hp = Math.min(G.maxHp, G.hp + 6);
    if (kind === "boss") { G.screen = "victory"; sfx.victory(); render(); return true; }
    let gold = kind === "elite" ? G.rng.int(38, 55) : G.rng.int(14, 26);
    if (hasRelic("drowned_coin")) gold = Math.round(gold * 1.4);
    G.gold += gold;
    sfx.gold();
    const choices = hasRelic("glass_eye") ? 4 : 3;
    const picks = [];
    while (picks.length < choices) {
      const id = G.rng.weighted(REWARD_POOL, (cid) => rarityWeight(CARDS[cid].rarity));
      if (!picks.includes(id)) picks.push(id);
    }
    G.reward = { gold, picks, relic: kind === "elite" ? rollRelic() : null, kind };
    if (G.reward.relic) { G.relics.push(G.reward.relic); sfx.relic(); }
    G.screen = "reward";
    render();
    return true;
  }
  return false;
}

function rollRelic() {
  const unowned = Object.keys(RELICS).filter((id) => !G.relics.includes(id));
  return unowned.length ? G.rng.pick(unowned) : null;
}

/* ================= map travel & rooms ================= */

function travelTo(node) {
  const available = availableNodes(G.map).map((n) => n.id);
  if (!available.includes(node.id)) { toast("That room is not reachable from here — follow a lit path."); return; }
  G.map.currentId = node.id;
  G.map.visited.push(node.id);
  node.done = true;
  G.floor = node.row + 1;
  sfx.select();
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") startCombat(node.kind);
  else if (node.kind === "rest") { G.screen = "rest"; render(); }
  else if (node.kind === "shop") openShop();
  else if (node.kind === "event") openEvent();
}

function openShop() {
  const picks = [];
  while (picks.length < 3) {
    const id = G.rng.weighted(REWARD_POOL, (cid) => rarityWeight(CARDS[cid].rarity));
    if (!picks.includes(id)) picks.push(id);
  }
  G.shop = {
    cards: picks.map((id) => ({ id, price: shopPrice(CARDS[id]) + G.rng.int(-6, 10), sold: false })),
    relic: rollRelic(), relicPrice: 150, removalPrice: 75,
  };
  G.screen = "shop";
  render();
}

const EVENTS = [
  {
    title: "The Sunken Altar",
    body: "A saint's statue kneels in black water, palms up. Something glitters between its fingers — and the water around it is very, very still.",
    options: [
      { label: "Take the offering", detail: "Gain 65 gold. Take 6 damage as the water bites.", apply() { G.gold += 65; G.hp = Math.max(1, G.hp - 6); return "Cold teeth. Warm gold."; } },
      { label: "Leave an offering", detail: "Pay 30 gold. Heal 14 HP.", apply() { if (G.gold < 30) return null; G.gold -= 30; G.hp = Math.min(G.maxHp, G.hp + 14); return "The statue's eyes seem less empty."; } },
      { label: "Walk away", detail: "Nothing happens. The flood keeps its secrets.", apply() { return "You keep your light and your distance."; } },
    ],
  },
  {
    title: "A Keeper's Last Note",
    body: "Scratched into a door at water level: “IT DRINKS THE LIGHT FIRST. BURN IT BEFORE IT LEARNS YOUR NAME.” Below, a sealed oil flask.",
    options: [
      { label: "Take the oil flask", detail: "Add Scalding Rain to your deck.", apply() { G.deck.push(makeCard("scalding_rain")); return "Heavy, warm, promising."; } },
      { label: "Study the warning", detail: "Upgrade a random card in your deck.", apply() { const plain = G.deck.filter((c) => !c.upgraded); if (plain.length) G.rng.pick(plain).upgraded = true; return "You understand the descent a little better."; } },
      { label: "Rest a moment", detail: "Heal 10 HP.", apply() { G.hp = Math.min(G.maxHp, G.hp + 10); return "Just a moment. The water waits."; } },
    ],
  },
  {
    title: "The Ferryman's Toll",
    body: "A hooded figure poles a coffin-boat across a drowned cloister. “One coin for the crossing, keeper. Or one memory.”",
    options: [
      { label: "Pay the toll", detail: "Pay 40 gold. Gain a random relic.", apply() { if (G.gold < 40) return null; const relic = rollRelic(); if (!relic) return null; G.gold -= 40; G.relics.push(relic); return `He hands you the ${RELICS[relic].name}.`; } },
      { label: "Give a memory", detail: "Remove a random starter card. Heal 8 HP.", apply() { const i = G.deck.findIndex((c) => CARDS[c.id].rarity === "starter"); if (i >= 0) G.deck.splice(i, 1); G.hp = Math.min(G.maxHp, G.hp + 8); return "You cannot recall what you forgot. It feels lighter."; } },
      { label: "Swim instead", detail: "Take 8 damage. Gain 35 gold from the cloister floor.", apply() { G.hp = Math.max(1, G.hp - 8); G.gold += 35; return "Cold. Profitable. Cold."; } },
    ],
  },
];

function openEvent() {
  G.event = G.rng.pick(EVENTS);
  G.screen = "event";
  render();
}

/* ================= rendering ================= */

function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
}

function renderStats() {
  statsBar.innerHTML = `
    <div class="stat hp"><b>${G.hp}/${G.maxHp}</b><span>Health</span></div>
    <div class="stat gold"><b>${G.gold}</b><span>Gold</span></div>
    <div class="stat floor"><b>Depth ${G.floor}/8</b><span>Reliquary</span></div>
    <div class="stat"><b>${G.deck.length} cards</b><span>Deck</span></div>
    <div class="stat"><b>${G.relics.length} relics</b><span>Relics</span></div>`;
}

function statusChips(unit) {
  const chips = [];
  if (unit.burn > 0) chips.push(`<span class="chip burn" data-tip="<b>Burn ${unit.burn}</b> — takes ${unit.burn} damage at end of turn, then Burn drops by 1.">Burn ${unit.burn}</span>`);
  if (unit.soak > 0) chips.push(`<span class="chip soak" data-tip="<b>Soak ${unit.soak}</b> — the flood drags it down for ${unit.soak} damage at end of turn. Steam Burst hits soaked enemies harder.">Soak ${unit.soak}</span>`);
  if (unit.weak > 0) chips.push(`<span class="chip weak" data-tip="<b>Weak ${unit.weak}</b> — its attacks deal 2 less damage.">Weak ${unit.weak}</span>`);
  if (unit.vuln > 0) chips.push(`<span class="chip vuln" data-tip="<b>Vulnerable ${unit.vuln}</b> — takes 50% more attack damage.">Vulnerable ${unit.vuln}</span>`);
  if (unit.strength > 0) chips.push(`<span class="chip strength" data-tip="<b>Strength ${unit.strength}</b> — attacks deal ${unit.strength} more damage.">Strength +${unit.strength}</span>`);
  return chips.join("");
}

function cardHtml(instance, { index = null, playable = true, extra = "" } = {}) {
  const def = cardDef(instance);
  const tilt = index === null ? 0 : (index - 2) * 2.2;
  return `<button type="button" class="card ${def.kind} ${def.rarity === "rare" ? "rare" : ""} ${playable ? "" : "unplayable"} ${extra}"
      style="--tilt:${tilt}deg" data-card-uid="${instance.uid}" data-card-id="${instance.id}"
      data-tip="<b>${esc(def.name)}</b> · ${def.cost} Energy · ${def.kind}<br>${esc(def.text)}">
    <span class="cost">${def.cost}</span>
    ${index !== null ? `<span class="key">${index + 1}</span>` : ""}
    <h3>${esc(def.name.replace(/\+$/, ""))}${instance.upgraded ? '<span class="upgraded">+</span>' : ""}</h3>
    <span class="art">${cardArtSvg(def.art)}</span>
    <span class="type">${def.kind} · ${def.rarity}</span>
    <span class="text">${esc(def.text)}</span>
  </button>`;
}

function renderCombat() {
  const c = G.combat;
  const selected = c.hand.find((card) => card.uid === G.selectedUid);
  const selectedDef = selected ? cardDef(selected) : null;
  const targeting = selectedDef && needsTarget(selectedDef);
  const enemiesHtml = c.enemies.map((enemy) => {
    const intent = intentText(enemy);
    const intentClass = enemy.intent?.kind === "defend" ? "defend" : enemy.intent?.kind === "buff" ? "buff" : "";
    return `<button type="button" class="enemy ${enemy.hp <= 0 ? "dead" : ""} ${targeting && enemy.hp > 0 ? "targetable" : ""}"
        id="enemy-${enemy.uid}" data-enemy-uid="${enemy.uid}"
        data-tip="<b>${esc(enemy.name)}</b><br>${esc(enemy.flavor)}">
      ${enemy.hp > 0 ? `<span class="intent ${intentClass}">${esc(intent.title)}<small>${esc(intent.sub)}</small></span>` : ""}
      ${enemySvg(enemy.art)}
      <span class="name">${esc(enemy.name)}</span>
      <span class="hpbar"><i style="width:${(enemy.hp / enemy.maxHp) * 100}%"></i><span>${enemy.hp}/${enemy.maxHp} HP</span></span>
      ${enemy.block > 0 ? `<span class="block-badge">⛨ ${enemy.block} Block</span>` : ""}
      <span class="status-row">${statusChips(enemy)}</span>
    </button>`;
  }).join("");

  stage.innerHTML = `<section class="combat">
    <div class="arena">
      <div class="arches"><div class="arch"></div><div class="arch"></div><div class="arch"></div><div class="arch"></div></div>
      <div class="room-banner"><b>${esc(c.title)}</b><span>Turn ${c.turn} · ${esc(c.subtitle)}</span></div>
      <div class="combat-log"><b>THE DESCENT</b><br>${G.log.map(esc).join("<br>")}</div>
      <div class="relic-row">${G.relics.map((id) => `<span class="relic" data-tip="<b>${esc(RELICS[id].name)}</b><br>${esc(RELICS[id].text)}">${RELICS[id].glyph}</span>`).join("")}</div>
      <div class="keeper" id="keeper">
        ${keeperSvg()}
        <div class="name">You — the Lantern-Keeper</div>
        <div class="hpbar"><i style="width:${(G.hp / G.maxHp) * 100}%"></i><span>${G.hp}/${G.maxHp} HP</span></div>
        ${G.block > 0 ? `<span class="block-badge">⛨ ${G.block} Block</span>` : ""}
        <div class="status-row">${G.strength !== 0 ? `<span class="chip strength">Strength ${G.strength > 0 ? "+" : ""}${G.strength}</span>` : ""}</div>
      </div>
      <div class="enemies">${enemiesHtml}</div>
    </div>
    <div class="hand-zone">
      <div class="pile"><div class="stack">${c.drawPile.length}</div>Draw pile<br>${c.exhaust.length} exhausted</div>
      <div class="hand" role="group" aria-label="Your hand">
        ${c.hand.map((card, i) => cardHtml(card, {
          index: i,
          playable: cardDef(card).cost <= c.energy,
          extra: card.uid === G.selectedUid ? "selected" : "",
        })).join("") || '<p style="color:var(--muted);font-style:italic">Hand empty — end the turn to draw again.</p>'}
      </div>
      <div>
        <div class="energy-orb" data-tip="<b>Energy ${c.energy}/${c.maxEnergy}</b> — spend it on cards. Refills every turn."><div><b>${c.energy}</b><br><span>Energy</span></div></div>
        <button id="btn-end" type="button">End Turn <kbd>E</kbd></button>
        <div class="pile discard" style="margin-top:8px">Discard pile: <b>${c.discard.length}</b> · Deck: <b>${G.deck.length}</b></div>
      </div>
    </div>
  </section>`;

  document.getElementById("btn-end").addEventListener("click", endTurn);
  for (const el of stage.querySelectorAll("[data-card-uid]")) {
    el.addEventListener("click", () => onCardClicked(el.dataset.cardUid));
  }
  for (const el of stage.querySelectorAll("[data-enemy-uid]")) {
    el.addEventListener("click", () => {
      if (G.selectedUid) playCard(G.selectedUid, el.dataset.enemyUid);
    });
  }
  bindTooltips();
}

function onCardClicked(uid) {
  sfx.unlock();
  const card = G.combat.hand.find((c) => c.uid === uid);
  if (!card) return;
  const def = cardDef(card);
  if (def.cost > G.combat.energy) { sfx.denied(); toast(`Not enough Energy — ${def.name} costs ${def.cost}, you have ${G.combat.energy}.`); return; }
  if (needsTarget(def) && aliveEnemies().length > 1 && G.selectedUid !== uid) {
    G.selectedUid = uid;
    sfx.select();
    toast(`${def.name}: now click a glowing enemy.`);
    render();
    return;
  }
  playCard(uid, aliveEnemies()[0]?.uid);
}

function renderMap() {
  const available = new Set(availableNodes(G.map).map((n) => n.id));
  const edges = [];
  for (const row of G.map.rows) for (const node of row) {
    for (const nextId of node.next) {
      const target = G.map.byId[nextId];
      const lit = node.done && available.has(nextId);
      edges.push(`<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
        stroke="${lit ? "#ffd166" : "rgba(185,196,189,.4)"}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="${lit ? "" : "7 7"}"/>`);
    }
  }
  const nodes = G.map.rows.flat().map((node) => {
    const kind = NODE_KINDS[node.kind];
    const state = node.id === G.map.currentId ? "current" : available.has(node.id) ? "available" : node.done ? "done" : "locked";
    const radius = node.kind === "boss" ? 34 : 24;
    return `<g class="map-node ${state}" data-node-id="${node.id}"
        data-tip="<b>${kind.label}</b><br>${kind.blurb}${state === "available" ? "<br><b>Click to enter.</b>" : ""}">
      <circle cx="${node.x}" cy="${node.y}" r="${radius}" fill="${kind.color}" stroke="${state === "current" ? "#fff3d6" : "#d9a441"}"/>
      <text class="glyph" x="${node.x}" y="${node.y + 2}">${node.done && state !== "current" ? "✓" : kind.glyph}</text>
      <text x="${node.x}" y="${node.y + radius + 17}">${kind.label}</text>
    </g>`;
  }).join("");
  stage.innerHTML = `<section class="panel">
    <h2>MAP OF THE DROWNED RELIQUARY</h2>
    <p class="sub">Eight depths of flooded rooms. Every path ends at the Keeper of the Deep — choose which dangers buy you cards, relics and rest.</p>
    <div class="map-wrap"><svg class="map-svg" viewBox="0 0 980 520">${edges.join("")}${nodes}</svg></div>
    <div class="map-legend">${Object.values(NODE_KINDS).map((k) => `<span>${k.glyph} ${k.label}</span>`).join("")}</div>
    ${G.combat && !G.combat.over ? '<div class="center-actions"><button class="ghost-btn" id="btn-back-combat" type="button">Back to the fight</button></div>' : ""}
  </section>`;
  for (const el of stage.querySelectorAll("[data-node-id]")) {
    el.addEventListener("click", () => {
      const node = G.map.byId[el.dataset.nodeId];
      if (G.combat && !G.combat.over && G.screen === "map") { toast("Finish this fight first — the flood blocks the way back."); return; }
      travelTo(node);
    });
  }
  document.getElementById("btn-back-combat")?.addEventListener("click", () => { G.screen = "combat"; render(); });
  bindTooltips();
}

function renderReward() {
  const reward = G.reward;
  stage.innerHTML = `<section class="panel">
    <h2>VICTORY — THE WATER RECEDES</h2>
    <p class="sub">You gain <b style="color:var(--ember2)">${reward.gold} gold</b>${reward.relic ? ` and the relic <b style="color:var(--ember2)">${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}` : ""}.
    Choose <b>1 of ${reward.picks.length} cards</b> to add to your deck (${G.deck.length} cards), or skip to keep it lean.</p>
    <div class="choice-row">${reward.picks.map((id) => cardHtml(makeCard(id))).join("")}</div>
    <div class="center-actions">
      <button class="ghost-btn" id="btn-skip-reward" type="button">Skip — keep the deck lean</button>
    </div>
  </section>`;
  for (const el of stage.querySelectorAll("[data-card-id]")) {
    el.addEventListener("click", () => {
      G.deck.push(makeCard(el.dataset.cardId));
      toast(`${CARDS[el.dataset.cardId].name} added to your deck.`);
      sfx.relic();
      G.screen = "map";
      render();
    });
  }
  document.getElementById("btn-skip-reward").addEventListener("click", () => { G.screen = "map"; render(); });
  bindTooltips();
}

function renderRest() {
  const healAmount = Math.round(G.maxHp * 0.3 * (hasRelic("saint_finger") ? 1.5 : 1));
  stage.innerHTML = `<section class="panel">
    <h2>LANTERN REST</h2>
    <p class="sub">A dry alcove, a stub of candle, a moment where the water is only ankle-deep. Choose one.</p>
    <div class="choice-row">
      <button class="option-card" id="rest-heal" type="button"><span class="icon">✚</span>
        <h3>Rest by the light</h3><p>Heal <b>${healAmount} HP</b> (30% of max${hasRelic("saint_finger") ? ", boosted by the Saint's Finger" : ""}). You are at ${G.hp}/${G.maxHp}.</p></button>
      <button class="option-card" id="rest-upgrade" type="button"><span class="icon">✦</span>
        <h3>Temper a card</h3><p>Upgrade one card in your deck — bigger numbers, same cost. Pick it on the next screen.</p></button>
    </div>
  </section>`;
  document.getElementById("rest-heal").addEventListener("click", () => {
    G.hp = Math.min(G.maxHp, G.hp + healAmount);
    sfx.heal(); toast(`Healed ${healAmount} HP.`);
    G.screen = "map"; render();
  });
  document.getElementById("rest-upgrade").addEventListener("click", () => renderDeckPicker("upgrade"));
  bindTooltips();
}

function renderDeckPicker(mode) {
  const title = mode === "upgrade" ? "TEMPER A CARD" : "REMOVE A CARD";
  const sub = mode === "upgrade"
    ? "Click a card to upgrade it permanently for this run."
    : "Click a card to remove it from your deck permanently. Thinner decks draw their best cards more often.";
  const cards = mode === "upgrade" ? G.deck.filter((c) => !c.upgraded) : G.deck;
  stage.innerHTML = `<section class="panel"><h2>${title}</h2><p class="sub">${sub}</p>
    <div class="deck-grid">${cards.map((card) => cardHtml(card)).join("")}</div>
    <div class="center-actions"><button class="ghost-btn" id="picker-back" type="button">Back</button></div></section>`;
  for (const el of stage.querySelectorAll("[data-card-uid]")) {
    el.addEventListener("click", () => {
      const card = G.deck.find((c) => c.uid === el.dataset.cardUid);
      if (!card) return;
      if (mode === "upgrade") { card.upgraded = true; toast(`${cardDef(card).name} — tempered.`); }
      else { G.deck = G.deck.filter((c) => c.uid !== card.uid); toast(`${cardDef(card).name} removed from the deck.`); }
      sfx.relic();
      G.screen = mode === "upgrade" ? "map" : "shop";
      render();
    });
  }
  document.getElementById("picker-back").addEventListener("click", () => {
    G.screen = mode === "upgrade" ? "rest" : "shop"; render();
  });
  bindTooltips();
}

function renderShop() {
  const shop = G.shop;
  const removalFree = hasRelic("saint_finger") && !G.freeRemovalUsed;
  stage.innerHTML = `<section class="panel">
    <h2>THE FERRYMAN'S SHOP</h2>
    <p class="sub">“Gold sinks, keeper. Spend it before it drowns.” You have <b style="color:var(--ember2)">${G.gold} gold</b>.</p>
    <div class="shop-grid">
      ${shop.cards.map((item, i) => `<div class="shop-item">
        ${cardHtml(makeCard(item.id), { playable: !item.sold && G.gold >= item.price })}
        <div class="price ${G.gold < item.price ? "cant" : ""}">${item.sold ? "SOLD" : `◉ ${item.price} gold`}</div>
        ${item.sold ? "" : `<button class="ghost-btn" data-buy-card="${i}" type="button" ${G.gold < item.price ? "disabled" : ""}>Buy</button>`}
      </div>`).join("")}
      ${shop.relic ? `<div class="shop-item"><button class="option-card" style="width:210px" data-tip="<b>${esc(RELICS[shop.relic].name)}</b><br>${esc(RELICS[shop.relic].text)}" type="button">
        <span class="icon">${RELICS[shop.relic].glyph}</span><h3>${esc(RELICS[shop.relic].name)}</h3><p>${esc(RELICS[shop.relic].text)}</p></button>
        <div class="price ${G.gold < shop.relicPrice ? "cant" : ""}">◉ ${shop.relicPrice} gold</div>
        <button class="ghost-btn" id="buy-relic" type="button" ${G.gold < shop.relicPrice ? "disabled" : ""}>Buy relic</button></div>` : ""}
    </div>
    <div class="center-actions">
      <button class="ghost-btn" id="buy-removal" type="button" ${!removalFree && G.gold < shop.removalPrice ? "disabled" : ""}>
        Remove a card from your deck — ${removalFree ? "free (Saint's Finger)" : `◉ ${shop.removalPrice} gold`}</button>
      <button class="big-btn" id="leave-shop" type="button">Leave — back to the map</button>
    </div>
  </section>`;
  for (const el of stage.querySelectorAll("[data-buy-card]")) {
    el.addEventListener("click", () => {
      const item = shop.cards[Number(el.dataset.buyCard)];
      if (item.sold || G.gold < item.price) return;
      G.gold -= item.price; item.sold = true;
      G.deck.push(makeCard(item.id));
      sfx.gold(); toast(`${CARDS[item.id].name} added to your deck.`);
      render();
    });
  }
  document.getElementById("buy-relic")?.addEventListener("click", () => {
    if (G.gold < shop.relicPrice || !shop.relic) return;
    G.gold -= shop.relicPrice;
    G.relics.push(shop.relic);
    toast(`${RELICS[shop.relic].name} is yours.`);
    shop.relic = null; sfx.relic(); render();
  });
  document.getElementById("buy-removal").addEventListener("click", () => {
    if (removalFree) G.freeRemovalUsed = true;
    else if (G.gold >= shop.removalPrice) G.gold -= shop.removalPrice;
    else return;
    renderDeckPicker("remove");
  });
  document.getElementById("leave-shop").addEventListener("click", () => { G.screen = "map"; render(); });
  bindTooltips();
}

function renderEvent() {
  const event = G.event;
  stage.innerHTML = `<section class="panel">
    <h2>${esc(event.title.toUpperCase())}</h2>
    <p class="sub">${esc(event.body)}</p>
    <div class="choice-row">${event.options.map((option, i) => `
      <button class="option-card" data-event-option="${i}" type="button">
        <span class="icon">?</span><h3>${esc(option.label)}</h3><p>${esc(option.detail)}</p>
      </button>`).join("")}</div>
  </section>`;
  for (const el of stage.querySelectorAll("[data-event-option]")) {
    el.addEventListener("click", () => {
      const result = event.options[Number(el.dataset.eventOption)].apply();
      if (result === null) { sfx.denied(); toast("You cannot afford that."); return; }
      toast(result);
      G.screen = "map";
      render();
    });
  }
  bindTooltips();
}

function renderDeck() {
  const counts = {};
  for (const card of G.deck) counts[cardDef(card).name] = (counts[cardDef(card).name] ?? 0) + 1;
  stage.innerHTML = `<section class="panel">
    <h2>YOUR DECK — ${G.deck.length} CARDS</h2>
    <p class="sub">${Object.entries(counts).map(([name, n]) => `${n}× ${esc(name)}`).join(" · ")}</p>
    <div class="deck-grid">${[...G.deck].sort((a, b) => cardDef(a).cost - cardDef(b).cost).map((card) => cardHtml(card)).join("")}</div>
    <div class="center-actions"><button class="big-btn" id="deck-back" type="button">Back</button></div>
  </section>`;
  document.getElementById("deck-back").addEventListener("click", () => { G.screen = G.returnScreen || "combat"; render(); });
  bindTooltips();
}

function renderHelp() {
  stage.innerHTML = `<section class="panel"><h2>HOW TO KEEP THE LIGHT</h2>
    <p class="sub">You are the lantern-keeper descending a flooded reliquary. Eight depths, one boss, one deck you build as you drown.</p>
    <div class="help-cols">
      <section><h3>Combat</h3><p>Each turn you draw <b>5 cards</b> and gain <b>3 Energy</b>. Click a card (or press <kbd>1</kbd>–<kbd>9</kbd>); targeted cards then ask you to click a glowing enemy. <b>Block</b> absorbs damage for one turn. Enemies telegraph their next move in the intent banner — plan around it. Press <kbd>E</kbd> to end the turn.</p></section>
      <section><h3>Burn &amp; Soak</h3><p><b>Burn</b> ticks damage at end of turn and fades by 1. <b>Soak</b> drags enemies down the same way, and Steam Burst hits soaked enemies harder. <b>Weak</b> softens attacks, <b>Vulnerable</b> takes 50% more, <b>Strength</b> adds damage to every hit.</p></section>
      <section><h3>The run</h3><p>Win fights to draft <b>1 of 3 cards</b> and earn gold. Elites drop <b>relics</b>. Rest to heal or upgrade, shop to buy and thin your deck, and follow the <b>map</b> (<kbd>M</kbd>) to the Keeper of the Deep. Death is permanent; the seed is shown below for rematches.</p></section>
    </div>
    <div class="center-actions"><button class="big-btn" id="help-back" type="button">Back to the descent</button></div>
  </section>`;
  document.getElementById("help-back").addEventListener("click", () => { G.screen = G.returnScreen || "combat"; render(); });
}

function renderEnd(victory) {
  const minutes = Math.max(1, Math.round((Date.now() - G.startedAt) / 60000));
  stage.innerHTML = `<section class="panel end-screen">
    <div class="seal">${victory ? "✦" : "≋"}</div>
    <h2>${victory ? "THE LANTERN STAYS LIT" : "THE LIGHT DROWNS"}</h2>
    <p class="sub">${victory
      ? "The Keeper of the Deep sinks, and for the first time in a century the reliquary bells ring above water. Dawn comes up through the flood like a held breath released."
      : "The water closes over the lantern. Somewhere below, a new keeper is already being chosen. The reliquary keeps your deck — and your name."}</p>
    <div class="end-stats">
      <div class="stat"><b>${G.floor}/8</b><span>Depth reached</span></div>
      <div class="stat"><b>${G.kills}</b><span>Enemies drowned</span></div>
      <div class="stat"><b>${G.deck.length}</b><span>Final deck</span></div>
      <div class="stat"><b>${G.relics.length}</b><span>Relics</span></div>
      <div class="stat"><b>${G.cardsPlayed}</b><span>Cards played</span></div>
      <div class="stat"><b>${minutes} min</b><span>Descent time</span></div>
    </div>
    <div class="center-actions">
      <button class="big-btn" id="btn-again" type="button">Descend again — new seed</button>
      <button class="ghost-btn" id="btn-rematch" type="button">Rematch seed ${G.seed}</button>
    </div>
  </section>`;
  document.getElementById("btn-again").addEventListener("click", () => newRun(Math.floor(Math.random() * 899999) + 100000));
  document.getElementById("btn-rematch").addEventListener("click", () => newRun(G.seed));
}

function render() {
  renderStats();
  if (G.screen === "combat") renderCombat();
  else if (G.screen === "map") renderMap();
  else if (G.screen === "reward") renderReward();
  else if (G.screen === "rest") renderRest();
  else if (G.screen === "shop") renderShop();
  else if (G.screen === "event") renderEvent();
  else if (G.screen === "deck") renderDeck();
  else if (G.screen === "help") renderHelp();
  else if (G.screen === "victory") renderEnd(true);
  else if (G.screen === "defeat") renderEnd(false);
}

/* ================= effects, tooltips, input ================= */

function floatOver(elementId, text, kind) {
  requestAnimationFrame(() => {
    const el = document.getElementById(elementId);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const node = document.createElement("div");
    node.className = `float-num ${kind}`;
    node.textContent = text;
    node.style.left = `${rect.left + rect.width / 2 - 30}px`;
    node.style.top = `${rect.top + 30}px`;
    document.body.appendChild(node);
    setTimeout(() => node.remove(), 1100);
  });
}

function shakeStage() {
  stage.classList.remove("shake");
  void stage.offsetWidth;
  stage.classList.add("shake");
}

function bindTooltips() {
  for (const el of stage.querySelectorAll("[data-tip]")) {
    el.addEventListener("mouseenter", (event) => {
      tooltip.innerHTML = el.dataset.tip;
      tooltip.hidden = false;
      moveTooltip(event);
    });
    el.addEventListener("mousemove", moveTooltip);
    el.addEventListener("mouseleave", () => { tooltip.hidden = true; });
  }
}

function moveTooltip(event) {
  const pad = 16;
  tooltip.style.left = `${Math.min(innerWidth - 320, event.clientX + pad)}px`;
  tooltip.style.top = `${Math.max(8, event.clientY - 90)}px`;
}

document.getElementById("btn-map").addEventListener("click", () => {
  if (G.screen !== "map") { G.returnScreen = G.screen; G.screen = "map"; render(); }
});
document.getElementById("btn-deck").addEventListener("click", () => {
  if (G.screen !== "deck") { G.returnScreen = G.screen; G.screen = "deck"; render(); }
});
document.getElementById("btn-help").addEventListener("click", () => {
  if (G.screen !== "help") { G.returnScreen = G.screen; G.screen = "help"; render(); }
});
document.getElementById("btn-sound").addEventListener("click", (event) => {
  const on = setSoundEnabled(!soundEnabled());
  event.currentTarget.textContent = on ? "Sound on" : "Sound off";
  if (on) sfx.select();
});
document.getElementById("btn-new").addEventListener("click", () => {
  newRun(Math.floor(Math.random() * 899999) + 100000);
  toast("A new descent begins. The flood resets; so do you.");
});
document.addEventListener("pointerdown", () => sfx.unlock(), { once: true });

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") document.getElementById("btn-map").click();
  else if (key === "d") document.getElementById("btn-deck").click();
  else if (key === "h") document.getElementById("btn-help").click();
  else if (key === "escape" && (G.screen === "map" || G.screen === "deck" || G.screen === "help")) {
    G.screen = G.returnScreen || "combat"; render();
  } else if (G.screen === "combat" && key === "e") endTurn();
  else if (G.screen === "combat" && /^[1-9]$/.test(key)) {
    const card = G.combat.hand[Number(key) - 1];
    if (card) onCardClicked(card.uid);
  }
});

/* ================= screenshot staging =================
   ?shot=map|reward|shop|boss|deck stages a real mid-run scene with the
   game's own state and renderer, so screenshots are honest renders. */

function stageShot(kind) {
  if (kind === "combat") {
    // A richer opening hand and statuses, exactly as a few turns in would look.
    G.combat.enemies[0].burn = 3;
    G.combat.enemies[1].soak = 2;
    G.block = 9;
    G.hp = 58;
    G.combat.hand = ["lantern_swing", "floodwater", "steam_burst", "brass_guard", "cinder_dart"]
      .map((id) => makeCard(id));
    G.combat.energy = 4;
    logLine("Lantern Swing sets the Silt Acolyte burning (Burn 3).");
    render();
  } else if (kind === "map") {
    G.map.currentId = G.map.rows[2][1].id;
    G.map.visited = [G.map.rows[0][0].id, G.map.rows[1][0].id, G.map.rows[2][1].id];
    for (const id of G.map.visited) G.map.byId[id].done = true;
    G.floor = 3; G.hp = 54; G.gold = 168;
    G.deck.push(makeCard("steam_burst"), makeCard("oil_slick"), makeCard("twin_flames", true));
    G.relics.push("salt_amulet", "drowned_coin");
    G.combat.over = true;
    G.screen = "map";
    render();
  } else if (kind === "reward") {
    G.hp = 49; G.gold = 214; G.floor = 4;
    G.deck.push(makeCard("floodwater"), makeCard("steam_burst"), makeCard("drowned_bell"));
    G.relics.push("brass_lung");
    G.reward = { gold: 47, picks: ["pyre_offering", "scalding_rain", "vault_of_salt"], relic: "ember_bead", kind: "elite" };
    G.screen = "reward";
    render();
  } else if (kind === "shop") {
    G.hp = 61; G.gold = 263; G.floor = 5;
    G.deck.push(makeCard("undertow"), makeCard("deep_breath"));
    G.relics.push("tide_chart");
    G.shop = {
      cards: [
        { id: "saint_of_embers", price: 152, sold: false },
        { id: "iron_vesper", price: 84, sold: false },
        { id: "glass_phial", price: 71, sold: false },
      ],
      relic: "glass_eye", relicPrice: 150, removalPrice: 75,
    };
    G.screen = "shop";
    render();
  } else if (kind === "boss") {
    G.hp = 66; G.gold = 188; G.floor = 8;
    G.deck.push(makeCard("pyre_offering"), makeCard("deluge"), makeCard("kindled_heart"), makeCard("second_dawn"));
    G.relics.push("salt_amulet", "ember_bead", "brass_lung");
    startCombat("boss");
    G.combat.hand = ["pyre_offering", "deluge", "kindled_heart", "brass_guard", "wick_trim"]
      .map((id) => makeCard(id));
    G.combat.energy = 4;
    G.block = 12;
    G.combat.enemies[0].burn = 4;
    G.combat.enemies[0].hp = 118;
    logLine("The Keeper of the Deep rises. Its lantern burns with drowned light.");
    render();
  } else if (kind === "deck") {
    G.deck.push(makeCard("pyre_offering"), makeCard("steam_burst"), makeCard("floodwater", true),
      makeCard("oil_slick"), makeCard("deep_breath"), makeCard("iron_vesper"));
    G.returnScreen = "combat";
    G.screen = "deck";
    render();
  }
}

const seed = Number(params.get("seed")) || 20261212;
newRun(seed);
if (shotMode) stageShot(shotMode);
