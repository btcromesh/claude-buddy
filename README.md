# claude-buddy

A zero-dependency CLI that generates a deterministic ASCII companion pet from your username. Same name, same creature, every time. 18 species, 5 rarities, animated idle loops, stat rolls, and a 1% shiny chance.

## Install & Run

```bash
npx claude-buddy yourname
```

Or install globally:

```bash
npm i -g claude-buddy
claude-buddy yourname
```

## Usage

```bash
claude-buddy              # Uses your system username
claude-buddy rnir0        # Specific username → deterministic creature
claude-buddy rnir0 -a     # Animated (500ms tick, blink, fidget)
claude-buddy --all        # Gallery of all 18 species
claude-buddy --help       # Help
```

## Example

```
  Peppy Wobbles  ★★★
  snail · rare

     \^^^/
   ✦    .--.
    \  ( @ )
     \_`--´
    ~~~~~~~

  face: ✦(@)

  DEBUGGING  ███░░░░░░░░░░░░░░░░░ 16
  PATIENCE   ████████████░░░░░░░░ 61
  CHAOS      ███████████████████░ 95
  WISDOM     ████████░░░░░░░░░░░░ 38
  SNARK      ██████████░░░░░░░░░░ 49
```

## Features

- **18 species**: duck, goose, blob, cat, dragon, octopus, owl, penguin, turtle, snail, ghost, axolotl, capybara, cactus, robot, rabbit, mushroom, chonk
- **5 rarities**: common (60%) · uncommon (25%) · rare (10%) · epic (4%) · legendary (1%)
- **8 hats**: crown, tophat, propeller, halo, wizard, beanie, tinyduck (common = no hat)
- **5 stats**: DEBUGGING, PATIENCE, CHAOS, WISDOM, SNARK — with peak/dump stat distribution
- **1% shiny** chance ✨
- **Animated mode**: idle fidget sequence with blink frames
- **Deterministic**: seeded PRNG from username — same input always produces the same buddy
- **Zero dependencies**, single file, runs on any Node.js

## How It Works

Your username is hashed with a salt and fed into a Mulberry32 PRNG. That seeded RNG deterministically picks species, eyes, hat, rarity, shiny status, and stat distribution. Bones are never stored — regenerated fresh every time, so the same username always yields the exact same creature.

## License

MIT
