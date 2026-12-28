import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scanTranscript } from "./scan-transcript.mjs";

function grokTranscript(sessionId) {
  const sessions = path.join(process.env.GROK_HOME || path.join(os.homedir(), ".grok"), "sessions");
  return fs
    .readdirSync(sessions)
    .map((project) => path.join(sessions, project, sessionId, "updates.jsonl"))
    .find((file) => fs.existsSync(file));
}

function transcriptFile(harness, sessionId, input) {
  return input.transcript_path ?? (harness === "grok" ? grokTranscript(sessionId) : undefined);
}

export function readTranscript(harness, sessionId, input) {
  const file = transcriptFile(harness, sessionId, input);
  if (!file) throw new Error(`no transcript found for ${harness} session ${sessionId}`);
  return scanTranscript(harness, file);
}

export function countCompactions(harness, sessionId, input) {
  const file = transcriptFile(harness, sessionId, input);
  return file && fs.existsSync(file) ? scanTranscript(harness, file).compactions : 0;
}
