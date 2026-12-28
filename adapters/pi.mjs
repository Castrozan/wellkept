import { conversationFrom } from "../src/exchanges.mjs";
import { restoredContext } from "../src/restored-context.mjs";
import { saveConversation } from "../src/saved-conversation.mjs";
import { painted, sessionStatus } from "../src/session-level.mjs";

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

function countCompactions(sessionManager) {
  return sessionManager.getBranch().filter(({ type }) => type === "compaction").length;
}

function showStatus({ hasUI, ui, sessionManager }) {
  if (!hasUI) return;
  const status = sessionStatus(sessionManager.getSessionId(), countCompactions(sessionManager));
  ui.setStatus("wellkept", status.map(painted).join(" "));
}

export function wellkeptForPi({ launchCommand } = {}) {
  return (pi) => {
    pi.on("session_start", (_event, context) => showStatus(context));
    pi.on("agent_settled", (_event, context) => {
      const { sessionManager } = context;
      saveConversation(sessionManager.getSessionId(), conversationFrom(sessionManager.getBranch().flatMap(spoken)));
      showStatus(context);
    });
    pi.on("session_compact", (_event, context) => {
      const { hasUI, ui, sessionManager } = context;
      if (hasUI) ui.setStatus("wellkept", painted({ text: "wellkept: not restored", color: "red" }));
      const text = restoredContext({
        sessionId: sessionManager.getSessionId(),
        conversation: conversationFrom(sessionManager.getBranch().flatMap(spoken)),
        compactions: countCompactions(sessionManager),
        parts: ["words", "proposals"],
        launchCommand,
      });
      if (text) pi.sendMessage({ customType: "wellkept", content: text, display: false }, { deliverAs: "steer" });
      showStatus(context);
    });
  };
}

export default wellkeptForPi();
