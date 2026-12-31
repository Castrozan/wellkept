import fs from "node:fs";
import { stateFile, writePrivately } from "./saved-conversation.mjs";
import { restoreFailed } from "./unfinished-restore.mjs";

const FADING_COMPACTIONS = 5;
export const WARNING_COMPACTIONS = 7;
export const HANDOFF_COMPACTIONS = 9;

const LEVELS = [
  { from: WARNING_COMPACTIONS, name: "dumb", color: "red" },
  { from: FADING_COMPACTIONS, name: "fading", color: "yellow" },
  { from: 1, name: "ok", color: "cyan" },
  { from: 0, name: "sharp", color: "green" },
];

const ANSI = { green: "32", cyan: "36", yellow: "33", red: "31", "dark blue": "97;48;5;18" };

export function recordHandoffOrder(sessionId) {
  writePrivately(stateFile(sessionId, ".handoff"), "");
}

function level(sessionId, compactions) {
  if (compactions >= HANDOFF_COMPACTIONS && fs.existsSync(stateFile(sessionId, ".handoff"))) {
    return { text: " automatic handoff ", color: "dark blue" };
  }
  const { name, color } = LEVELS.find(({ from }) => compactions >= from);
  const count = compactions < HANDOFF_COMPACTIONS ? `${compactions}/${HANDOFF_COMPACTIONS}` : compactions;
  return { text: compactions ? `${name} ${count}` : name, color };
}

export function sessionStatus(sessionId, compactions) {
  const failure = restoreFailed(sessionId) && { text: "wellkept: not restored", color: "red" };
  return [level(sessionId, compactions), failure].filter(Boolean);
}

export function painted({ text, color }) {
  return `\u001b[${ANSI[color]}m${text}\u001b[0m`;
}
