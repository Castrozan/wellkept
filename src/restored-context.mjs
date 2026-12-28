import { declineLevel } from "./decline-level.mjs";
import { saveConversation } from "./saved-conversation.mjs";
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

function handoffOrder(compactions, launchCommand) {
  return `This session was compacted ${compactions} times and now loses more than it keeps. The user wants work that remains moved
to a fresh session without being asked. Finish the step in hand and wait for your own jobs and agents. If nothing is
left then, or the user is waiting for an answer here, stay and launch nothing. Otherwise write a handoff under
~/.local/state/handoffs/ with the goal, decisions, exact values, what exists and what is left, checked against the files
and not recalled. Start it with \`${launchCommand}\`, tell the user where the work went, and stop.`;
}

export function restoredContext({ sessionId, conversation, compactions, parts, budget, launchCommand }) {
  const { exchanges } = conversation;
  if (!exchanges.length) return "";
  const file = saveConversation(sessionId, conversation);
  const isDumb = declineLevel({ compactions })?.name === "dumb";
  return [
    parts.includes("words") && restoredWords(exchanges, file, budget ?? WORDS_BUDGET),
    parts.includes("proposals") && answeredProposals(exchanges, budget ?? PROPOSALS_BUDGET),
    parts.includes("words") && launchCommand && isDumb && handoffOrder(compactions, launchCommand),
  ]
    .filter(Boolean)
    .join("\n\n");
}
