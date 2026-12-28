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

function showFailure({ hasUI, ui }, failed) {
  if (hasUI) ui.setStatus("wellkept", failed ? ui.theme.fg("error", "wellkept: not restored") : undefined);
}

export default function wellkeptForPi(pi) {
  pi.on("agent_settled", (_event, { sessionManager }) => {
    saveConversation(sessionManager.getSessionId(), conversationFrom(sessionManager.getBranch().flatMap(spoken)));
  });
  pi.on("session_compact", (_event, context) => {
    showFailure(context, true);
    const text = restoredContext({
      sessionId: context.sessionManager.getSessionId(),
      conversation: conversationFrom(context.sessionManager.getBranch().flatMap(spoken)),
      parts: ["words", "proposals"],
    });
    if (text) pi.sendMessage({ customType: "wellkept", content: text, display: false }, { deliverAs: "steer" });
    showFailure(context, false);
  });
}
