/**
 * Remembers (in this browser) that a user has just finished their first login,
 * so the app layout starts the walkthrough for them once.
 *   queueWalkthrough(id)    -> after they create their password
 *   isWalkthroughQueued(id) -> the layout checks this on load
 *   clearWalkthrough()      -> when the tour is finished or skipped
 */
const KEY = "expense-tracker-start-walkthrough";

export const queueWalkthrough = (userId: string) => window.localStorage.setItem(KEY, userId);

export const isWalkthroughQueued = (userId: string) => window.localStorage.getItem(KEY) === userId;

export const clearWalkthrough = () => window.localStorage.removeItem(KEY);
