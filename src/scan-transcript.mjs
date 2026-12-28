import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { rememberCall } from "./decline-level.mjs";
import { withUserWords } from "./exchanges.mjs";
import { claudeEvents } from "./events/claude.mjs";
import { codexEvents } from "./events/codex.mjs";
import { grokEvents } from "./events/grok.mjs";

const CHUNK_BYTES = 16 * 1024 * 1024;
const NEWLINE = 10;
const EMPTY_STATE = { offset: 0, compactions: 0, recentCalls: [], lastReply: "", exchanges: [] };

const EVENT_READERS = { claude: claudeEvents, codex: codexEvents, grok: grokEvents };

function applyEvent(state, event) {
  if (event.compaction) return { ...state, compactions: state.compactions + 1, recentCalls: [] };
  if (event.reply) return { ...state, lastReply: event.reply };
  if (event.userWords) return withUserWords(state, event.userWords);
  return { ...state, recentCalls: rememberCall(state.recentCalls, event.readKey) };
}

function statePath(transcriptPath) {
  const cacheRoot = process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache");
  const name = transcriptPath.replaceAll(/[^A-Za-z0-9.-]/g, "_").slice(-200);
  return path.join(cacheRoot, "wellkept", `${name}.json`);
}

function loadState(file) {
  try {
    const state = JSON.parse(fs.readFileSync(file, "utf8"));
    return state.exchanges ? state : EMPTY_STATE;
  } catch {
    return EMPTY_STATE;
  }
}

function saveState(file, state) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}`;
  fs.writeFileSync(temporary, JSON.stringify(state), { mode: 0o600 });
  fs.renameSync(temporary, file);
}

function* completeLineBlocks(descriptor, start, end) {
  let offset = start;
  let chunkBytes = CHUNK_BYTES;
  while (offset < end) {
    const chunk = Buffer.alloc(Math.min(chunkBytes, end - offset));
    const bytesRead = fs.readSync(descriptor, chunk, 0, chunk.length, offset);
    const blockBytes = chunk.subarray(0, bytesRead).lastIndexOf(NEWLINE) + 1;
    if (blockBytes === 0 && offset + bytesRead >= end) return;
    if (blockBytes === 0) {
      chunkBytes *= 2;
      continue;
    }
    offset += blockBytes;
    yield { lines: chunk.toString("utf8", 0, blockBytes - 1).split("\n"), offset };
  }
}

export function scanTranscript(harness, transcriptPath) {
  const cacheFile = statePath(transcriptPath);
  const size = fs.statSync(transcriptPath).size;
  const saved = loadState(cacheFile);
  let state = saved.offset > size ? EMPTY_STATE : saved;
  const descriptor = fs.openSync(transcriptPath, "r");
  try {
    for (const block of completeLineBlocks(descriptor, state.offset, size)) {
      state = block.lines.flatMap(EVENT_READERS[harness]).reduce(applyEvent, state);
      state = { ...state, offset: block.offset };
      saveState(cacheFile, state);
    }
  } finally {
    fs.closeSync(descriptor);
  }
  return state;
}
