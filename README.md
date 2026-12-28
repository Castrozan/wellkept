# Wellkept

Keeps what you said and what you agreed to when a coding agent's context is compacted.

An agent that compacts its context forgets, and does not get it back. If you answered "yes, do it", the summary may keep
the "yes" and lose the plan. Wellkept copies both from the transcript and puts them back, without calling a model.

It is the sister of [Wellput](https://github.com/Castrozan/wellput), which keeps replies short enough to restore whole.

## What it does

| # | When | What happens |
| --- | --- | --- |
| 1 | After every turn | Your messages and the replies around them are saved to `~/.local/state/wellkept/SESSION.md` |
| 2 | After a compaction | Your messages return to the agent, opening and latest first, up to 6,500 characters |
| 3 | After a compaction | Replies you answered in 120 characters or less return with your answer, up to 30,000 characters |
| 4 | From the eighth compaction | With `--launch`, the agent is told to hand its work to a fresh session |
| 5 | In the status bar | A level, `sharp`, `ok`, `fading` or `dumb`, from tokens, compactions and repeated reads |

## Harnesses

| # | Harness | How it connects | Good to know |
| --- | --- | --- | --- |
| 1 | Claude Code | `hooks/hooks.json` | A hook carries 10,000 characters, so proposals get 9,000 |
| 2 | Codex | `hooks/codex.json` | Codex already keeps your messages, not the replies |
| 3 | Grok Build | `hold` on `PostCompact`, `deliver` on `PostToolUse` | The text arrives with the next tool result |
| 4 | OpenCode | `adapters/opencode.mjs` | The text arrives before the next model call |
| 5 | Pi | `adapters/pi.mjs` | The text arrives before the next model call |

Requires Node.js 22 or later. `bin/wellkept.mjs --help` lists the commands.

## What was measured

On past Claude Code sessions of one user, by text matching and not by asking a model:

| # | Still known to the agent | Without | With |
| --- | --- | --- | --- |
| 1 | Facts from the opening prompts, after 8 compactions, 8 sessions | 11% | 85% |
| 2 | Exact details of accepted proposals, at the last compaction, 45 sessions | 27% | 77% |

The 11% comes from a quiz answered by a small model. Whether agents also do better work was not measured, and neither
was any other harness.

## Privacy

Everything stays on your machine. The saved files hold your messages in full and are readable only by your user. Nothing
deletes them.
