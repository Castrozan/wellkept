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

![Claude Code session: a plan is accepted, the context is compacted, and Wellkept puts the plan and the answer back](https://raw.githubusercontent.com/Castrozan/wellkept/ec1dd53f08fdcc18eb34df2951134b01bd00d803/wellkept-demo.gif)

A recorded Claude Code session. Waits are shortened, account notices are hidden and the gold box is added.

[Watch the narrated film](https://github.com/user-attachments/assets/a88b15d7-7c35-4272-98cb-22b4e6e87a97)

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

Review and trust the hooks when prompted, then start a new session.

### OpenCode and Pi

Clone this repository, then add one file to your agent's plugin or extension folder:

```js
export { default } from "/path/to/wellkept/adapters/opencode.mjs";
```

For Pi, end the path with `adapters/pi.mjs`.

### Grok Build

There is no plugin for it. `bin/wellkept.mjs --help` lists the commands to run from your own hooks.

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
| 1 | After every turn | Your messages and the replies around them are saved to a file on your machine |
| 2 | After a compaction | Your messages go back to the agent |
| 3 | After a compaction | So do the replies you answered briefly, such as a plan you met with "yes" |

In a long session the opening and latest messages come back first, and the agent is told where to find the rest. Scripted
runs with `claude -p` are not covered.

The plugin also brings `deep-work`, a skill that keeps the state of long work on disk.

## What was measured

On past Claude Code sessions of one user, by text matching and not by asking a model:

| # | Still known to the agent | Without | With |
| --- | --- | --- | --- |
| 1 | Facts from the opening prompts, after 8 compactions, 8 sessions | 11% | 85% |
| 2 | Exact details of accepted proposals, at the last compaction, 45 sessions | 27% | 77% |

The 11% comes from a quiz answered by a small model. Whether agents also do better work was not measured. Only Claude Code
was tested in a live session.

## Privacy

Wellkept has no server and sends nothing anywhere: the text only returns to the agent you were already talking to. The
saved files hold your messages in full, are readable only by your user, and are never deleted for you.

## Its sister

[Wellput](https://github.com/Castrozan/wellput) keeps replies short and clear. Wellkept keeps what was agreed in them.

## License

Wellkept is [MIT licensed](LICENSE).
