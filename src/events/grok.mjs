const KINDS = /"sessionUpdate":"(compaction_checkpoint|user_message_chunk|agent_message_chunk)"/;

export function grokEvents(line) {
  if (!KINDS.test(line)) return [];
  const update = JSON.parse(line).params?.update;
  if (update?.sessionUpdate === "compaction_checkpoint") return [{ compaction: true }];
  const text = update?.content?.text?.trim();
  if (!text) return [];
  if (update.sessionUpdate === "user_message_chunk") return [{ userWords: text }];
  return update.sessionUpdate === "agent_message_chunk" ? [{ reply: text }] : [];
}
