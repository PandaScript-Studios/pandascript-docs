---
title: Parties and tournaments
description: Party commands, party matches, and how to run single-elimination tournaments.
sidebar:
  order: 7
---

## Parties

A party is a group of up to 16 players with one leader. Parties last until they are disbanded or everyone leaves. They are not saved over a restart.

`/party` (short: `/p`) with no arguments opens the party menu. Party commands need `pandaduels.party`.

| Command | Who | What it does |
|---|---|---|
| `/party create` | Anyone | Creates a party with you as leader. |
| `/party invite <player>` | Leader | Invites a player. Creates a party first if you aren't in one. The invite lasts 60 seconds. |
| `/party accept <leader>` | Invited player | Joins the party. The invite message has a clickable **[Join]**. Also `/party join <leader>`. |
| `/party leave` | Member | Leaves the party. |
| `/party kick <player>` | Leader | Removes a member. |
| `/party promote <player>` | Leader | Makes another member the leader. Also `/party leader <player>`. |
| `/party disband` | Leader | Ends the party. |
| `/party info` | Member | Lists the leader and members. Also `/party list`. |
| `/party chat <message>` | Member | Sends a message to the party only. Also `/party c <message>`. |
| `/party duel <leader> [kit]` | Leader | Asks another party for a party duel. Without a kit, a menu asks. |
| `/party accept-duel <leader>` | Leader | Accepts a party duel. The request has a clickable **[Accept]**. |
| `/party ffa [kit]` | Leader | Starts a free for all inside your party. |
| `/party split [kit]` | Leader | Splits your party into two teams and starts a match. |

When the leader leaves, the member who has been in the party longest becomes leader. When anyone joins, leaves, is kicked or is promoted, the party leaves any queue it was in.

### Party matches

All party matches are unranked and count for stats. Every member must be free: not in a match, queue, spectating or editing a kit.

| Match | How to start | Teams |
|---|---|---|
| Party duel | `/party duel <leader> [kit]`, the other leader accepts | Your whole party against theirs. Parties can be different sizes. |
| Free for all | `/party ffa [kit]` | Everyone against everyone. One round, using all of the arena's spawns. |
| Split | `/party split [kit]` | The party is shuffled into two teams. With an odd number of players, the first team gets one more. |
| 2v2 queue | `/queue <kit> [ranked]` by the leader of a party of exactly 2 | Your party against another party of 2. See [Queues and ranked](/pandaduels/queues-and-ranked/#queueing-as-a-party). |

Free for all and split need at least 2 players in the party. A party duel request expires after `requests.expire-seconds` (30).

For bigger party matches, give arenas several spawns per team. See [Add spawns](/pandaduels/arenas/#add-spawns).

## Tournaments

A tournament is a single-elimination bracket for one kit. Entries are solo players or, for team tournaments, whole parties. One tournament can run at a time.

### Start a tournament

```
/pd tournament start <kit> [team size] [signup seconds]
```

| Argument | Default | Meaning |
|---|---|---|
| `kit` | | The kit every game uses. |
| `team size` | `1` | Players per entry. `1` is solo, `2` is 2v2, and so on. |
| `signup seconds` | `tournament.signup-seconds` (60) | How long signups stay open. |

Everyone online sees an announcement with a clickable **[Join]**.

### Join

| Command | What it does |
|---|---|
| `/tournament` or `/tournament join` | Joins the tournament. |
| `/tournament leave` | Leaves. During signups you are removed; once it has started, your entry is out. |
| `/tournament info` | Shows the kit, team size, state, entries and round. |

`/tourney` is short for `/tournament`. During signups, `/leave` also takes you out.

For a team tournament, the leader of a party with exactly the team size joins, and the whole party enters as one entry.

### How it runs

1. When signups close, the tournament needs at least `tournament.min-entries` (4) entries. With fewer, it is cancelled.
2. Entries are shuffled into a bracket. With an odd number of entries, someone gets a bye and goes through.
3. All games of a round start at once. If there aren't enough free arenas, games wait for one.
4. Three seconds after the last game of a round ends, the next round starts.
5. The last entry left wins. Everyone online sees the result, and `tournament.winner-commands` run from the console for every member of the winning entry.

Rules during a tournament:

- An entry whose players are offline or busy when its game starts loses that game.
- Leaving the server or the tournament puts your entry out.
- A game that ends in a draw is decided by a coin flip.
- Players in a running tournament can't queue or send duels between their games.
- Tournament games are unranked and count for stats.

### Staff commands

| Command | What it does |
|---|---|
| `/pd tournament status` | Shows the current tournament. Same as `/pd tournament`. |
| `/pd tournament cancel` | Cancels the tournament. |

Stopping the server ends a running tournament.

### Winner rewards

```yaml title="config.yml"
tournament:
  winner-commands:
    - "give {player} diamond 5"
    - "say {player} won the {kit} tournament"
```

`{player}` is each winning member's name and `{kit}` is the kit's id.
