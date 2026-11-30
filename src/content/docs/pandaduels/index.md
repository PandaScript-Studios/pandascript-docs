---
title: PandaDuels
description: A free, open-source duels and practice plugin for Paper and Folia.
sidebar:
  label: Overview
  order: 1
---

PandaDuels adds duels and practice PvP to a Paper or Folia server. Players queue for a kit, get matched, fight in an arena that puts itself back afterwards, and earn stats, Elo and leaderboard spots. Everything runs from one plugin jar with no required dependencies.

PandaDuels is free and open source under the MIT licence.

- Source code: [github.com/PandaScript-Studios/PandaDuels](https://github.com/PandaScript-Studios/PandaDuels)
- Downloads: [modrinth.com/plugin/pandaduels](https://modrinth.com/plugin/pandaduels)

## Requirements

| What | Version |
|---|---|
| Server | Paper or Folia |
| Minecraft | 1.20.6 up to 26.x (one jar for all of them) |
| Java | 21 or newer |

PandaDuels is tested on Paper and Folia 1.21.11.

### Optional plugins

| Plugin | What it adds |
|---|---|
| [Vault](https://www.spigotmc.org/resources/vault.34315/) plus an economy plugin | Money bets on duels. Without it, betting is off. |
| [PlaceholderAPI](https://www.spigotmc.org/resources/placeholderapi.6245/) | `%pandaduels_...%` placeholders for scoreboards, tab lists and holograms. |

Storage works out of the box with SQLite. You can switch to MySQL or MariaDB in `config.yml`.

## Features

- **Arenas that reset themselves.** Every block changed during a match is recorded and put back after each round and each match. If the server crashes mid-match, the arena is repaired at the next start.
- **Kits with rules.** Save a kit from your inventory, then switch on rules such as sumo, boxing, build, spleef, TNT run, combo, no hunger or pearl cooldown. Each kit has number settings for rounds, time limit, hit goal, build height, max health and countdown.
- **Unranked and ranked queues** for every kit, for solo players and parties of two.
- **Elo** with placement matches, divisions, seasons, a widening Elo range, an optional ping limit, a same-address block and a daily limit on Elo from the same opponent.
- **Direct duels** with first-to-N rounds and money bets held in escrow.
- **Own-inventory duels**, with an optional stake where the loser's items go to the winner.
- **Parties** with party-versus-party duels, free for all, and split teams.
- **Tournaments**: single elimination, solo or in teams.
- **Spectating**, **stats**, **leaderboards**, **match history** and an end-of-match summary with a view of each player's final inventory.
- **Kit layout editor** so players can arrange a kit's items their own way.
- **Lobby hotbar items**, **queue signs** and a settings menu.
- **Reconnect window and combat-log handling.** Player items are saved before a match and given back even after a crash.
- **Every message** is in `messages.yml`, written in MiniMessage.
- **PlaceholderAPI placeholders** and a small **developer API** with events.

## Where to start

1. [Installation](/pandaduels/installation/): install the plugin and set up your first lobby, arena and kit.
2. [Arenas](/pandaduels/arenas/) and [Kits](/pandaduels/kits/): the details of each.
3. [Configuration](/pandaduels/configuration/): every setting in `config.yml` and `messages.yml`.
4. [Commands and permissions](/pandaduels/commands-and-permissions/): the full reference.
5. [Troubleshooting](/pandaduels/troubleshooting/): when something doesn't work.
