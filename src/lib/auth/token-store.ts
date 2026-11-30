// The access token lives only in memory: never in localStorage, where any injected
// script could read it. The long-lived refresh token is an httpOnly cookie the
// page can't see at all; after a reload we exchange it for a new access token.

let accessToken: string | null = null;

export const tokenStore = {
  get: (): string | null => accessToken,
  set: (token: string): void => {
    accessToken = token;
  },
  clear: (): void => {
    accessToken = null;
  },
};
