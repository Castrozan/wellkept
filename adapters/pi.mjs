import { conversationFrom } from "../src/exchanges.mjs";
import { restoredContext } from "../src/restored-context.mjs";
import { saveConversation } from "../src/saved-conversation.mjs";

function spoken({ type, message }) {
  if (type !== "message" || !["user", "assistant"].includes(message?.role)) return [];
  const { role, content } = message;
  if (typeof content === "string") return [{ role, text: content }];
  const text = (content ?? [])
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
  return [{ role, text }];
}

export function wellkeptForPi({ launchCommand } = {}) {
  return (pi) => {
    pi.on("agent_settled", (_event, { sessionManager }) => {
      saveConversation(sessionManager.getSessionId(), conversationFrom(sessionManager.getBranch().flatMap(spoken)));
    });
    pi.on("session_compact", (_event, { sessionManager }) => {
      const entries = sessionManager.getBranch();
      const text = restoredContext({
        sessionId: sessionManager.getSessionId(),
        conversation: conversationFrom(entries.flatMap(spoken)),
        compactions: entries.filter(({ type }) => type === "compaction").length,
        parts: ["words", "proposals"],
        launchCommand,
      });
      if (text) pi.sendMessage({ customType: "wellkept", content: text, display: false }, { deliverAs: "steer" });
    });
  };
}

export default wellkeptForPi();
