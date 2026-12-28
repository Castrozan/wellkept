<div align="center">

<img src="assets/logo.svg" width="96" height="96" alt="Wellkept logo: a mint W on a navy bookmark, holding a gold dot">

# Wellkept

**Contexts get compacted. Agreements don't.**

[![License: MIT](https://img.shields.io/badge/license-MIT-6de2c7)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-e6b76a)](#install)

**English** · [Português (Brasil)](README.pt-BR.md)

</div>

Wellkept keeps what you said, and what you agreed to, when a coding agent's context is compacted.

An agent that compacts its context forgets, and does not get it back. If you answered "yes, do it", the summary may keep
the "yes" and lose the plan. Wellkept copies both from the transcript and puts them back, without calling a model.

![Claude Code session: a plan is accepted, the context is compacted, and Wellkept puts the plan and the answer back](https://raw.githubusercontent.com/Castrozan/wellkept/9932c7be300893a4b3d6ea9b25cda937871fefb6/wellkept-demo.gif)

A real Claude Code session, shortened and redrawn. The highlighted block goes to the agent and is not normally shown.

[Watch the narrated film](https://github.com/Castrozan/wellkept/releases/download/v0.1.0/wellkept-film.mp4) (41 seconds)

## Install

Requires Node.js 22 or later as `node`. There is nothing else to install.

### Claude Code

```text
/plugin marketplace add Castrozan/wellkept
/plugin install wellkept@wellkept
```

### Codex

```sh
codex plugin marketplace add Castrozan/wellkept
codex plugin add wellkept@wellkept
```

Review and trust the hooks when prompted, then start a new session. For OpenCode, Pi and Grok Build, see
[Harnesses](#harnesses).

## How it works

```mermaid
flowchart LR
    turn["After every turn<br/>Save both sides"] --> file["SESSION.md<br/>On your machine"]
    file --> compact{"Context<br/>compacted?"}
    compact -->|No| turn
    compact -->|Yes| words["What you said"]
    compact -->|Yes| agreed["What you said yes to"]
    words --> agent["Back in the agent's context"]
    agreed --> agent
    classDef hook fill:#102b3f,color:#f0f7f5,stroke:#6de2c7
    classDef user fill:#6de2c7,color:#102b3f,stroke:#102b3f
    classDef reply fill:#e6b76a,color:#102b3f,stroke:#102b3f
    class turn,file,compact,agent hook
    class words user
    class agreed reply
```

| # | When | What happens |
| --- | --- | --- |
| 1 | After every turn | Your messages and the replies around them are saved to `~/.local/state/wellkept/SESSION.md` |
| 2 | After a compaction | Your messages return to the agent, opening and latest first, up to 6,500 characters |
| 3 | After a compaction | Replies you answered in 120 characters or less return with your answer, up to 30,000 characters |
| 4 | From the eighth compaction | With `--launch`, the agent is told to hand its work to a fresh session |
| 5 | In the status bar | A level, `sharp`, `ok`, `fading` or `dumb`, from tokens, compactions and repeated reads |

Rows 4 and 5 are off until you wire them: add `--launch COMMAND` to the restore hook, or run `src/status-segment.mjs`
from your status line.

## Harnesses

| # | Harness | How it connects | Good to know |
| --- | --- | --- | --- |
| 1 | Claude Code | The plugin above | A hook carries 10,000 characters, so proposals get 9,000 |
| 2 | Codex | The plugin above | Codex already keeps your messages, not the replies |
| 3 | Grok Build | `hold` on `PostCompact`, `deliver` on `PostToolUse` | The text arrives with the next tool result |
| 4 | OpenCode | `adapters/opencode.mjs` | The text arrives before the next model call |
| 5 | Pi | `adapters/pi.mjs` | The text arrives before the next model call |

For OpenCode and Pi, clone this repository and add one file to the harness's plugin or extension folder:

```js
export { default } from "/path/to/wellkept/adapters/opencode.mjs";
```

`bin/wellkept.mjs --help` lists the commands behind every hook. The plugin also carries one skill, `deep-work`, which
keeps the state of long work on disk.

Claude Code was checked from install to restored text in a live session. In Codex the install was checked, and the hook
against a past transcript. Messages sent through `claude -p` are not saved, because the transcript does not mark them as
yours.

## What was measured

On past Claude Code sessions of one user, by text matching and not by asking a model:

| # | Still known to the agent | Without | With |
| --- | --- | --- | --- |
| 1 | Facts from the opening prompts, after 8 compactions, 8 sessions | 11% | 85% |
| 2 | Exact details of accepted proposals, at the last compaction, 45 sessions | 27% | 77% |

The 11% comes from a quiz answered by a small model. Whether agents also do better work was not measured, and neither
was any other harness.

## Privacy

Wellkept has no server and sends nothing anywhere: the text only returns to the agent you were already talking to. The
saved files hold your messages in full, are readable only by your user, and are never deleted for you.

## Its sister

[Wellput](https://github.com/Castrozan/wellput) keeps replies short and clear. Wellkept keeps what was agreed in them.

## License

Wellkept is [MIT licensed](LICENSE).
