// The static demo supplies its own transport at build time.
export const sendMessage = message => chrome.runtime.sendMessage(message);
