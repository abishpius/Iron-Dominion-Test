# Iron & Dominion

**[Play the game in your browser](https://abishpius.github.io/Iron-Dominion-Test/)** · **[Game guide](Game_Guide.md)** · **[Support the game on Ko-fi](https://ko-fi.com/abishpius)**

An open-world medieval action RPG and army conquest game inspired by classic Flash strategy RPGs, built with **React**, **TypeScript**, **Phaser 4**, **Vite**, **IndexedDB**, and synthesized local **Web Audio**.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Run automated system tests:

```bash
npm test
```

## Publishing

Every push to `main` runs the tests, builds the game and publishes it to GitHub Pages (`.github/workflows/pages.yml`). In the repository settings, set **Pages > Source** to **GitHub Actions**.

## Controls (Real-Time Combat)

| Input | Action |
|---|---|
| `WASD` / `Arrow Keys` | Move hero |
| `Space` / Left Click | Attack (mouse-aimed for ranged weapons) |
| `Shift` | Swap primary / secondary weapon sets |
| `Q` (hold) | Block with shield or weapon |
| `E` | Dodge roll |
| `R` | Mount / dismount |
| `1` – `6` | Cast assigned combat abilities |
| `Z` / `X` | Drink Health Potion / Spirit Elixir |
| `C` | Use Antidote |
| `Escape` | Pause battle |

### On Phones and Tablets

Hold the phone sideways. Move with your left thumb, and use the buttons on the right to attack, block, dodge and cast abilities. Shots aim at the nearest enemy. **Orders** commands your army, and tapping the map travels there.

To play in full screen and offline, open the browser menu and choose **Add to Home Screen**.

## Campaign Time

A day passes after 10 seconds of travel on the world map. Each battle takes half a day, and resting at a tavern skips to the next morning. A new day brings taxes from your settlements and may bring back defeated armies. Resting several times in a row only earns taxes the first time.

## Settlements and Recruiting

- **Barracks** only recruit for you in your starting settlement and in settlements you have conquered. Free settlements and outlaw camps have no barracks.
- **Taverns** let you hire one of each mercenary per day across all towns, at double price in another kingdom.
- **Entry fees:** your own kingdom, conquered settlements, free settlements and outlaw camps are free to visit. Another kingdom charges 40g (1★) to 600g (6★) for the day.
- **War:** conquering any settlement of another kingdom puts you at war with all of it. Its remaining settlements can only be assaulted, not visited.

## Architecture

- **`src/data/`**: Data-driven definitions for 6 playable civilizations, 12 hero archetypes, 62 military units & 6 legendary champions, 110+ weapons/armor/mounts/accessories, 10 runes, 6 interconnected skill trees (37 skills), 44 conquerable settlements, and 18 handcrafted multi-stage faction quest chains + repeatable quest generator.
- **`src/game/systems/`**: Pure simulation modules (`CombatSystem`, `CharacterSystem`, `ProgressionSystem`, `EquipmentSystem`, `ArmySystem`, `EconomySystem`, `LootSystem`, `QuestSystem`, `ConquestSystem`, `FactionSystem`, `WorldEventSystem`, `AlliedAI`, `EnemyAI`).
- **`src/game/scenes/`**: Phaser 4 scenes (`WorldMapScene`, `TownScene`, `BattleScene`, `SiegeScene`, `ArenaScene`) using layered animated sprites (`SpriteRenderer.ts`), spatial hash target queries (`SpatialGrid.ts`), and object-pooled projectiles (`Projectile.ts`).
- **`src/game/audio/SoundEngine.ts`**: Offline synthesized Web Audio FX (no external audio required).
- **`src/game/audio/music/`**: Synthesized soundtrack with a theme for each kingdom, chosen by the hero's position on the map. Songs are written as notes and chords in `songs.ts`.
- **`src/persistence/`**: IndexedDB multi-slot save/load manager with JSON export/import and `localStorage` preferences.
- **`src/components/`**: Parchment, timber, and brass UI panels (`TitleScreen`, `CharacterCreation`, `GameHUD`, `TownPanel`, `BattleHUD`, `CharacterPanel`, `InventoryPanel`, `SkillsPanel`, `ArmyPanel`, `QuestsPanel`, `KingdomPanel`, `SettingsPanel`, `DebugSandboxPanel`, `SaveLoadModal`, `BattleResultsModal`, `EncounterModal`, `PreBattleModal`).

## Damage Model

```text
Raw = (weaponDamage + attributeBonus + proficiencyBonus) * abilityMultiplier
EffectiveArmor = defenderArmor * (1 - armorPen)
Mitigation = EffectiveArmor / (EffectiveArmor + 100)
Final = Raw * (1 - Mitigation) * critModifier * situationalModifier * globalMultiplier
```

Anti-cavalry spears/polearms deal +45% vs mounted targets; axes/great axes deal +22% vs shielded foes; a successful block reduces damage depending on what you block with:

| Blocking with | vs. one-handed weapons and projectiles | vs. two-handed weapons |
|---|---|---|
| Shield | 65% | 50% |
| Two-handed melee weapon | 50% | 25% |
| One-handed or ranged weapon, no shield | 35% | 15% |

Shields are stowed, and give no bonuses, while a two-handed weapon, bow, or crossbow is in hand.

## Debug & Sandbox Mode

Enable **Debug & Sandbox Panel** in **Settings** (or launch **Battle Sandbox** straight from the Title Screen) to test gold, infinite gold, free purchases, level/stat overrides, item/rune spawning, troop recruitment, instant conquest, and 7 battle sandbox presets.
