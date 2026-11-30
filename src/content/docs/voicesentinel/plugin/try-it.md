---
title: "Try it"
description: "You can hear VoiceSentinel work on the public demo server, try.pandascript.dev."
sidebar:
  order: 18
---

You can hear VoiceSentinel work on the public demo server, `try.pandascript.dev`.

1. Install Simple Voice Chat.
2. Join `try.pandascript.dev`.
3. Say a test word in a sentence.

| Word | Tier | What happens |
|------|------|--------------|
| `banana` | severe | You are muted for 1 minute. |
| `pineapple` | moderate | First time: a warning. Second time: muted for 1 minute. |
| `potato` | mild | First time: staff are alerted. Second: a warning. Third: muted for 1 minute. |

These words work on that server only. They are not in the default word list. Strikes reset after 3 minutes.

The demo runs [On-Server Mode](/voicesentinel/plugin/on-server-mode/) with live detection, so a mute word is caught while you are still talking. See [Moderation and escalation](/voicesentinel/plugin/moderation-and-escalation/) for how the steps work.
