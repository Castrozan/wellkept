export function withUserWords(state, words) {
  const exchange = { words, reply: state.lastReply };
  return { ...state, lastReply: "", exchanges: [...state.exchanges, exchange] };
}

export function conversationFrom(messages) {
  return messages.reduce(
    (state, { role, text }) => {
      if (!text.trim()) return state;
      return role === "user" ? withUserWords(state, text.trim()) : { ...state, lastReply: text.trim() };
    },
    { lastReply: "", exchanges: [] },
  );
}
