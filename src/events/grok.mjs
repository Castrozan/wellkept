const KINDS = /"sessionUpdate":"(compaction_checkpoint|tool_call|user_message_chunk|agent_message_chunk)"/;

export function grokEvents(line) {
  if (!KINDS.test(line)) return [];
  const update = JSON.parse(line).params?.update;
  const text = update?.content?.text?.trim();
  switch (update?.sessionUpdate) {
    case "compaction_checkpoint":
      return [{ compaction: true }];
    case "tool_call":
      return [{ readKey: update.kind === "read" ? JSON.stringify(update.rawInput) : "" }];
    case "user_message_chunk":
      return text ? [{ userWords: text }] : [];
    case "agent_message_chunk":
      return text ? [{ reply: text }] : [];
    default:
      return [];
  }
}
