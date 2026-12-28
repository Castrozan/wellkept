#!/usr/bin/env node
import fs from "node:fs";
import { parseArgs } from "node:util";
import { restoredContext } from "../src/restored-context.mjs";
import { holdText, saveConversation, takeHeldText } from "../src/saved-conversation.mjs";
import { countCompactions, readTranscript } from "../src/read-transcript.mjs";
import { painted, sessionStatus } from "../src/session-level.mjs";
import { startRestore } from "../src/unfinished-restore.mjs";

const HELP = `usage: wellkept COMMAND --harness claude|codex|grok [options]

Each command reads a hook's JSON from stdin.

  save      write the user's messages and the replies around them to ~/.local/state/wellkept/SESSION.md
  restore   save, then print what the agent needs back in its context after a compaction
  hold      save, then keep that text for the next deliver, where a compaction hook cannot reach the model
  deliver   print the held text once
  status    print the session's level for a status bar

options:
  --parts words,proposals   words: the user's messages. proposals: the replies the user answered briefly
  --budget CHARACTERS       size of each part, instead of 6500 for words and 30000 for proposals
  --launch COMMAND          from the ninth compaction on, tell the agent to hand off to a session started with this
  --json EVENT              print as the additionalContext of this hook event
`;
const COMPACTIONS_NOT_YET_WRITTEN = { claude: 1, codex: 0, grok: 0 };

function textToRestore({ harness, parts, budget, launch }, sessionId, input) {
  const finishRestore = startRestore(sessionId, parts);
  const conversation = readTranscript(harness, sessionId, input);
  const text = restoredContext({
    sessionId,
    conversation,
    compactions: conversation.compactions + COMPACTIONS_NOT_YET_WRITTEN[harness],
    parts: parts.split(","),
    budget: budget && Number(budget),
    launchCommand: launch,
  });
  finishRestore();
  return text;
}

const COMMANDS = {
  save: (options, sessionId, input) => {
    saveConversation(sessionId, readTranscript(options.harness, sessionId, input));
  },
  restore: textToRestore,
  hold: (options, sessionId, input) => holdText(sessionId, textToRestore(options, sessionId, input)),
  deliver: (_options, sessionId) => takeHeldText(sessionId),
  status: ({ harness }, sessionId, input) =>
    sessionStatus(sessionId, countCompactions(harness, sessionId, input)).map(painted).join(" "),
};

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    harness: { type: "string" },
    parts: { type: "string", default: "words,proposals" },
    budget: { type: "string" },
    launch: { type: "string" },
    json: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});
if (values.help) {
  process.stdout.write(HELP);
  process.exit(0);
}
const command = COMMANDS[positionals[0]];
if (!command || !(values.harness in COMPACTIONS_NOT_YET_WRITTEN)) {
  process.stderr.write(HELP);
  process.exit(2);
}
const input = JSON.parse(fs.readFileSync(0, "utf8"));
const text = command(values, input.session_id ?? input.sessionId, input);
if (text) {
  const wrapped = { hookSpecificOutput: { hookEventName: values.json, additionalContext: text } };
  process.stdout.write(values.json ? JSON.stringify(wrapped) : text);
}
