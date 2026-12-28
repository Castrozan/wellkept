const SPOKEN = /"type":"(UserMessage|AgentMessage|user_message|agent_message)"/;

function spokenEvent({ type, message, item }) {
  const speaker = item?.type ?? type;
  const text = (message ?? (item?.content ?? []).map((part) => part.text ?? "").join("\n")).trim();
  if (!text) return [];
  if (speaker === "UserMessage" || speaker === "user_message") return [{ userWords: text }];
  if (speaker === "AgentMessage" || speaker === "agent_message") return [{ reply: text }];
  return [];
}

export function codexEvents(line) {
  const isCompaction = line.includes('"type":"compacted"');
  if (!isCompaction && !SPOKEN.test(line)) return [];
  const record = JSON.parse(line);
  if (record.type === "compacted") return [{ compaction: true }];
  return record.type === "event_msg" ? spokenEvent(record.payload) : [];
}
