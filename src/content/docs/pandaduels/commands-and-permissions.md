---
title: Commands and permissions
description: Every PandaDuels command and permission, with defaults.
sidebar:
  order: 11
---

`<angle brackets>` are required and `[square brackets]` are optional.

## Player commands

| Command | Aliases | Permission | What it does |
|---|---|---|---|
| `/duel <player> [kit] [rounds] [$bet] [stake]` | | `pandaduels.use` and `pandaduels.duel` | Challenges a player. See [Duels and bets](/pandaduels/duels-and-bets/). |
| `/duel <player> own [stake]` | | `pandaduels.duel`, plus `pandaduels.duel.stake` for `stake` | Own-inventory duel, optionally with a stake. |
| `/duel accept <player>` | | `pandaduels.use` | Accepts a duel. |
| `/duel deny <player>` | | `pandaduels.use` | Refuses a duel. |
| `/duel rematch` | | `pandaduels.use` | Asks your last 1v1 opponent for the same duel again. |
| `/duel toggle` | | `pandaduels.use` | Turns incoming duel requests on or off. |
| `/duel claim` | | `pandaduels.use` | Collects items won in stake duels. |
| `/queue` | `/q` | `pandaduels.queue` | Opens the unranked queue menu. |
| `/queue ranked`, `/queue unranked` | `/q` | `pandaduels.queue` | Opens the ranked or unranked queue menu. |
| `/queue <kit> [ranked]` | `/q` | `pandaduels.queue` | Joins a kit's queue. |
| `/queue leave` | `/q` | `pandaduels.queue` | Leaves the queue. |
| `/leave` | `/forfeit` | `pandaduels.use` | Leaves whatever you are in: forfeits a match, leaves a match waiting for an arena, stops spectating, leaves the queue or leaves the tournament. |
| `/spectate <player>` | `/spec` | `pandaduels.spectate` | Watches a player's match. |
| `/stats [player] [kit]` | | `pandaduels.use` | Your stats in a menu, or a player's stats in chat. |
| `/leaderboard [kit]` | `/lb`, `/top` | `pandaduels.use` | Opens the leaderboards. |
| `/duelhistory [player]` | `/matches` | `pandaduels.use` | A player's last 10 matches. |
| `/kiteditor [kit] [reset]` | `/editkit`, `/layout` | `pandaduels.use` | Arranges a kit's items, or resets your layout. |
| `/tournament [join\|leave\|info]` | `/tourney` | `pandaduels.use` | Joins (the default), leaves or shows the tournament. |
| `/party` | `/p` | `pandaduels.party` | Opens the party menu. |
| `/party create` | `/p` | `pandaduels.party` | Creates a party. |
| `/party invite <player>` | `/p` | `pandaduels.party` | Invites a player. |
| `/party accept <leader>` | `/p join` | `pandaduels.party` | Joins a party you were invited to. |
| `/party leave` | `/p` | `pandaduels.party` | Leaves your party. |
| `/party kick <player>` | `/p` | `pandaduels.party` | Removes a member (leader only). |
| `/party promote <player>` | `/p leader` | `pandaduels.party` | Hands over leadership (leader only). |
| `/party disband` | `/p` | `pandaduels.party` | Ends the party (leader only). |
| `/party info` | `/p list` | `pandaduels.party` | Lists the members. |
| `/party chat <message>` | `/p c` | `pandaduels.party` | Messages your party. |
| `/party duel <leader> [kit]` | `/p` | `pandaduels.party` | Asks another party for a party duel (leader only). |
| `/party accept-duel <leader>` | `/p` | `pandaduels.party` | Accepts a party duel (leader only). |
| `/party ffa [kit]` | `/p` | `pandaduels.party` | Free for all inside your party (leader only). |
| `/party split [kit]` | `/p` | `pandaduels.party` | Two random teams from your party (leader only). |

## Staff commands

Every `/pd` command needs `pandaduels.admin`. `/pandaduels` is the full name of `/pd`. `/pd` on its own shows the version and the list of sub commands.

### Setup

| Command | What it does |
|---|---|
| `/pd setlobby [world x y z [yaw pitch]]` | Sets the lobby to where you stand, or to the given location. |
| `/pd doctor` | Checks the setup and lists problems in plain words. |
| `/pd reload` | Re-reads `config.yml` and `messages.yml`. |

### Arenas

| Command | What it does |
|---|---|
| `/pd arena create <arena>` | Creates an arena. |
| `/pd arena pos1 <arena>` | First corner, where you stand. Includes the block under your feet. |
| `/pd arena pos2 <arena>` | Opposite corner, where you stand. |
| `/pd arena bounds <arena> <world> <x1> <y1> <z1> <x2> <y2> <z2>` | Sets both corners by coordinates. |
| `/pd arena spawn <arena> <team> [world x y z [yaw pitch]]` | Adds a spawn for a team. |
| `/pd arena clearspawns <arena> [team]` | Removes all spawns, or one team's. |
| `/pd arena spectator <arena> [world x y z [yaw pitch]]` | Sets the spectator spawn. |
| `/pd arena kits <arena> <kit...>` | Limits the arena to these kits. `any` allows every kit. |
| `/pd arena enable <arena>` | Turns the arena on, if it is ready. |
| `/pd arena disable <arena>` | Turns the arena off. |
| `/pd arena name <arena> <display name>` | Sets the name players see. |
| `/pd arena info <arena>` | Shows the arena and anything wrong with it. |
| `/pd arena list` | Lists arenas with their state. |
| `/pd arena tp <arena>` | Teleports you to the arena's first spawn. |
| `/pd arena delete <arena>` | Deletes the arena. |

See [Arenas](/pandaduels/arenas/).

### Kits

| Command | What it does |
|---|---|
| `/pd kit create <kit>` | Creates a kit from your inventory. |
| `/pd kit save <kit>` | Replaces the kit's items with your inventory. |
| `/pd kit load <kit>` | Puts the kit into your inventory, replacing what you have. |
| `/pd kit delete <kit>` | Deletes the kit. |
| `/pd kit list` | Lists kits. |
| `/pd kit info <kit>` | Shows rules and settings. |
| `/pd kit icon <kit>` | Sets the icon to the item in your hand. |
| `/pd kit name <kit> <display name>` | Sets the name players see. |
| `/pd kit rule <kit> [rule] [on\|off]` | Lists rules, or turns one on or off. |
| `/pd kit setting <kit> <setting> <value>` | Changes a number setting. |
| `/pd kit ranked <kit> [on\|off]` | Turns the ranked queue on or off. |
| `/pd kit enable <kit>`, `/pd kit disable <kit>` | Turns the kit on or off. |
| `/pd kit effects <kit>` | Saves your current potion effects to the kit. |
| `/pd goldenhead [amount]` | Gives you golden heads, up to 64. |

See [Kits](/pandaduels/kits/).

### Matches, players and events

| Command | What it does |
|---|---|
| `/pd matches` | Lists running matches: id, kit, arena, phase, round and players. |
| `/pd end <player>` | Ends that player's match with no result. Bets are refunded and stats are not counted. |
| `/pd resetstats <player>` | Deletes all of a player's stats. Use it while they are offline. |
| `/pd season reset [confirm]` | Without `confirm`, explains the season reset. With `confirm`, runs it. |
| `/pd tournament start <kit> [team size] [signup seconds]` | Starts a tournament. |
| `/pd tournament cancel` | Cancels the tournament. |
| `/pd tournament status` | Shows the tournament. Same as `/pd tournament`. |
| `/pd escrow` | Lists bets that were interrupted mid-payment. |
| `/pd escrow resolve <id> <note>` | Marks an interrupted bet as handled. |

`/pd viewinv <match> <player>` is what the **[Inventory]** button in the end-of-match summary runs. Any player can use it, and you don't need to type it.

## Permissions

| Permission | Default | What it allows |
|---|---|---|
| `pandaduels.use` | everyone | `/duel` (accept, deny, rematch, toggle, claim), `/leave`, `/stats`, `/leaderboard`, `/duelhistory`, `/kiteditor`, `/tournament`. |
| `pandaduels.duel` | everyone | Sending duel requests. |
| `pandaduels.duel.stake` | everyone | Stake duels, where the loser's items go to the winner. |
| `pandaduels.queue` | everyone | `/queue`. |
| `pandaduels.party` | everyone | `/party`. |
| `pandaduels.spectate` | everyone | `/spectate`. |
| `pandaduels.bypass.requests` | op | Sending duel requests to players who turned them off. |
| `pandaduels.bypass.commands` | op | Using any command during a match. |
| `pandaduels.admin` | op | Every `/pd` command, creating queue signs, editing arenas outside matches, moving lobby items, and teleporting into or opening containers in arenas that are in use. |

:::note
Queue signs and the queue menus opened from lobby items don't check `pandaduels.queue`. To stop a group from queueing, also keep them away from those signs and items.
:::
