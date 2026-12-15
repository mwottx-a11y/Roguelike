// HEXBEAT — static game data. No DOM access here so the sim can run headless.

export const ELEM = {
  arcane: { c: 0xb48cff, name: 'Arcane' },
  fire: { c: 0xff7a3d, name: 'Fire' },
  frost: { c: 0x73eff6, name: 'Frost' },
  volt: { c: 0xffe14d, name: 'Volt' },
  void: { c: 0xe04dff, name: 'Void' },
  nature: { c: 0x7dff6a, name: 'Nature' },
  steel: { c: 0xd8e4f0, name: 'Steel' },
  mod: { c: 0xffffff, name: 'Modifier' },
};

// cost: 0 = unlocked from the start, n = buy with Echoes, feat = unlocked by an achievement
export const RUNES = {
  bolt: { name: 'Hex Bolt', elem: 'arcane', type: 'spell', cost: 0, desc: 'Fires a bolt at the nearest foe.', up: ['+dmg', '+1 bolt', '+dmg, pierce', '+1 bolt'] },
  fireball: { name: 'Fireball', elem: 'fire', type: 'spell', cost: 0, desc: 'Explodes on impact. Burns.', up: ['+dmg', 'bigger blast', '+dmg', 'leaves burning ground'] },
  nova: { name: 'Frost Nova', elem: 'frost', type: 'spell', cost: 0, desc: 'Icy ring around you. Chills.', up: ['+dmg', 'bigger ring', '+dmg', 'freezes solid'] },
  chain: { name: 'Chain Spark', elem: 'volt', type: 'spell', cost: 0, desc: 'Lightning that jumps between foes. Shocks.', up: ['+1 jump', '+1 jump', '+dmg', '+2 jumps'] },
  blades: { name: 'Blade Waltz', elem: 'steel', type: 'spell', cost: 0, desc: 'Summons blades that orbit you.', up: ['+dmg', '+1 blade', '+dmg', '+1 blade'] },
  thorns: { name: 'Thorn Burst', elem: 'nature', type: 'spell', cost: 0, desc: 'Ring of piercing thorns. Poisons.', up: ['+dmg', '+2 thorns', '+dmg', '+2 thorns'] },
  wisps: { name: 'Wisps', elem: 'arcane', type: 'spell', cost: 60, desc: 'Homing spirits hunt foes down.', up: ['+dmg', '+1 wisp', '+dmg', '+1 wisp'] },
  meteor: { name: 'Meteor', elem: 'fire', type: 'spell', cost: 120, desc: 'A delayed, devastating strike.', up: ['+dmg', '+dmg', '+1 meteor', 'huge crater'] },
  lance: { name: 'Ice Lance', elem: 'frost', type: 'spell', cost: 90, desc: 'Fast spear that pierces everything.', up: ['+dmg', '3 lances', '+dmg', 'freezes'] },
  totem: { name: 'Storm Totem', elem: 'volt', type: 'spell', cost: 150, desc: 'Plants a totem that zaps nearby foes.', up: ['+dmg', 'zaps faster', '+dmg', 'lasts longer'] },
  rift: { name: 'Void Rift', elem: 'void', type: 'spell', cost: 0, feat: 'stage3', desc: 'A gravity well that drags foes in.', up: ['+dmg', 'bigger rift', '+dmg', 'implodes'] },
  hex: { name: 'Doom Hex', elem: 'void', type: 'spell', cost: 180, desc: 'Curses foes: +40% damage taken, explode on death.', up: ['+1 target', '+2 targets', 'bigger blasts', '+60% instead'] },
  chakram: { name: 'Chakram', elem: 'steel', type: 'spell', cost: 100, desc: 'Boomerang disc. Hits out and back.', up: ['+dmg', '+1 chakram', '+dmg', 'giant disc'] },
  wave: { name: 'Bass Wave', elem: 'steel', type: 'spell', cost: 0, feat: 'kills1k', desc: 'Shockwave cone with heavy knockback.', up: ['+dmg', 'wider', '+dmg', 'stuns'] },
  spores: { name: 'Spore Cloud', elem: 'nature', type: 'spell', cost: 110, desc: 'Lingering toxic cloud.', up: ['+dmg', 'bigger cloud', '+dmg', 'lasts longer'] },
  beam: { name: 'Prism Beam', elem: 'arcane', type: 'spell', cost: 0, feat: 'win', desc: 'Instant beam through every foe in a line.', up: ['+dmg', 'wider', '+dmg', 'double hit'] },
  mines: { name: 'Ember Mines', elem: 'fire', type: 'spell', cost: 0, desc: 'Drops mines where you stand. Lure foes over them.', up: ['+dmg', '+1 mine', '+dmg', '+1 mine, bigger blast'] },
  wake: { name: 'Frost Wake', elem: 'frost', type: 'spell', cost: 100, desc: 'For a few seconds your path freezes behind you.', up: ['+dmg', 'wider trail', '+dmg', 'lasts longer'] },
  decoy: { name: 'Mirror Decoy', elem: 'arcane', type: 'spell', cost: 160, desc: 'A decoy that foes chase instead of you. Then it bursts.', up: ['+dmg', 'lasts longer', '+dmg', 'huge burst'] },
  dynamo: { name: 'Dynamo', elem: 'volt', type: 'spell', cost: 130, desc: 'Discharge around you. The further you ran since the last one, the harder it hits.', up: ['+dmg', 'bigger', '+dmg', 'stuns'] },
  siphon: { name: 'Soul Siphon', elem: 'void', type: 'spell', cost: 170, desc: 'Drains nearby foes and heals you a little.', up: ['+dmg', '+1 target', '+dmg', '+1 target, heals more'] },
  roots: { name: 'Grasping Roots', elem: 'nature', type: 'spell', cost: 0, desc: 'Roots every foe near you in place. Poisons.', up: ['+dmg', 'bigger', 'holds longer', '+dmg'] },
  aegis: { name: 'Aegis', elem: 'steel', type: 'spell', cost: 0, desc: 'Pulses damage. Every 10 seconds it forges a shield that blocks one hit.', up: ['+dmg', 'hold 2 shields', 'every 7 seconds', 'hold 3 shields'] },
  hound: { name: 'Shade Hound', elem: 'void', type: 'spell', cost: 200, desc: 'Summons a hound that hunts foes on its own.', up: ['+dmg', 'lasts longer', '+dmg', '+1 hound'] },
  barrage: { name: 'Star Rain', elem: 'arcane', type: 'spell', cost: 140, desc: 'A scatter of small strikes on random foes near you.', up: ['+dmg', '+1 strike', '+dmg', '+2 strikes'] },
  breath: { name: 'Dragon Breath', elem: 'fire', type: 'spell', cost: 0, desc: 'A cone of flame in front of you. Burns.', up: ['+dmg', 'wider cone', '+dmg', 'leaves burning ground'] },
  wall: { name: 'Firewall', elem: 'fire', type: 'spell', cost: 150, desc: 'A wall of fire across your aim. Foes that cross it burn.', up: ['+dmg', 'longer wall', '+dmg', 'lasts longer'] },
  blizzard: { name: 'Blizzard', elem: 'frost', type: 'spell', cost: 160, desc: 'A lingering storm on the thick of the crowd. Chills.', up: ['+dmg', 'bigger storm', '+dmg', 'lasts longer'] },
  shards: { name: 'Ice Shards', elem: 'frost', type: 'spell', cost: 0, desc: 'A short-range blast of shards. Deadly up close.', up: ['+2 shards', '+dmg', '+2 shards', 'shards pierce'] },
  smite: { name: 'Thunderbolt', elem: 'volt', type: 'spell', cost: 120, desc: 'Strikes the toughest foe in reach. Stuns.', up: ['+dmg', '+1 target', '+dmg', 'long stun'] },
  orb: { name: 'Ball Lightning', elem: 'volt', type: 'spell', cost: 170, desc: 'A slow orb that zaps everything it drifts past.', up: ['+dmg', 'zaps faster', '+dmg', 'lasts longer'] },
  scythe: { name: 'Reaper', elem: 'void', type: 'spell', cost: 190, desc: 'A wide sweep. Foes left under 15% health are executed.', up: ['+dmg', 'wider sweep', '+dmg', 'executes under 25%'] },
  plague: { name: 'Plague', elem: 'nature', type: 'spell', cost: 180, desc: 'Infects a foe. When it dies the plague jumps to two more.', up: ['+dmg', '+1 target', '+dmg', 'jumps further'] },
  seed: { name: 'Seed Bomb', elem: 'nature', type: 'spell', cost: 0, desc: 'Lobs a seed that bursts into thorns. Poisons.', up: ['+dmg', '+2 thorns', '+dmg', 'bigger burst'] },
  ricochet: { name: 'Ricochet', elem: 'steel', type: 'spell', cost: 110, desc: 'A shot that bounces from foe to foe.', up: ['+1 bounce', '+dmg', '+1 bounce', 'gains power per bounce'] },
  amp: { name: 'Amp', elem: 'mod', type: 'mod', cost: 0, desc: 'The NEXT spell deals +80% damage.', up: ['+100%', '+120%', '+140%', '+160%'] },
  twin: { name: 'Twin', elem: 'mod', type: 'mod', cost: 0, desc: 'The NEXT spell is cast twice.', up: ['copy dmg up', 'copy dmg up', 'cast 3 times', 'full dmg copies'] },
  echo: { name: 'Echo', elem: 'mod', type: 'mod', cost: 80, desc: 'Re-casts the PREVIOUS spell at 60% power.', up: ['70%', '80%', '90%', '110%'] },
  grow: { name: 'Swell', elem: 'mod', type: 'mod', cost: 70, desc: 'The NEXT spell is 40% larger.', up: ['50%', '60%', '70%', '90%'] },
  sharp: { name: 'Sharp', elem: 'mod', type: 'mod', cost: 0, feat: 'level15', desc: 'The NEXT spell always crits.', up: ['+crit dmg', '+crit dmg', '+crit dmg', '+crit dmg'] },
  grace: { name: 'Grace Note', elem: 'mod', type: 'mod', cost: 140, desc: 'Takes no time: the next slot fires instantly, +15% dmg.', up: ['+25%', '+35%', '+45%', '+60%'] },
  blood: { name: 'Blood Note', elem: 'mod', type: 'mod', cost: 0, desc: 'Costs 4 HP. The NEXT spell deals +150% damage.', up: ['+170%', '+190%', '+210%', '+240%'] },
  coda: { name: 'Coda', elem: 'mod', type: 'mod', cost: 150, desc: 'Every other loop, jump back to slot 1. NEXT spell +35% damage.', up: ['+45%', '+55%', '+65%', '+80%'] },
  reprise: { name: 'Reprise', elem: 'mod', type: 'mod', cost: 110, desc: 'Re-casts the FIRST spell on your wheel at 70% power.', up: ['80%', '90%', '100%', '120%'] },
  transmute: { name: 'Transmute', elem: 'mod', type: 'mod', cost: 160, desc: 'The NEXT spell strikes as a random element (+25% dmg). Great for reactions.', up: ['+30%', '+35%', '+40%', '+50%'] },
  staccato: { name: 'Staccato', elem: 'mod', type: 'mod', cost: 0, desc: 'Foes killed by the NEXT spell explode.', up: ['bigger pops', 'bigger pops', 'bigger pops', 'huge pops'] },
  fermata: { name: 'Fermata', elem: 'mod', type: 'mod', cost: 100, desc: 'The NEXT spell lasts 80% longer (zones, summons, blades).', up: ['100%', '120%', '140%', '180%'] },
  cresc: { name: 'Crescendo', elem: 'mod', type: 'mod', cost: 0, feat: 'nohit', desc: 'Each pass: +4% damage (max 10 stacks). Resets when you are hit.', up: ['+5%', '+6%', '+7%', '+9%'] },
};
export const RUNE_IDS = Object.keys(RUNES);

// Fusions: two MAX-level spells sitting side by side on the wheel merge into one rune (and free a slot).
export const FUSIONS = [
  { id: 'f_starfall', a: 'bolt', b: 'wisps', name: 'Starfall', elem: 'arcane', desc: 'A swarm of homing stars that pierce.' },
  { id: 'f_supernova', a: 'fireball', b: 'meteor', name: 'Supernova', elem: 'fire', desc: 'A colossal meteor that bursts into fireballs.' },
  { id: 'f_glacier', a: 'nova', b: 'lance', name: 'Glacier', elem: 'frost', desc: 'A freezing ring that hurls lances in every direction.' },
  { id: 'f_tesla', a: 'chain', b: 'totem', name: 'Tesla Field', elem: 'volt', desc: 'You become the storm: constant lightning for 3 seconds.' },
  { id: 'f_halo', a: 'blades', b: 'chakram', name: 'Razor Halo', elem: 'steel', desc: 'Eight wide-orbit blades plus twin chakrams.' },
  { id: 'f_bloom', a: 'thorns', b: 'spores', name: 'Wild Bloom', elem: 'nature', desc: 'Thorn storm and a toxic garden that follows you.' },
  { id: 'f_horizon', a: 'rift', b: 'hex', name: 'Event Horizon', elem: 'void', desc: 'A vast rift that dooms everything inside, then implodes.' },
  { id: 'f_thermal', a: 'fireball', b: 'nova', name: 'Thermal Shock', elem: 'frost', desc: 'Frost ring, then a fire ring: everything Shatters.' },
  { id: 'f_prism', a: 'chain', b: 'beam', name: 'Prism Storm', elem: 'arcane', desc: 'A heavy beam; every foe it hits arcs lightning.' },
  { id: 'f_boom', a: 'wave', b: 'blades', name: 'Sonic Boom', elem: 'steel', desc: 'A shockwave in all directions. Huge knockback and stun.' },
  { id: 'f_pack', a: 'decoy', b: 'hound', name: 'Phantom Pack', elem: 'void', desc: 'Three hounds and a decoy to feed them.' },
  { id: 'f_jugger', a: 'dynamo', b: 'aegis', name: 'Juggernaut', elem: 'steel', desc: 'You become a wrecking ball: foes you touch are crushed.' },
  { id: 'f_parasite', a: 'siphon', b: 'roots', name: 'Parasite', elem: 'nature', desc: 'Roots a huge area and drinks from everything held.' },
  { id: 'f_lane', a: 'mines', b: 'wake', name: 'Scorched Trail', elem: 'fire', desc: 'Your path burns, freezes and is seeded with mines.' },
];
for (const f of FUSIONS) RUNES[f.id] = { name: f.name, elem: f.elem, type: 'spell', cost: 0, fusion: true, desc: f.desc, up: [] };
// Every other pair of spells fuses into a DUET: one rune that casts both at MAX level on the same beat, with one
// bonus from each parent's class (two of the same class: that bonus doubled). The 14 above are the signature
// fusions, written by hand; the duets are generated, so every one of the 595 pairs of spells makes something.
// The name is the first spell's fore-word and the second's after-word.
const WORDS = {
  bolt: ['Hex', 'Bolt'], wisps: ['Wisp', 'Swarm'], beam: ['Prism', 'Beam'], decoy: ['Mirror', 'Decoy'], barrage: ['Star', 'Rain'],
  fireball: ['Fire', 'Blast'], meteor: ['Meteor', 'Strike'], mines: ['Ember', 'Mines'], breath: ['Dragon', 'Breath'], wall: ['Blaze', 'Wall'],
  nova: ['Frost', 'Nova'], lance: ['Ice', 'Lance'], wake: ['Rime', 'Wake'], blizzard: ['Blizzard', 'Squall'], shards: ['Shard', 'Hail'],
  chain: ['Chain', 'Spark'], totem: ['Storm', 'Totem'], dynamo: ['Dynamo', 'Surge'], smite: ['Thunder', 'Smite'], orb: ['Ball', 'Orb'],
  rift: ['Void', 'Rift'], hex: ['Doom', 'Curse'], siphon: ['Soul', 'Siphon'], hound: ['Shade', 'Hound'], scythe: ['Reaper', 'Scythe'],
  thorns: ['Thorn', 'Burst'], spores: ['Spore', 'Cloud'], roots: ['Root', 'Grasp'], plague: ['Plague', 'Blight'], seed: ['Seed', 'Bloom'],
  blades: ['Blade', 'Waltz'], chakram: ['Razor', 'Chakram'], wave: ['Bass', 'Wave'], aegis: ['Aegis', 'Guard'], ricochet: ['Ricochet', 'Volley'],
};
// what each class gives a duet (game.js: duetCast applies them)
export const ASPECT = {
  arcane: { name: 'Focus', one: '+25% damage', two: '+50% damage' },
  fire: { name: 'Ignite', one: 'kills explode', two: 'kills explode twice as hard' },
  frost: { name: 'Sprawl', one: '35% larger', two: '70% larger' },
  volt: { name: 'Charge', one: '30% more crits, crits hit harder', two: '60% more crits, crits hit much harder' },
  void: { name: 'Echo', one: 'both repeat at 35% power', two: 'both repeat at 70% power' },
  nature: { name: 'Thrive', one: 'lasts 50% longer, +10% damage', two: 'lasts twice as long, +20% damage' },
  steel: { name: 'Bulwark', one: 'forges a shield every 14 s', two: 'forges a shield every 7 s (hold 2)' },
};
export const SPELL_IDS = Object.keys(RUNES).filter(id => RUNES[id].type === 'spell' && !RUNES[id].fusion);
const PAIR = new Map(), BY_ID = new Map();
for (const f of FUSIONS) { PAIR.set(f.a + '+' + f.b, f); PAIR.set(f.b + '+' + f.a, f); BY_ID.set(f.id, f); }
export const DUETS = [];
for (let i = 0; i < SPELL_IDS.length; i++) for (let j = i + 1; j < SPELL_IDS.length; j++) {
  const a = SPELL_IDS[i], b = SPELL_IDS[j]; if (PAIR.has(a + '+' + b)) continue;
  const ea = RUNES[a].elem, eb = RUNES[b].elem, A = ASPECT[ea], B = ASPECT[eb];
  const f = { id: 'x_' + a + '_' + b, a, b, duet: true, elem: ea, name: WORDS[a][0] + ' ' + WORDS[b][1],
    desc: `${RUNES[a].name} and ${RUNES[b].name} on one beat, at 65% power each.\n` + (ea === eb ? `${A.name}: ${A.two}.` : `${A.name}: ${A.one}. ${B.name}: ${B.one}.`) };
  DUETS.push(f); PAIR.set(a + '+' + b, f); PAIR.set(b + '+' + a, f); BY_ID.set(f.id, f);
  RUNES[f.id] = { name: f.name, elem: f.elem, type: 'spell', cost: 0, fusion: true, duet: [a, b], desc: f.desc, up: [] };
}
// any two different spells fuse; a fused rune does not fuse again
export const fusionOf = (x, y) => PAIR.get(x + '+' + y);
export const fusionById = id => BY_ID.get(id);
// the partners a spell has a SIGNATURE fusion with (it makes a duet with every other spell)
export const fusionPartners = id => FUSIONS.filter(f => f.a === id || f.b === id).map(f => f.a === id ? f.b : f.a);
export const MAX_RUNE_LVL = 5;

// In-run stat tomes offered on level up
export const PASSIVES = {
  might: { name: 'Might', icon: 'i_sword', max: 8, desc: '+12% damage' },
  tempo: { name: 'Tempo', icon: 'i_clock', max: 6, desc: '+6% wheel speed' },
  vital: { name: 'Vitality', icon: 'i_heart', max: 8, desc: '+20 max HP and heal 20' },
  swift: { name: 'Swiftness', icon: 'i_boot', max: 5, desc: '+7% move speed' },
  magnet: { name: 'Magnet', icon: 'i_magnet', max: 4, desc: '+35% pickup range' },
  area: { name: 'Reverb', icon: 'i_ring', max: 6, desc: '+10% spell size' },
  crit: { name: 'Precision', icon: 'i_star', max: 6, desc: '+7% crit chance' },
  slot: { name: 'Extra Slot', icon: 'i_plus', max: 3, rare: true, desc: '+1 wheel slot' },
  multi: { name: 'Polyphony', icon: 'i_multi', max: 2, rare: true, desc: '+1 projectile on most spells' },
  regen: { name: 'Regrowth', icon: 'i_leaf', max: 4, desc: '+0.25 HP per second' },
  armor: { name: 'Plating', icon: 'i_shield', max: 4, desc: '+2 armor (each point trims damage taken, with diminishing returns)' },
  growth: { name: 'Insight', icon: 'i_book', max: 4, desc: '+10% XP gained' },
  sustain: { name: 'Sustain', icon: 'i_note', max: 5, desc: '+15% duration for zones, summons and blades' },
  agility: { name: 'Agility', icon: 'i_boot', max: 4, desc: 'Dash recharges 12% faster' },
  dstop: { name: 'Double Stop', icon: 'i_multi', max: 5, desc: '+6% chance any spell casts twice' },
  finisher: { name: 'Finisher', icon: 'i_skull', max: 5, desc: '+12% damage to foes below half HP' },
  hype: { name: 'Hype', icon: 'i_bolt', max: 4, desc: 'DROP charges 20% faster' },
  fortune: { name: 'Fortune', icon: 'i_dice', max: 3, desc: '+1 reroll now, rarer choices appear more' },
};

export const RELICS = {
  whetstone: { name: 'Whetstone', icon: 'i_sword', desc: '+20% damage.', f: s => { s.dmg *= 1.2; } },
  metronome: { name: 'Metronome', icon: 'i_clock', desc: '+12% wheel speed.', f: s => { s.tempo *= 1.12; } },
  heartroot: { name: 'Heartroot', icon: 'i_heart', desc: '+40 max HP.', f: s => { s.maxHp += 40; } },
  bigroom: { name: 'Big Room', icon: 'i_ring', desc: '+25% spell size.', f: s => { s.area *= 1.25; } },
  lens: { name: 'Focus Lens', icon: 'i_star', desc: '+12% crit chance, +30% crit damage.', f: s => { s.crit += 0.12; s.critMul += 0.3; } },
  lodestone: { name: 'Lodestone', icon: 'i_magnet', desc: '+60% pickup range, +15% XP.', f: s => { s.magnet *= 1.6; s.xpMul *= 1.15; } },
  splitter: { name: 'Splitter', icon: 'i_multi', desc: '+1 projectile on most spells.', f: s => { s.multi += 1; } },
  carapace: { name: 'Carapace', icon: 'i_shield', desc: '+4 armor: roughly 25% less damage taken.', f: s => { s.armor += 4; } },
  glass: { name: 'Glass Cannon', icon: 'i_skull', pact: true, desc: '+60% damage, -35% max HP.', f: s => { s.dmg *= 1.6; s.maxHpMul *= 0.65; } },
  fang: { name: 'Vampire Fang', icon: 'i_fang', desc: 'Kills have a 6% chance to heal 2 HP.', f: s => { s.leech += 0.06; } },
  feather: { name: 'Phoenix Feather', icon: 'i_feather', desc: 'Revive once with half HP.', f: s => { s.revives += 1; } },
  fork: { name: 'Tuning Fork', icon: 'i_fork', desc: 'Empty slots fire piercing plucks for triple damage.', f: s => { s.fork = 1; } },
  subwoofer: { name: 'Subwoofer', icon: 'i_speaker', desc: 'Dashing releases a damaging shockwave.', f: s => { s.dashWave = 1; } },
  overclock: { name: 'Overclock', icon: 'i_bolt', desc: 'DROP lasts 3s longer and charges 30% faster.', f: s => { s.dropDur += 3; s.dropGain *= 1.3; } },
  frostbite: { name: 'Frostbite', icon: 'i_flake', desc: 'Chilled foes take +35% damage.', f: s => { s.frostbite = 1; } },
  pyromania: { name: 'Pyromania', icon: 'i_flame', desc: 'Burns deal triple damage.', f: s => { s.burnMul *= 3; } },
  conductor: { name: 'Live Wire', icon: 'i_bolt', desc: 'Shocked foes zap a neighbour when they die.', f: s => { s.liveWire = 1; } },
  downbeat: { name: 'Downbeat', icon: 'i_note', desc: 'Slot 1 always crits and deals +50% damage.', f: s => { s.downbeat = 1; } },
  catalyst: { name: 'Catalyst', icon: 'i_flask', desc: 'Elemental reactions deal double damage.', f: s => { s.reactMul *= 2; } },
  encore: { name: 'Encore', icon: 'i_note', desc: 'Finishing a loop has a 30% chance to replay the last spell.', f: s => { s.encore = 0.3; } },
  piggy: { name: 'Gold Record', icon: 'i_coin', desc: '+50% gold. Every 100 gold held: +4% damage.', f: s => { s.goldMul *= 1.5; s.goldDmg = 1; } },
  thornmail: { name: 'Feedback', icon: 'i_speaker', desc: 'When hit, blast everything nearby.', f: s => { s.feedback = 1; } },
  quick: { name: 'Quickstep', icon: 'i_boot', desc: '+15% move speed, +1 dash charge.', f: s => { s.speed *= 1.15; s.dashes += 1; } },
  stillness: { name: 'Rest Beat', icon: 'i_clock', desc: 'Stand still for a moment: +45% damage until you move.', f: s => { s.still = 1; } },
  momentum: { name: 'Tour Bus', icon: 'i_boot', desc: 'Keep moving: +4% damage per second, up to +36%.', f: s => { s.momentum = 1; } },
  stagedive: { name: 'Stage Dive', icon: 'i_boot', desc: 'Dashing damages foes you pass through. A kill refunds the dash.', f: s => { s.dive = 1; } },
  gemshot: { name: 'Crowd Favourite', icon: 'i_star', desc: 'Picking up XP has a 25% chance to fire a bolt.', f: s => { s.gemShot = 1; } },
  poly: { name: 'Polyrhythm', icon: 'i_note', desc: 'Every 4th beat also fires another random spell at 60%.', f: s => { s.poly = 1; } },
  finale: { name: 'Finale', icon: 'i_note', desc: 'The LAST slot of the wheel is cast twice.', f: s => { s.finale = 1; } },
  minimalist: { name: 'Minimalist', icon: 'i_ring', desc: '+20% damage for every EMPTY wheel slot.', f: s => { s.minimal = 1; } },
  purist: { name: 'Purist', icon: 'i_flask', desc: 'If all your spells share one element: +50% damage.', f: s => { s.purist = 1; } },
  eclectic: { name: 'Eclectic', icon: 'i_flask', desc: '+9% damage per different element on the wheel.', f: s => { s.eclectic = 1; } },
  blues: { name: 'The Blues', icon: 'i_heart', desc: 'Below half HP: +40% damage and +15% wheel speed.', f: s => { s.blues = 1; } },
  majorkey: { name: 'Major Key', icon: 'i_heart', desc: 'At full HP: +25% damage.', f: s => { s.majorKey = 1; } },
  cheque: { name: 'Royalty Cheque', icon: 'i_coin', desc: 'Each boss pays 15% interest on your gold (max 60).', f: s => { s.cheque = 1; } },
  chemistry: { name: 'Chemistry Set', icon: 'i_flask', desc: 'Elemental reactions heal 1 HP.', f: s => { s.chem = 1; } },
  roadie: { name: 'Roadie', icon: 'i_shield', desc: 'Every 18 seconds, gain a shield that blocks one hit.', f: s => { s.roadie = 1; } },
  headhunter: { name: 'Headhunter', icon: 'i_skull', desc: '+50% damage to elites and bosses.', f: s => { s.hunter = 1; } },
  basscannon: { name: 'Bass Cannon', icon: 'i_speaker', desc: 'DROP also casts every spell on your wheel at once.', f: s => { s.bassCannon = 1; } },
  coldopen: { name: 'Cold Open', icon: 'i_flake', desc: 'Foes close to you move 30% slower.', f: s => { s.coldOpen = 1; } },
  backbeat: { name: 'Backbeat', icon: 'i_note', desc: 'The shockwave of an ON BEAT dash is twice as wide and hits three times as hard.', f: s => { s.backbeat = 1; } },
  clicktrack: { name: 'Click Track', icon: 'i_clock', desc: 'The ON BEAT window is half again as wide, and GROOVE lasts twice as long.', f: s => { s.click = 1; } },
  rubato: { name: 'Rubato', icon: 'i_clock', desc: 'Dashing instantly fires the next wheel slot.', f: s => { s.rubato = 1; } },
  // pacts: free at the shop, powerful, and they cost you something
  heavystrings: { name: 'Heavy Strings', icon: 'i_fork', pact: true, desc: '+80% damage. The wheel turns 20% slower.', f: s => { s.dmg *= 1.8; s.tempo *= 0.8; } },
  loudpedal: { name: 'Loud Pedal', icon: 'i_speaker', pact: true, desc: '+40% damage. Enemies move 15% faster.', f: s => { s.dmg *= 1.4; s.enemySpd *= 1.15; } },
  tinnitus: { name: 'Tinnitus', icon: 'i_bolt', pact: true, desc: 'Double XP. Max HP halved.', f: s => { s.xpMul *= 2; s.maxHpMul *= 0.5; } },
  stagefright: { name: 'Stage Fright', icon: 'i_boot', pact: true, desc: '+60% damage while moving. You cannot dash.', f: s => { s.fright = 1; s.noDash = 1; } },
  harmony: { name: 'Harmonics', icon: 'i_ring', desc: 'Resonance between matching neighbours is doubled.', f: s => { s.resMul = 2; } },
};
export const RELIC_IDS = Object.keys(RELICS).filter(id => !RELICS[id].pact);
export const PACT_IDS = Object.keys(RELICS).filter(id => RELICS[id].pact);

export const CHARS = [
  { id: 'cantor', name: 'CANTOR', cost: 0, start: ['bolt'], desc: 'Balanced apprentice.', perk: '+10% XP', pal: { h: '#3b5dc9', H: '#ffcd75', r: '#29366f' }, f: s => { s.xpMul *= 1.1; } },
  { id: 'pyra', name: 'PYRA', cost: 150, start: ['fireball'], desc: 'Burns everything.', perk: 'Fire +30% dmg', pal: { h: '#b13e53', H: '#ffcd75', r: '#ef7d57' }, f: s => { s.elem.fire = 1.3; } },
  { id: 'glaciel', name: 'GLACIEL', cost: 250, start: ['nova'], desc: 'Slow and sturdy.', perk: '+30 HP, chill lasts 2x', pal: { h: '#73eff6', H: '#f4f4f4', r: '#41a6f6' }, f: s => { s.maxHp += 30; s.chillDur = 2; } },
  { id: 'volta', name: 'VOLTA', cost: 400, start: ['chain'], desc: 'Lives fast.', perk: '+18% tempo, -20 HP', pal: { h: '#ffcd75', H: '#ef7d57', r: '#566c86' }, f: s => { s.tempo *= 1.18; s.maxHp -= 20; } },
  { id: 'thane', name: 'THANE', cost: 600, start: ['blades'], desc: 'Gets in close.', perk: '+3 armor, +1 dash', pal: { h: '#94b0c2', H: '#b13e53', r: '#333c57' }, f: s => { s.armor += 3; s.dashes += 1; } },
  { id: 'vex', name: 'VEX', cost: 900, start: ['thorns', 'amp'], desc: 'Wheel architect.', perk: '+1 slot, -10% dmg', pal: { h: '#5d275d', H: '#a7f070', r: '#38b764' }, f: s => { s.slots += 1; s.dmg *= 0.9; } },
  { id: 'nyx', name: 'NYX', cost: 1200, start: ['hound'], desc: 'Never fights alone.', perk: 'Summons and zones last 40% longer', pal: { h: '#333c57', H: '#e04dff', r: '#5d275d' }, f: s => { s.dur *= 1.4; } },
  { id: 'jive', name: 'JIVE', cost: 1800, start: ['dynamo', 'roots'], desc: 'Never stops moving.', perk: '+15% speed, +1 dash, -15 HP', pal: { h: '#ef7d57', H: '#73eff6', r: '#257179' }, f: s => { s.speed *= 1.15; s.dashes += 1; s.maxHp -= 15; } },
  { id: 'maestro', name: 'MAESTRO', cost: 1500, start: ['bolt', 'twin'], desc: 'Modifier virtuoso.', perk: 'Mods 30% stronger, +1 choice', pal: { h: '#1a1c2c', H: '#ff5ccd', r: '#f4f4f4' }, f: s => { s.modPow = 1.3; s.choices += 1; } },
];

// Permanent upgrades bought with Echoes
export const META = [
  { id: 'might', name: 'Might', icon: 'i_sword', max: 10, cost: 20, g: 1.45, desc: '+5% damage per rank', f: (s, n) => { s.dmg *= 1 + 0.05 * n; } },
  { id: 'vital', name: 'Vitality', icon: 'i_heart', max: 10, cost: 20, g: 1.45, desc: '+8 max HP per rank', f: (s, n) => { s.maxHp += 8 * n; } },
  { id: 'tempo', name: 'Tempo', icon: 'i_clock', max: 6, cost: 40, g: 1.7, desc: '+3% wheel speed per rank', f: (s, n) => { s.tempo *= 1 + 0.03 * n; } },
  { id: 'swift', name: 'Swiftness', icon: 'i_boot', max: 5, cost: 30, g: 1.6, desc: '+3% move speed per rank', f: (s, n) => { s.speed *= 1 + 0.03 * n; } },
  { id: 'magnet', name: 'Magnet', icon: 'i_magnet', max: 5, cost: 25, g: 1.5, desc: '+12% pickup range per rank', f: (s, n) => { s.magnet *= 1 + 0.12 * n; } },
  { id: 'wisdom', name: 'Wisdom', icon: 'i_book', max: 6, cost: 35, g: 1.6, desc: '+5% XP per rank', f: (s, n) => { s.xpMul *= 1 + 0.05 * n; } },
  { id: 'greed', name: 'Greed', icon: 'i_coin', max: 5, cost: 30, g: 1.6, desc: '+12% gold per rank', f: (s, n) => { s.goldMul *= 1 + 0.12 * n; } },
  { id: 'crit', name: 'Precision', icon: 'i_star', max: 5, cost: 45, g: 1.6, desc: '+2% crit chance per rank', f: (s, n) => { s.crit += 0.02 * n; } },
  { id: 'armor', name: 'Plating', icon: 'i_shield', max: 4, cost: 80, g: 2, desc: '+1 armor per rank (about 8% less damage each, diminishing)', f: (s, n) => { s.armor += n; } },
  { id: 'regen', name: 'Regrowth', icon: 'i_leaf', max: 4, cost: 70, g: 2, desc: '+0.1 HP/s per rank', f: (s, n) => { s.regen += 0.1 * n; } },
  { id: 'area', name: 'Reverb', icon: 'i_ring', max: 5, cost: 50, g: 1.7, desc: '+4% spell size per rank', f: (s, n) => { s.area *= 1 + 0.04 * n; } },
  { id: 'drop', name: 'Hype', icon: 'i_bolt', max: 5, cost: 40, g: 1.6, desc: 'DROP charges 10% faster per rank', f: (s, n) => { s.dropGain *= 1 + 0.1 * n; } },
  { id: 'reroll', name: 'Rerolls', icon: 'i_dice', max: 4, cost: 60, g: 1.9, desc: '+1 reroll per run per rank', f: (s, n) => { s.rerolls += n; } },
  { id: 'banish', name: 'Skips', icon: 'i_skull', max: 3, cost: 70, g: 2, desc: 'Skipping a level-up gives +15 gold per rank', f: (s, n) => { s.skipGold += 15 * n; } },
  { id: 'dash', name: 'Footwork', icon: 'i_boot', max: 2, cost: 250, g: 3, desc: '+1 dash charge per rank', f: (s, n) => { s.dashes += n; } },
  { id: 'slots', name: 'Bigger Wheel', icon: 'i_plus', max: 2, cost: 400, g: 4, desc: 'Start with +1 wheel slot per rank', f: (s, n) => { s.slots += n; } },
  { id: 'head', name: 'Head Start', icon: 'i_note', max: 3, cost: 120, g: 2.2, desc: 'Start each run +1 level per rank', f: (s, n) => { s.headStart += n; } },
  { id: 'revive', name: 'Second Wind', icon: 'i_feather', max: 1, cost: 800, g: 1, desc: 'Revive once per run', f: (s, n) => { s.revives += n; } },
  { id: 'luck', name: 'Luck', icon: 'i_dice', max: 5, cost: 45, g: 1.7, desc: 'Rare choices appear more often', f: (s, n) => { s.luck += 0.25 * n; } },
  { id: 'echo', name: 'Royalties', icon: 'i_note', max: 8, cost: 60, g: 1.7, desc: '+8% Echoes earned per rank', f: (s, n) => { s.echoMul *= 1 + 0.08 * n; } },
];
export const metaCost = (m, lvl) => Math.round(m.cost * Math.pow(m.g, lvl) / 5) * 5;

// what a creature is called when it ends a run (the rest go by their key)
export const ENEMY_NAMES = { skel: 'SKELETON', bigslime: 'BIG SLIME', necro: 'NECROMANCER', eye: 'WATCHER', bomb: 'BOMBER', bloom: 'SPORE BLOOM', shroom: 'SPITCAP', tome: 'CURSED TOME', imp: 'INK IMP', puffer: 'PUFFERFISH', jelly: 'JELLYFISH', worm: 'SAND WORM' };
export const ENEMIES = {
  slime: { spr: 'slime', hp: 10, spd: 1.7, dmg: 9, r: 0.42, xp: 1, ai: 'chase' },
  bat: { spr: 'bat', hp: 6, spd: 3.3, dmg: 7, r: 0.34, xp: 1, ai: 'weave', fly: 0.5 },
  skel: { spr: 'skel', hp: 26, spd: 2.2, dmg: 12, r: 0.42, xp: 2, ai: 'chase' },
  ghost: { spr: 'ghost', hp: 20, spd: 2.7, dmg: 11, r: 0.42, xp: 2, ai: 'ghost', fly: 0.25 },
  shroom: { spr: 'shroom', hp: 22, spd: 1.5, dmg: 9, r: 0.42, xp: 2, ai: 'shoot' },
  boar: { spr: 'boar', hp: 40, spd: 2.0, dmg: 16, r: 0.5, xp: 3, ai: 'charge' },
  bomb: { spr: 'bomb', hp: 16, spd: 3.0, dmg: 22, r: 0.4, xp: 2, ai: 'bomb' },
  golem: { spr: 'golem', hp: 130, spd: 1.25, dmg: 20, r: 0.62, xp: 6, ai: 'chase', scale: 1.45 },
  eye: { spr: 'eye', hp: 30, spd: 2.3, dmg: 10, r: 0.42, xp: 3, ai: 'shoot', fly: 0.6 },
  bigslime: { spr: 'slime', hp: 60, spd: 1.5, dmg: 14, r: 0.62, xp: 3, ai: 'chase', scale: 1.6, split: 'slime' },
  skitter: { spr: 'skitter', hp: 5, spd: 3.2, dmg: 5, r: 0.3, xp: 1, ai: 'weave', name: 'Skitter' },                 // fast, fragile, comes in packs
  blinker: { spr: 'blinker', hp: 18, spd: 1.5, dmg: 13, r: 0.4, xp: 3, ai: 'blink', fly: 0.2, name: 'Blink Wraith' }, // teleports next to you
  warden: { spr: 'warden', hp: 62, spd: 1.5, dmg: 14, r: 0.5, xp: 5, ai: 'chase', aura: 3.6, scale: 1.2, name: 'Warden' }, // foes near it take half damage
  shaman: { spr: 'shaman', hp: 28, spd: 1.7, dmg: 8, r: 0.42, xp: 4, ai: 'heal', name: 'Shaman' },                    // heals the crowd
  lobber: { spr: 'lobber', hp: 34, spd: 1.3, dmg: 15, r: 0.48, xp: 3, ai: 'lob', name: 'Lobber' },                    // mortars where you stand
  lancer: { spr: 'lancer', hp: 24, spd: 1.8, dmg: 14, r: 0.4, xp: 3, ai: 'snipe', name: 'Lancer' },                   // aims a line, then fires fast
  necro: { spr: 'necro', hp: 40, spd: 1.4, dmg: 10, r: 0.42, xp: 5, ai: 'necro', name: 'Necromancer' },               // keeps raising skitters
  bloom: { spr: 'bloom', hp: 46, spd: 0, dmg: 10, r: 0.5, xp: 4, ai: 'turret', name: 'Bloom Cannon' },                // rooted, fires rings
  // ----- the wider world: each new biome brings creatures of its own
  scarab: { spr: 'scarab', hp: 8, spd: 2.1, dmg: 7, r: 0.34, xp: 1, ai: 'chase', name: 'Scarab' },                    // dunes: marches in numbers, and pours out of mummies
  mummy: { spr: 'mummy', hp: 70, spd: 1.2, dmg: 15, r: 0.46, xp: 4, ai: 'chase', split: 'scarab', name: 'Mummy' },
  worm: { spr: 'worm', hp: 44, spd: 2.3, dmg: 16, r: 0.48, xp: 4, ai: 'burrow', name: 'Sand Worm' },                  // tunnels up to you (hard to hurt), surfaces to bite
  vulture: { spr: 'vulture', hp: 14, spd: 3.0, dmg: 9, r: 0.38, xp: 2, ai: 'orbit', fly: 0.7, name: 'Vulture' },      // circles you and spits
  jelly: { spr: 'jelly', hp: 13, spd: 1.8, dmg: 11, r: 0.42, xp: 2, ai: 'ghost', fly: 0.4, name: 'Drift Jelly' },     // reef: pulses forward
  crab: { spr: 'crab', hp: 46, spd: 1.8, dmg: 14, r: 0.5, xp: 3, ai: 'chase', armor: 0.55, name: 'Shell Crab' },      // takes about half damage
  puffer: { spr: 'puffer', hp: 18, spd: 2.7, dmg: 22, r: 0.42, xp: 2, ai: 'bomb', fly: 0.3, name: 'Puffer' },
  hornet: { spr: 'hornet', hp: 10, spd: 3.1, dmg: 8, r: 0.34, xp: 2, ai: 'orbit', fly: 0.6, name: 'Hornet' },         // peak and marsh
  wolf: { spr: 'wolf', hp: 30, spd: 2.6, dmg: 13, r: 0.44, xp: 3, ai: 'charge', name: 'Storm Wolf' },
  frog: { spr: 'frog', hp: 17, spd: 2.0, dmg: 11, r: 0.44, xp: 2, ai: 'leap', name: 'Bog Hopper' },                   // waits, then leaps a long way
  tome: { spr: 'tome', hp: 9, spd: 2.6, dmg: 8, r: 0.36, xp: 1, ai: 'weave', fly: 0.5, name: 'Cursed Tome' },         // archive: flapping swarms
  imp: { spr: 'imp', hp: 20, spd: 2.2, dmg: 11, r: 0.38, xp: 3, ai: 'blink', name: 'Imp' },
  drone: { spr: 'drone', hp: 22, spd: 2.6, dmg: 9, r: 0.38, xp: 3, ai: 'orbit', fly: 0.6, name: 'Drone' },            // arcade
  knight: { spr: 'knight', hp: 78, spd: 1.6, dmg: 18, r: 0.5, xp: 5, ai: 'charge', armor: 0.6, scale: 1.2, name: 'Rust Knight' },
};

// A biome is a place: its colours, its floor (style: the floor shader's pattern), what drifts in its air (motes),
// its props, its own roster of creatures ([kind, the stage progress it starts appearing at]), an optional ambient
// hazard, and a boss (seq: its moves in order; sig: the one move only this boss has, see game.js bossAI). staple: its lightest creature,
// which opens the stage when the biome is the first of a run.
// A run visits four of the ten ordinary biomes in a random order, then THE LAST STAGE (game.js: Run.route).
export const BIOMES = [
  { id: 'crypt', staple: 'slime', opener: true, name: 'NEON CRYPT', a: 0x241a3d, b: 0x32265a, acc: 0xb44dff, fog: 0x0b0714, tint: 0xffffff, props: ['tomb', 'candle'], root: 0, style: 0, motes: 'up', seq: ['walk', 'jump', 'walk', 'hops'], sig: 'hops', sigName: 'TRIPLE BOUNCE', bossName: 'KING GLOOP', bossSpr: 'b_slime',
    roster: [['slime', 0], ['bat', 0.15], ['skitter', 0.3], ['skel', 0.4], ['bigslime', 0.65], ['necro', 0.8]] },
  { id: 'hollow', staple: 'slime', name: 'FUNGAL HOLLOW', a: 0x15301f, b: 0x1f4a2a, acc: 0x7dff6a, fog: 0x06120b, tint: 0xd0ffd0, props: ['bigshroom', 'fern'], root: 3, style: 4, motes: 'up', seq: ['spiral', 'fairy', 'fan', 'summon', 'rest'], sig: 'fairy', sigName: 'FAIRY RING', bossName: 'THE MYCOMANCER', bossSpr: 'b_lich',
    roster: [['slime', 0], ['shroom', 0.1], ['bat', 0.25], ['bloom', 0.3], ['boar', 0.45], ['shaman', 0.5], ['bigslime', 0.6]] },
  { id: 'vault', staple: 'bat', name: 'FROST VAULT', a: 0x1a2c4a, b: 0x25426b, acc: 0x73eff6, fog: 0x060d1a, tint: 0xd0e8ff, props: ['crystal', 'tomb'], root: 5, style: 5, motes: 'fall', seq: ['aim', 'dash', 'rink', 'rest'], sig: 'rink', sigName: 'ICE WAKE', bossName: 'RIMEHORN', bossSpr: 'b_golem',
    roster: [['skel', 0], ['ghost', 0.1], ['bat', 0.2], ['blinker', 0.25], ['eye', 0.35], ['lancer', 0.45], ['golem', 0.55]] },
  { id: 'foundry', staple: 'skitter', name: 'EMBER FOUNDRY', a: 0x3a1a16, b: 0x55261a, acc: 0xff7a3d, fog: 0x140606, tint: 0xffd8c0, props: ['brazier', 'crystal'], root: 7, style: 3, motes: 'ember', seq: ['walk', 'jump', 'cross', 'spiral', 'fan'], sig: 'cross', sigName: 'CROSSFIRE', bossName: 'CINDER ENGINE', bossSpr: 'b_golem',
    hazard: { name: 'LAVA VENTS', every: 5.5, n: 2, r: 1.7 },
    roster: [['bomb', 0], ['boar', 0.1], ['skel', 0], ['lobber', 0.2], ['eye', 0.3], ['warden', 0.4], ['golem', 0.5]] },
  { id: 'dunes', staple: 'scarab', name: 'SUNKEN DUNES', a: 0x4a3a1e, b: 0x6b5428, acc: 0xffc84d, fog: 0x140e06, tint: 0xffe8b0, props: ['cactus', 'bones'], root: 12, style: 1, motes: 'up', seq: ['aim', 'dash', 'dive', 'rest', 'summon'], sig: 'dive', sigName: 'SANDSHARK', bossName: 'THE DUNE WYRM', bossSpr: 'b_worm',
    roster: [['scarab', 0], ['vulture', 0.1], ['mummy', 0.3], ['worm', 0.4], ['lancer', 0.5], ['boar', 0.6]] },
  { id: 'reef', staple: 'jelly', name: 'DROWNED REEF', a: 0x10343c, b: 0x16505a, acc: 0x4dffd8, fog: 0x04121a, tint: 0xc0fff0, props: ['coral', 'shell'], root: 15, style: 2, motes: 'up', seq: ['spiral', 'tide', 'fan', 'rest', 'rain', 'summon'], sig: 'tide', sigName: 'RIPTIDE', bossName: 'TIDE MOTHER', bossSpr: 'b_slime',
    roster: [['jelly', 0], ['crab', 0.15], ['puffer', 0.3], ['eye', 0.4], ['lobber', 0.5], ['shaman', 0.6]] },
  { id: 'peak', staple: 'bat', name: 'STORM PEAK', a: 0x2a2a44, b: 0x3c3c66, acc: 0xffe14d, fog: 0x0a0a16, tint: 0xe0e0ff, props: ['rock', 'antenna'], root: 18, style: 3, motes: 'fall', seq: ['aim', 'dash', 'storm', 'rest', 'rain', 'aim', 'dash'], sig: 'storm', sigName: 'SQUALL LINE', bossName: 'THUNDERHEAD', bossSpr: 'b_beast',
    hazard: { name: 'LIGHTNING', every: 4.5, n: 2, r: 1.6 },
    roster: [['bat', 0], ['wolf', 0.12], ['hornet', 0.2], ['blinker', 0.35], ['lancer', 0.45], ['golem', 0.6]] },
  { id: 'marsh', staple: 'slime', name: 'MIDNIGHT MARSH', a: 0x1c2a1a, b: 0x2a3a22, acc: 0xb6ff4d, fog: 0x070c06, tint: 0xd8ffb0, props: ['reed', 'stump'], root: 21, style: 4, motes: 'up', seq: ['walk', 'jump', 'tongue', 'spiral', 'jump'], sig: 'tongue', sigName: 'TONGUE LASH', bossName: 'OLD CROAK', bossSpr: 'b_slime',
    hazard: { name: 'MARSH GAS', every: 7, n: 2, r: 1.5 },
    roster: [['slime', 0], ['frog', 0.1], ['bat', 0.2], ['shroom', 0.3], ['hornet', 0.4], ['bloom', 0.5], ['shaman', 0.6], ['bigslime', 0.7]] },
  { id: 'archive', staple: 'tome', name: 'ARCANE ARCHIVE', a: 0x1e1a3a, b: 0x2c2656, acc: 0xffcd75, fog: 0x08061a, tint: 0xfff0d0, props: ['shelf', 'candle'], root: 24, style: 5, motes: 'up', seq: ['fan', 'pages', 'spiral', 'summon', 'rain'], sig: 'pages', sigName: 'TURN THE PAGE', bossName: 'THE LIBRARIAN', bossSpr: 'b_lich',
    roster: [['tome', 0], ['ghost', 0.1], ['imp', 0.25], ['blinker', 0.35], ['warden', 0.45], ['necro', 0.6]] },
  { id: 'arcade', staple: 'skitter', name: 'PIXEL ARCADE', a: 0x12122e, b: 0x1c1c48, acc: 0x4dd8ff, fog: 0x04040e, tint: 0xd0f0ff, props: ['cabinet', 'speaker'], root: 27, style: 6, motes: 'up', seq: ['walk', 'jump', 'grid', 'fan', 'spiral'], sig: 'grid', sigName: 'CHECKERBOARD', bossName: 'HIGH SCORE', bossSpr: 'b_beast',
    roster: [['skitter', 0], ['drone', 0.12], ['bomb', 0.2], ['eye', 0.3], ['knight', 0.5], ['golem', 0.6]] },
  { id: 'stage', name: 'THE LAST STAGE', final: true, a: 0x2a0f33, b: 0x180820, acc: 0xff5ccd, fog: 0x05020a, tint: 0xffd0f4, props: ['speaker', 'candle'], root: 10, style: 0, motes: 'up', seq: ['spiral', 'fan', 'baton', 'jump', 'jump', 'aim', 'dash', 'rain', 'aim', 'dash', 'summon'], sig: 'baton', sigName: 'DOWNSTROKE', bossName: 'THE CONDUCTOR', bossSpr: 'b_conductor',
    roster: [['ghost', 0], ['bat', 0], ['bomb', 0.1], ['eye', 0.2], ['blinker', 0.25], ['boar', 0.3], ['warden', 0.35], ['golem', 0.4], ['necro', 0.5]] },
];
export const BIOME_BY_ID = Object.fromEntries(BIOMES.map(b => [b.id, b]));
export const FINALE = BIOMES.find(b => b.final), VENUES = BIOMES.filter(b => !b.final);

// Each stage also invites two random guests from this list, so the same biome plays differently run to run.
export const GUESTS = ['skitter', 'blinker', 'warden', 'shaman', 'lobber', 'lancer', 'necro', 'bloom', 'bat', 'shroom', 'boar', 'ghost', 'eye',
  'hornet', 'frog', 'jelly', 'crab', 'tome', 'drone', 'wolf', 'imp', 'vulture', 'puffer'];
// Elites roll one of these.
export const AFFIXES = {
  swift: { name: 'SWIFT', color: 0x73eff6 }, armored: { name: 'ARMORED', color: 0xa8b8c8 }, volatile: { name: 'VOLATILE', color: 0xff7a3d },
  splitting: { name: 'SPLITTING', color: 0x7dff6a }, regen: { name: 'REGENERATING', color: 0xff8ad8 }, frenzied: { name: 'FRENZIED', color: 0xff3050 },
};
// Hero looks: purely cosmetic. Each is redrawn in every character's colours.
export const SKINS = [
  { id: 'wizard', name: 'Apprentice', cost: 0, desc: 'The classic pointy hat.' },
  { id: 'knight', name: 'Knight', cost: 150, desc: 'Plate, plume, and a visor to hide behind.' },
  { id: 'ninja', name: 'Shinobi', cost: 200, desc: 'Headband tails optional. Stealth not included.' },
  { id: 'witch', name: 'Hedge Witch', cost: 200, desc: 'Wide brim, long hair, long robe.' },
  { id: 'cat', name: 'Familiar', cost: 250, desc: 'The cat was the wizard all along.' },
  { id: 'robot', name: 'Automaton', cost: 300, desc: 'Runs on spite and a small antenna.' },
  { id: 'dj', name: 'Selector', cost: 300, desc: 'Cap, cans, clean sneakers.' },
  { id: 'ghost', name: 'Bedsheet', cost: 400, desc: 'Boo. Technically still alive.' },
];
export const MUTATORS = [
  { id: 'calm', name: 'Steady Groove', desc: 'No twist.', bonus: '', f: () => {} },
  { id: 'swarm', name: 'Mosh Pit', desc: '+60% enemies', bonus: '+60% gold', f: st => { st.spawnMul *= 1.6; st.goldMul *= 1.6; } },
  { id: 'fast', name: 'Double Time', desc: 'Enemies +25% speed', bonus: '+40% XP', f: st => { st.spdMul *= 1.25; st.xpMul *= 1.4; } },
  { id: 'elite', name: 'Headliners', desc: 'Twice the elites', bonus: 'more relic chests', f: st => { st.elites *= 2; } },
  { id: 'heavy', name: 'Heavy Metal', desc: 'Enemies +50% HP, +30% dmg', bonus: 'free relic on arrival', f: st => { st.hpMul *= 1.5; st.dmgMul *= 1.3; st.freeRelic = 1; } },
  { id: 'dark', name: 'Blackout', desc: 'Enemies shoot back more', bonus: '+80% gold & XP', f: st => { st.shootMul *= 2.2; st.goldMul *= 1.8; st.xpMul *= 1.8; } },
];

export const VOLUME_MAX = 12;
export const volumeDesc = v => v === 0 ? 'Standard difficulty.' : `Enemies +${Math.round((0.42 * v + 0.03 * v * v) * 100)}% HP, +${v * 20}% dmg, +${Math.min(20, v * 2)}% speed. Echoes +${v * 25}%.` + (v >= 8 ? ' Bosses enraged.' : '');

export const FEATS = [
  { id: 'first', name: 'Sound Check', desc: 'Finish a run.', echo: 20, t: (s, r) => r },
  { id: 'kills1k', name: 'Crowd Control', desc: 'Defeat 1,000 foes in total.', echo: 50, unlock: 'wave', t: s => s.kills >= 1000 },
  { id: 'kills10k', name: 'Mosh Lord', desc: 'Defeat 10,000 foes in total.', echo: 200, t: s => s.kills >= 10000 },
  { id: 'kills50k', name: 'Extinction Event', desc: 'Defeat 50,000 foes in total.', echo: 600, t: s => s.kills >= 50000 },
  { id: 'stage2', name: 'Opening Act', desc: 'Clear the Neon Crypt.', echo: 30, t: (s, r) => r && r.cleared >= 1 },
  { id: 'stage3', name: 'Deep Cut', desc: 'Clear 2 stages in one run.', echo: 50, unlock: 'rift', t: (s, r) => r && r.cleared >= 2 },
  { id: 'stage4', name: 'Cold Open', desc: 'Clear 3 stages in one run.', echo: 80, t: (s, r) => r && r.cleared >= 3 },
  { id: 'win', name: 'Standing Ovation', desc: 'Defeat The Conductor.', echo: 200, unlock: 'beam', t: (s, r) => r && r.cleared >= 5 },
  { id: 'encore8', name: 'World Tour', desc: 'Clear 8 stages in one run.', echo: 300, t: (s, r) => r && r.cleared >= 8 },
  { id: 'level15', name: 'Virtuoso', desc: 'Reach level 15 in a run.', echo: 40, unlock: 'sharp', t: (s, r) => r && r.level >= 15 },
  { id: 'level30', name: 'Prodigy', desc: 'Reach level 30 in a run.', echo: 150, t: (s, r) => r && r.level >= 30 },
  { id: 'nohit', name: 'Untouchable', desc: 'Clear a stage without being hit.', echo: 80, unlock: 'cresc', t: (s, r) => r && r.noHitStage },
  { id: 'react50', name: 'Chemist', desc: 'Trigger 50 reactions in one run.', echo: 60, t: (s, r) => r && r.reactions >= 50 },
  { id: 'full8', name: 'Full Bar', desc: 'Fill a 6-slot wheel.', echo: 100, t: (s, r) => r && r.fullWheel },
  { id: 'combo100', name: 'On A Roll', desc: 'Reach a 100 kill combo.', echo: 60, t: (s, r) => r && r.maxCombo >= 100 },
  { id: 'combo300', name: 'Unstoppable', desc: 'Reach a 300 kill combo.', echo: 200, t: (s, r) => r && r.maxCombo >= 300 },
  { id: 'gold500', name: 'Platinum', desc: 'Hold 500 gold at once.', echo: 80, t: (s, r) => r && r.maxGold >= 500 },
  { id: 'drop5', name: 'Wait For It', desc: 'Use DROP 5 times in one run.', echo: 40, t: (s, r) => r && r.drops >= 5 },
  { id: 'spot5', name: 'Limelight', desc: 'Claim 5 spotlights in one run.', echo: 50, t: (s, r) => r && r.spots >= 5 },
  { id: 'fuse1', name: 'Alchemist', desc: 'Fuse two runes.', echo: 80, t: (s, r) => r && r.fusions >= 1 },
  { id: 'fuse3', name: 'Grand Unification', desc: 'Perform 3 fusions in one run.', echo: 300, t: (s, r) => r && r.fusions >= 3 },
  { id: 'pocket', name: 'In The Pocket', desc: 'Dash ON BEAT 25 times in one run.', echo: 60, t: (s, r) => r && r.onBeat >= 25 },
  { id: 'groove', name: 'Locked In', desc: 'Reach full GROOVE.', echo: 40, t: (s, r) => r && r.bestGroove >= 4 },
  { id: 'pact', name: 'Faustian', desc: 'Accept a pact at the shop.', echo: 60, t: (s, r) => r && r.pacts >= 1 },
  { id: 'relic10', name: 'Hoarder', desc: 'Hold 10 relics in one run.', echo: 200, t: (s, r) => r && r.relics >= 10 },
  { id: 'shield', name: 'Not Today', desc: 'Block 10 hits with shields in one run.', echo: 80, t: (s, r) => r && r.blocks >= 10 },
  { id: 'vol3', name: 'Turn It Up', desc: 'Win on Volume 3.', echo: 300, t: (s, r) => r && r.cleared >= 5 && r.volume >= 3 },
  { id: 'vol6', name: 'Louder', desc: 'Win on Volume 6.', echo: 600, t: (s, r) => r && r.cleared >= 5 && r.volume >= 6 },
  { id: 'vol11', name: 'These Go To Eleven', desc: 'Win on Volume 11.', echo: 2000, t: (s, r) => r && r.cleared >= 5 && r.volume >= 11 },
  { id: 'runs25', name: 'Regular', desc: 'Play 25 runs.', echo: 100, t: s => s.runs >= 25 },
  { id: 'relic6', name: 'Collector', desc: 'Hold 6 relics in one run.', echo: 80, t: (s, r) => r && r.relics >= 6 },
  { id: 'allchars', name: 'Full Band', desc: 'Unlock every character.', echo: 500, t: (s, r, save) => save && save.chars.length >= CHARS.length },
];

export const TIPS = [
  'Your wheel fires one slot per beat. Order matters.',
  'A spell on the downbeat (the gold bar under the wheel) hits about 12% harder; weak beats a little softer.',
  'Your strongest class sets the tempo: metal and chip rock race, funk and synthwave cruise. Damage evens it out.',
  'Every run composes a brand new soundtrack.',
  'Modifiers affect the NEXT spell. Stack them for huge hits.',
  'Matching elements side by side resonate: +15% damage each.',
  'Fire on a chilled foe: SHATTER. Volt on a burning foe: OVERLOAD.',
  'Frost on a shocked foe freezes it solid.',
  'Void on a poisoned foe spreads the BLIGHT.',
  'Fill the DROP meter with kills, then hit it for double tempo.',
  'Dash makes you briefly invulnerable.',
  'Dash ON THE BEAT (watch the ring close on the DASH button): a shockwave, a faster recharge, and GROOVE.',
  'GROOVE: each on-beat dash in a row adds 4% damage, up to 16%. It fades if you stop, and a hit halves it.',
  'Every boss has one attack that is only its own, and it uses it at once when its health drops to half.',
  'The numbers under your wheel on the level-up screen are each rune\'s share of the damage this stage.',
  'A run is saved at every shop. Close the game and CONTINUE from the menu.',
  'Tap two wheel slots on the level-up or pause screen to swap them.',
  'Echo repeats whatever was cast before it. Put it after your best spell.',
  'Grace Note takes no time at all — a free beat.',
  'Higher Volume means tougher foes and far more Echoes.',
  'Stand in a SPOTLIGHT until it fills to claim its prize.',
  'Two MAX runes side by side can FUSE into something far stronger.',
  'Any two MAX spells fuse. 14 pairs make a signature fusion; every other pair makes a duet that casts both on one beat.',
  'Every level-up offers at least one upgrade to a rune already on your wheel.',
  'Every run takes a different road: four of ten biomes, each with its own creatures, then the Last Stage.',
  'Pacts at the shop are free. Read the small print.',
  'A Mirror Decoy pulls the crowd off you. Drop it, then run.',
  'Dynamo hits harder the further you ran since its last cast.',
  'More wheel slots change the time signature. Six slots: 6/8, double time.',
  'Each spell class has a genre: fire is metal, frost is jazz, volt is funk...',
  'Your strongest spell class leads the band. Mix classes to mix genres.',
  'Every spell is a musician. Each class has a drummer, a bassist, chords, a soloist and a colour player.',
  'A chair nobody on your wheel holds is played by a session player: quieter, and only the basics.',
  'The drummer sets the feel and half the tempo. Hire a jazz drummer and the whole band swings.',
  'Two runes for the same chair? The higher level plays. Upgrade one to hand it the part.',
  'HEAR on a card plays the band you would get. Pick with your ears.',
  'Modifiers are hand percussion. Each one adds to the latin drums beside your kit.',
];
