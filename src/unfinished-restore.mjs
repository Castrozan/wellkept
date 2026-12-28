import fs from "node:fs";
import path from "node:path";
import { stateFile, writePrivately } from "./saved-conversation.mjs";

const SECONDS_TO_FINISH = 10;
const MARKER = ".failed";

const now = () => Math.floor(Date.now() / 1000);

export function startRestore(sessionId, part) {
  const marker = stateFile(sessionId, `.${part}${MARKER}`);
  writePrivately(marker, `${now() + SECONDS_TO_FINISH}\n`);
  return () => fs.rmSync(marker, { force: true });
}

function failedFrom(marker) {
  try {
    return Number(fs.readFileSync(marker, "utf8"));
  } catch {
    return Infinity;
  }
}

export function restoreFailed(sessionId) {
  const prefix = stateFile(sessionId, ".");
  const directory = path.dirname(prefix);
  if (!fs.existsSync(directory)) return false;
  return fs
    .readdirSync(directory)
    .filter((name) => name.startsWith(path.basename(prefix)) && name.endsWith(MARKER))
    .some((name) => failedFrom(path.join(directory, name)) <= now());
}
