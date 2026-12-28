import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function stateFile(sessionId, suffix) {
  const stateRoot = process.env.XDG_STATE_HOME || path.join(os.homedir(), ".local/state");
  return path.join(stateRoot, "wellkept", `${sessionId.replaceAll(/[^A-Za-z0-9_-]/g, "_")}${suffix}`);
}

export function writePrivately(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const temporary = `${file}.${process.pid}`;
  fs.writeFileSync(temporary, text, { mode: 0o600 });
  fs.renameSync(temporary, file);
}

export function saveConversation(sessionId, { exchanges, lastReply }) {
  const file = stateFile(sessionId, ".md");
  if (!exchanges.length) return file;
  const turns = exchanges.flatMap(({ words, reply }) => [reply && `## Agent\n\n${reply}\n`, `## User\n\n${words}\n`]);
  const closing = lastReply && `## Agent\n\n${lastReply}\n`;
  writePrivately(file, [...turns, closing].filter(Boolean).join("\n"));
  return file;
}

export function holdText(sessionId, text) {
  writePrivately(stateFile(sessionId, ".held"), text);
}

export function takeHeldText(sessionId) {
  const file = stateFile(sessionId, ".held");
  if (!fs.existsSync(file)) return "";
  const text = fs.readFileSync(file, "utf8");
  fs.rmSync(file);
  return text;
}

export function loadSeen(sessionId) {
  const file = stateFile(sessionId, ".json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : { messages: [] };
}

export function saveSeen(sessionId, seen) {
  writePrivately(stateFile(sessionId, ".json"), JSON.stringify(seen));
}

export function saveCompactions(sessionId, compactions) {
  writePrivately(stateFile(sessionId, ".compactions"), `${compactions}\n`);
}

export function savedCompactions(sessionId) {
  const file = stateFile(sessionId, ".compactions");
  return fs.existsSync(file) ? Number(fs.readFileSync(file, "utf8")) : 0;
}
