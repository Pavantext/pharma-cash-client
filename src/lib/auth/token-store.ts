// Access tokens live only in memory: never in localStorage, where any injected script
// could read them. The long-lived refresh tokens are httpOnly cookies the page can't see
// at all; after a reload we exchange the cookie for a new access token.

export type TokenStore = {
  get: () => string | null;
  set: (token: string) => void;
  clear: () => void;
};

export function createTokenStore(): TokenStore {
  let accessToken: string | null = null;
  return {
    get: () => accessToken,
    set: (token) => {
      accessToken = token;
    },
    clear: () => {
      accessToken = null;
    },
  };
}

/** The signed-in employee (staff app). */
export const tokenStore = createTokenStore();

/** The signed-in customer (wallet). Kept apart so the two sessions never mix. */
export const customerTokenStore = createTokenStore();
