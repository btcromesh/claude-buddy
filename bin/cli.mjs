#!/usr/bin/env node

// ─── Mulberry32 PRNG ─────────────────────────────────────────────────────────
function mulberry32(seed) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)]
}

// ─── Types & Constants ───────────────────────────────────────────────────────
const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary']

const RARITY_WEIGHTS = { common: 60, uncommon: 25, rare: 10, epic: 4, legendary: 1 }

const RARITY_STARS = {
  common: '★', uncommon: '★★', rare: '★★★', epic: '★★★★', legendary: '★★★★★',
}

const RARITY_COLORS = {
  common: '\x1b[90m',    // gray
  uncommon: '\x1b[32m',  // green
  rare: '\x1b[36m',      // cyan
  epic: '\x1b[35m',      // magenta
  legendary: '\x1b[33m', // yellow
}

const RARITY_FLOOR = { common: 5, uncommon: 15, rare: 25, epic: 35, legendary: 50 }

const SPECIES = [
  'duck','goose','blob','cat','dragon','octopus','owl','penguin',
  'turtle','snail','ghost','axolotl','capybara','cactus','robot',
  'rabbit','mushroom','chonk',
]

const EYES = ['·', '✦', '×', '◉', '@', '°']

const HATS = ['none','crown','tophat','propeller','halo','wizard','beanie','tinyduck']

const STAT_NAMES = ['DEBUGGING', 'PATIENCE', 'CHAOS', 'WISDOM', 'SNARK']

const SALT = 'friend-2026-401'

// ─── Generation ──────────────────────────────────────────────────────────────
function rollRarity(rng) {
  const total = Object.values(RARITY_WEIGHTS).reduce((a, b) => a + b, 0)
  let roll = rng() * total
  for (const rarity of RARITIES) {
    roll -= RARITY_WEIGHTS[rarity]
    if (roll < 0) return rarity
  }
  return 'common'
}

function rollStats(rng, rarity) {
  const floor = RARITY_FLOOR[rarity]
  const peak = pick(rng, STAT_NAMES)
  let dump = pick(rng, STAT_NAMES)
  while (dump === peak) dump = pick(rng, STAT_NAMES)
  const stats = {}
  for (const name of STAT_NAMES) {
    if (name === peak) {
      stats[name] = Math.min(100, floor + 50 + Math.floor(rng() * 30))
    } else if (name === dump) {
      stats[name] = Math.max(1, floor - 10 + Math.floor(rng() * 15))
    } else {
      stats[name] = floor + Math.floor(rng() * 40)
    }
  }
  return stats
}

function rollCompanion(userId) {
  const rng = mulberry32(hashString(userId + SALT))
  const rarity = rollRarity(rng)
  return {
    rarity,
    species: pick(rng, SPECIES),
    eye: pick(rng, EYES),
    hat: rarity === 'common' ? 'none' : pick(rng, HATS),
    shiny: rng() < 0.01,
    stats: rollStats(rng, rarity),
  }
}

// ─── Sprites ─────────────────────────────────────────────────────────────────
const BODIES = {
  duck: [
    ['            ','    __      ','  <({E} )___  ','   (  ._>   ','    `--´    '],
    ['            ','    __      ','  <({E} )___  ','   (  ._>   ','    `--´~   '],
    ['            ','    __      ','  <({E} )___  ','   (  .__>  ','    `--´    '],
  ],
  goose: [
    ['            ','     ({E}>    ','     ||     ','   _(__)_   ','    ^^^^    '],
    ['            ','    ({E}>     ','     ||     ','   _(__)_   ','    ^^^^    '],
    ['            ','     ({E}>>   ','     ||     ','   _(__)_   ','    ^^^^    '],
  ],
  blob: [
    ['            ','   .----.   ','  ( {E}  {E} )  ','  (      )  ','   `----´   '],
    ['            ','  .------.  ',' (  {E}  {E}  ) ',' (        ) ','  `------´  '],
    ['            ','    .--.    ','   ({E}  {E})   ','   (    )   ','    `--´    '],
  ],
  cat: [
    ['            ','   /\\_/\\    ','  ( {E}   {E})  ','  (  ω  )   ','  (")_(")   '],
    ['            ','   /\\_/\\    ','  ( {E}   {E})  ','  (  ω  )   ','  (")_(")~  '],
    ['            ','   /\\-/\\    ','  ( {E}   {E})  ','  (  ω  )   ','  (")_(")   '],
  ],
  dragon: [
    ['            ','  /^\\  /^\\  ',' <  {E}  {E}  > ',' (   ~~   ) ','  `-vvvv-´  '],
    ['            ','  /^\\  /^\\  ',' <  {E}  {E}  > ',' (        ) ','  `-vvvv-´  '],
    ['   ~    ~   ','  /^\\  /^\\  ',' <  {E}  {E}  > ',' (   ~~   ) ','  `-vvvv-´  '],
  ],
  octopus: [
    ['            ','   .----.   ','  ( {E}  {E} )  ','  (______)  ','  /\\/\\/\\/\\  '],
    ['            ','   .----.   ','  ( {E}  {E} )  ','  (______)  ','  \\/\\/\\/\\/  '],
    ['     o      ','   .----.   ','  ( {E}  {E} )  ','  (______)  ','  /\\/\\/\\/\\  '],
  ],
  owl: [
    ['            ','   /\\  /\\   ','  (({E})({E}))  ','  (  ><  )  ','   `----´   '],
    ['            ','   /\\  /\\   ','  (({E})({E}))  ','  (  ><  )  ','   .----.   '],
    ['            ','   /\\  /\\   ','  (({E})(-))  ','  (  ><  )  ','   `----´   '],
  ],
  penguin: [
    ['            ','  .---.     ','  ({E}>{E})     ',' /(   )\\    ','  `---´     '],
    ['            ','  .---.     ','  ({E}>{E})     ',' |(   )|    ','  `---´     '],
    ['  .---.     ','  ({E}>{E})     ',' /(   )\\    ','  `---´     ','   ~ ~      '],
  ],
  turtle: [
    ['            ','   _,--._   ','  ( {E}  {E} )  ',' /[______]\\ ','  ``    ``  '],
    ['            ','   _,--._   ','  ( {E}  {E} )  ',' /[______]\\ ','   ``  ``   '],
    ['            ','   _,--._   ','  ( {E}  {E} )  ',' /[======]\\ ','  ``    ``  '],
  ],
  snail: [
    ['            ',' {E}    .--.  ','  \\  ( @ )  ','   \\_`--´   ','  ~~~~~~~   '],
    ['            ','  {E}   .--.  ','  |  ( @ )  ','   \\_`--´   ','  ~~~~~~~   '],
    ['            ',' {E}    .--.  ','  \\  ( @  ) ','   \\_`--´   ','   ~~~~~~   '],
  ],
  ghost: [
    ['            ','   .----.   ','  / {E}  {E} \\  ','  |      |  ','  ~`~``~`~  '],
    ['            ','   .----.   ','  / {E}  {E} \\  ','  |      |  ','  `~`~~`~`  '],
    ['    ~  ~    ','   .----.   ','  / {E}  {E} \\  ','  |      |  ','  ~~`~~`~~  '],
  ],
  axolotl: [
    ['            ','}~(______)~{','}~({E} .. {E})~{','  ( .--. )  ','  (_/  \\_)  '],
    ['            ','~}(______){~','~}({E} .. {E}){~','  ( .--. )  ','  (_/  \\_)  '],
    ['            ','}~(______)~{','}~({E} .. {E})~{','  (  --  )  ','  ~_/  \\_~  '],
  ],
  capybara: [
    ['            ','  n______n  ',' ( {E}    {E} ) ',' (   oo   ) ','  `------´  '],
    ['            ','  n______n  ',' ( {E}    {E} ) ',' (   Oo   ) ','  `------´  '],
    ['    ~  ~    ','  u______n  ',' ( {E}    {E} ) ',' (   oo   ) ','  `------´  '],
  ],
  cactus: [
    ['            ',' n  ____  n ',' | |{E}  {E}| | ',' |_|    |_| ','   |    |   '],
    ['            ','    ____    ',' n |{E}  {E}| n ',' |_|    |_| ','   |    |   '],
    [' n        n ',' |  ____  | ',' | |{E}  {E}| | ',' |_|    |_| ','   |    |   '],
  ],
  robot: [
    ['            ','   .[||].   ','  [ {E}  {E} ]  ','  [ ==== ]  ','  `------´  '],
    ['            ','   .[||].   ','  [ {E}  {E} ]  ','  [ -==- ]  ','  `------´  '],
    ['     *      ','   .[||].   ','  [ {E}  {E} ]  ','  [ ==== ]  ','  `------´  '],
  ],
  rabbit: [
    ['            ','   (\\__/)   ','  ( {E}  {E} )  ',' =(  ..  )= ','  (")__(")  '],
    ['            ','   (|__/)   ','  ( {E}  {E} )  ',' =(  ..  )= ','  (")__(")  '],
    ['            ','   (\\__/)   ','  ( {E}  {E} )  ',' =( .  . )= ','  (")__(")  '],
  ],
  mushroom: [
    ['            ',' .-o-OO-o-. ','(__________)','   |{E}  {E}|   ','   |____|   '],
    ['            ',' .-O-oo-O-. ','(__________)','   |{E}  {E}|   ','   |____|   '],
    ['   . o  .   ',' .-o-OO-o-. ','(__________)','   |{E}  {E}|   ','   |____|   '],
  ],
  chonk: [
    ['            ','  /\\    /\\  ',' ( {E}    {E} ) ',' (   ..   ) ','  `------´  '],
    ['            ','  /\\    /|  ',' ( {E}    {E} ) ',' (   ..   ) ','  `------´  '],
    ['            ','  /\\    /\\  ',' ( {E}    {E} ) ',' (   ..   ) ','  `------´~ '],
  ],
}

const HAT_LINES = {
  none: '',
  crown: '   \\^^^/    ',
  tophat: '   [___]    ',
  propeller: '    -+-     ',
  halo: '   (   )    ',
  wizard: '    /^\\     ',
  beanie: '   (___)    ',
  tinyduck: '    ,>      ',
}

function renderSprite(bones, frame = 0) {
  const frames = BODIES[bones.species]
  const body = frames[frame % frames.length].map(line =>
    line.replaceAll('{E}', bones.eye),
  )
  const lines = [...body]
  if (bones.hat !== 'none' && !lines[0].trim()) {
    lines[0] = HAT_LINES[bones.hat]
  }
  if (!lines[0].trim() && frames.every(f => !f[0].trim())) lines.shift()
  return lines
}

function renderFace(bones) {
  const e = bones.eye
  const faces = {
    duck: `(${e}>`, goose: `(${e}>`, blob: `(${e}${e})`, cat: `=${e}ω${e}=`,
    dragon: `<${e}~${e}>`, octopus: `~(${e}${e})~`, owl: `(${e})(${e})`,
    penguin: `(${e}>)`, turtle: `[${e}_${e}]`, snail: `${e}(@)`,
    ghost: `/${e}${e}\\`, axolotl: `}${e}.${e}{`, capybara: `(${e}oo${e})`,
    cactus: `|${e}  ${e}|`, robot: `[${e}${e}]`, rabbit: `(${e}..${e})`,
    mushroom: `|${e}  ${e}|`, chonk: `(${e}.${e})`,
  }
  return faces[bones.species] || `(${e}${e})`
}

// ─── Stat Bar ────────────────────────────────────────────────────────────────
function statBar(value, width = 20) {
  const filled = Math.round((value / 100) * width)
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

// ─── Name Generation ─────────────────────────────────────────────────────────
const ADJECTIVES = [
  'Tiny','Fluffy','Brave','Sneaky','Cosmic','Dizzy','Fuzzy','Mighty',
  'Wobbly','Crispy','Sparkly','Grumpy','Sleepy','Zippy','Bouncy','Spooky',
  'Jolly','Rusty','Stormy','Lucky','Peppy','Zany','Quirky','Sassy',
]
const NOUNS = [
  'Bean','Nugget','Sprout','Biscuit','Noodle','Pebble','Pickle','Muffin',
  'Waffle','Squish','Pudding','Crumble','Tater','Dumpling','Scraps','Widget',
  'Pixel','Nibble','Scooter','Snickers','Wobbles','Patches','Buttons','Pip',
]

function generateName(rng) {
  return pick(rng, ADJECTIVES) + ' ' + pick(rng, NOUNS)
}

// ─── Animation ───────────────────────────────────────────────────────────────
const IDLE_SEQUENCE = [0, 0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 2, 0, 0, 0]

function animate(bones, name, rarity) {
  const RST = '\x1b[0m'
  const DIM = '\x1b[2m'
  const BOLD = '\x1b[1m'
  const color = RARITY_COLORS[rarity]
  const stars = RARITY_STARS[rarity]
  const shinyTag = bones.shiny ? ` ${BOLD}\x1b[33m✨ SHINY${RST}` : ''

  let tick = 0
  const interval = setInterval(() => {
    const step = IDLE_SEQUENCE[tick % IDLE_SEQUENCE.length]
    let frame
    if (step === -1) {
      // Blink frame: render frame 0 then replace eyes with -
      frame = renderSprite(bones, 0).map(line => line.replaceAll(bones.eye, '-'))
    } else {
      frame = renderSprite(bones, step)
    }

    // Build display
    const lines = []
    lines.push('')
    lines.push(`  ${color}${BOLD}${name}${RST}  ${color}${stars}${RST}${shinyTag}`)
    lines.push(`  ${DIM}${bones.species} · ${rarity}${RST}`)
    lines.push('')
    for (const row of frame) {
      lines.push(`  ${row}`)
    }
    lines.push('')
    lines.push(`  ${DIM}face: ${renderFace(bones)}${RST}`)
    lines.push('')

    // Stats
    for (const stat of STAT_NAMES) {
      const val = bones.stats[stat]
      const label = stat.padEnd(10)
      const bar = statBar(val)
      lines.push(`  ${DIM}${label}${RST} ${bar} ${val}`)
    }
    lines.push('')
    lines.push(`  ${DIM}Press Ctrl+C to exit${RST}`)

    // Clear and redraw
    process.stdout.write('\x1b[2J\x1b[H') // clear screen, cursor to top
    process.stdout.write(lines.join('\n') + '\n')

    tick++
  }, 500)

  process.on('SIGINT', () => {
    clearInterval(interval)
    process.stdout.write('\x1b[2J\x1b[H')
    console.log(`\n  ${renderFace(bones)}  Bye!\n`)
    process.exit(0)
  })
}

// ─── Static Display ──────────────────────────────────────────────────────────
function displayStatic(bones, name, rarity) {
  const RST = '\x1b[0m'
  const DIM = '\x1b[2m'
  const BOLD = '\x1b[1m'
  const color = RARITY_COLORS[rarity]
  const stars = RARITY_STARS[rarity]
  const shinyTag = bones.shiny ? ` ${BOLD}\x1b[33m✨ SHINY${RST}` : ''

  console.log()
  console.log(`  ${color}${BOLD}${name}${RST}  ${color}${stars}${RST}${shinyTag}`)
  console.log(`  ${DIM}${bones.species} · ${rarity}${RST}`)
  console.log()

  const frame = renderSprite(bones, 0)
  for (const row of frame) {
    console.log(`  ${row}`)
  }

  console.log()
  console.log(`  ${DIM}face: ${renderFace(bones)}${RST}`)
  console.log()

  for (const stat of STAT_NAMES) {
    const val = bones.stats[stat]
    const label = stat.padEnd(10)
    console.log(`  ${DIM}${label}${RST} ${statBar(val)} ${val}`)
  }
  console.log()
}

// ─── CLI ─────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2)

// Parse flags
let userId = null
let animated = false
let showHelp = false
let showAll = false

for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '--help' || arg === '-h') showHelp = true
  else if (arg === '--animate' || arg === '-a') animated = true
  else if (arg === '--all') showAll = true
  else if (!arg.startsWith('-')) userId = arg
}

if (showHelp) {
  console.log(`
  claude-buddy — Your terminal companion pet

  Usage:
    claude-buddy [username]           Show your buddy (static)
    claude-buddy [username] --animate Show your buddy (animated)
    claude-buddy --all                Show all 18 species
    claude-buddy --help               Show this help

  Your buddy is deterministically generated from your username.
  Same name always gives the same creature, rarity, eyes, hat, and stats.

  Species (18): duck, goose, blob, cat, dragon, octopus, owl, penguin,
                turtle, snail, ghost, axolotl, capybara, cactus, robot,
                rabbit, mushroom, chonk

  Rarities: common(60%) · uncommon(25%) · rare(10%) · epic(4%) · legendary(1%)
  `)
  process.exit(0)
}

if (showAll) {
  console.log('\n  All 18 species:\n')
  for (const species of SPECIES) {
    const fakeBones = { species, eye: '·', hat: 'none', shiny: false, stats: {}, rarity: 'common' }
    const frame = renderSprite(fakeBones, 0)
    const face = renderFace(fakeBones)
    console.log(`  ${species}  ${face}`)
    for (const row of frame) {
      console.log(`  ${row}`)
    }
    console.log()
  }
  process.exit(0)
}

if (!userId) {
  // Use system username as default
  userId = process.env.USER || process.env.USERNAME || process.env.LOGNAME || 'anon'
}

const bones = rollCompanion(userId)

// Generate a deterministic name from a second hash
const nameRng = mulberry32(hashString(userId + SALT + '-name'))
const name = generateName(nameRng)

if (animated) {
  animate(bones, name, bones.rarity)
} else {
  displayStatic(bones, name, bones.rarity)
}
