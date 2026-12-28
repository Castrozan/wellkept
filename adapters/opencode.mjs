import { conversationFrom } from "../src/exchanges.mjs";
import { restoredContext } from "../src/restored-context.mjs";
import { loadSeen, saveCompactions, saveConversation, savedCompactions, saveSeen } from "../src/saved-conversation.mjs";
import { startRestore } from "../src/unfinished-restore.mjs";

function spoken(message) {
  if (message.type === "user") return [{ id: message.id, role: "user", text: message.text ?? "" }];
  if (message.type !== "assistant") return [];
  const text = (message.content ?? [])
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n");
  return [{ id: message.id, role: "assistant", text }];
}

async function remember(context, sessionID) {
  const seen = loadSeen(sessionID);
  const current = (await context.session.context({ sessionID })).flatMap(spoken);
  const messages = [...new Map([...seen.messages, ...current].map((message) => [message.id, message])).values()];
  saveSeen(sessionID, { messages });
  const conversation = conversationFrom(messages);
  saveConversation(sessionID, conversation);
  return conversation;
}

function report(error) {
  console.error(`Wellkept: ${error.message}`);
}

export function wellkeptForOpenCode({ launchCommand } = {}) {
  async function restore(context, sessionID) {
    const compactions = savedCompactions(sessionID) + 1;
    saveCompactions(sessionID, compactions);
    const finishRestore = startRestore(sessionID, "all");
    const text = restoredContext({
      sessionId: sessionID,
      conversation: await remember(context, sessionID),
      compactions,
      parts: ["words", "proposals"],
      launchCommand,
    });
    if (text) await context.session.synthetic({ sessionID, text, delivery: "steer", resume: false });
    finishRestore();
  }

  const handlers = { "session.compaction.ended": restore, "session.execution.succeeded": remember };
  return {
    id: "wellkept",
    async setup(context) {
      await context.session.hook("compaction", ({ sessionID }) => remember(context, sessionID).catch(report));
      const controller = new AbortController();
      const events = (async () => {
        for await (const event of context.event.subscribe({ signal: controller.signal })) {
          await handlers[event.type]?.(context, event.data.sessionID).catch(report);
        }
      })().catch((error) => {
        if (!controller.signal.aborted) report(error);
      });
      return async () => {
        controller.abort();
        await events;
      };
    },
  };
}

export default wellkeptForOpenCode();
