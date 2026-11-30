const LOCK_NAME = "pharmacash:refresh";

/**
 * The server ends the whole session if a refresh token is used twice, so refreshes
 * must never overlap — not even across two open tabs sharing the same cookie.
 * The Web Locks API serialises them across tabs; where it's missing we just run.
 */
export async function withRefreshLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks?.request) {
    return navigator.locks.request(LOCK_NAME, task);
  }
  return task();
}
