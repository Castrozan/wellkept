import { saveConversation } from "./saved-conversation.mjs";
import { HANDOFF_COMPACTIONS, WARNING_COMPACTIONS, recordHandoffOrder } from "./session-level.mjs";
import { openingAndLatest, withoutMiddle } from "./shortened-text.mjs";

const LONGEST_MESSAGE = 700;
const LONGEST_PROPOSAL = 1600;
const SHORT_ANSWER = 120;
const WORDS_BUDGET = 6500;
const PROPOSALS_BUDGET = 30_000;

function restoredWords(exchanges, file, budget) {
  const messages = exchanges.map(({ words }) => `- ${withoutMiddle(words, LONGEST_MESSAGE)}`);
  return [
    `What the user wrote in this session, oldest first, copied from the transcript. It outranks the summary, a later
message outranks an earlier one, and what they dropped stays dropped. This file holds every message in full, each after
the reply of yours it answered: ${file}
Search it before you reopen a decision, propose something again or say you do not know. Name it as required reading in
any handoff you write. When \`.deep-work/\` holds this task, re-read it before you continue.`,
    ...openingAndLatest(messages, budget),
  ].join("\n");
}

function answeredProposals(exchanges, budget) {
  const answered = exchanges
    .filter(({ words, reply }) => reply && words.length <= SHORT_ANSWER)
    .map(({ words, reply }) => `You: ${withoutMiddle(reply, LONGEST_PROPOSAL)}\nUser: ${words}\n`);
  if (!answered.length) return "";
  return [
    `Replies of yours that the user answered briefly, oldest first, copied from the transcript. What they accepted is decided
and binds like their own words. What they refused or passed over was only your proposal. A later answer outranks an
earlier one.
`,
    ...openingAndLatest(answered, budget),
  ].join("\n");
}

function handoffWarning(compactions, launchCommand) {
  const ahead =
    launchCommand && compactions < HANDOFF_COMPACTIONS
      ? compactions === HANDOFF_COMPACTIONS - 1
        ? " The next compaction starts an automatic handoff: its work moves to a fresh session without asking."
        : ` After compaction ${HANDOFF_COMPACTIONS} you will be told to hand its work to a fresh session.`
      : "";
  const how = launchCommand ? `, started with \`${launchCommand}\` and a written brief` : "";
  return `This session was compacted ${compactions} times and loses detail each time.${ahead}
Say so to the user in one line of your next reply. When what is left, or what they ask for next, is a big job, advise
them before you start it to hand it to a fresh session${how}. Until then hand off only if they agree.`;
}

function handoffOrder(compactions, launchCommand) {
  return `This session was compacted ${compactions} times. The user wants work that remains moved to a fresh session now, without
being asked. First tell them in one line that an automatic handoff has started. Answer what they are waiting for, finish the step in hand and wait for your own jobs and agents. If nothing is left then, or this work was already handed over,
say so and launch nothing. Otherwise write a handoff under ~/.local/state/handoffs/ with the goal, decisions, exact
values, what exists and what is left, checked against the files and not recalled. Start it with
\`${launchCommand}\`, tell the user where the work went, and stop.`;
}

function signedByWellkept(text) {
  return text && `This message was sent by Wellkept.\n\n${text}`;
}

function compactionAdvice(sessionId, compactions, launchCommand) {
  if (launchCommand && compactions >= HANDOFF_COMPACTIONS) {
    recordHandoffOrder(sessionId);
    return handoffOrder(compactions, launchCommand);
  }
  return compactions >= WARNING_COMPACTIONS && handoffWarning(compactions, launchCommand);
}

export function restoredContext({ sessionId, conversation, compactions, parts, budget, launchCommand }) {
  const { exchanges } = conversation;
  if (!exchanges.length) return "";
  const file = saveConversation(sessionId, conversation);
  const sections = [
    parts.includes("words") && restoredWords(exchanges, file, budget ?? WORDS_BUDGET),
    parts.includes("proposals") && answeredProposals(exchanges, budget ?? PROPOSALS_BUDGET),
    parts.includes("words") && compactionAdvice(sessionId, compactions, launchCommand),
  ];
  return signedByWellkept(sections.filter(Boolean).join("\n\n"));
}
