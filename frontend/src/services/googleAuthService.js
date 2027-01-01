
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const GOOGLE_SHEETS_SCOPE =
  "https://www.googleapis.com/auth/spreadsheets";

let tokenClient = null;
let accessToken = null;
let tokenExpiry = 0;
let pendingRequest = null;

export function initializeGoogleAuth() {
  if (!GOOGLE_CLIENT_ID) {
    throw new Error("Google Client ID is missing from .env.development.");
  }

  if (!window.google?.accounts?.oauth2) {
    throw new Error("Google Identity Services has not loaded. Refresh the page.");
  }

  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: GOOGLE_SHEETS_SCOPE,

      callback: (response) => {
        if (response.error) {
          pendingRequest?.reject(
            new Error(response.error_description || response.error)
          );
        } else {
          accessToken = response.access_token;
          tokenExpiry = Date.now() + response.expires_in * 1000;
          pendingRequest?.resolve(accessToken);
        }

        pendingRequest = null;
      },

      error_callback: (error) => {
        pendingRequest?.reject(
          new Error(error.message || "Google authorization failed.")
        );
        pendingRequest = null;
      },
    });
  }

  return true;
}

export function getGoogleAccessToken() {
  if (accessToken && Date.now() < tokenExpiry - 60000) {
    return Promise.resolve(accessToken);
  }

  if (!tokenClient) {
    return Promise.reject(
      new Error("Google authentication is not initialized. Refresh the page.")
    );
  }

  if (pendingRequest) {
    return Promise.reject(
      new Error("Google authorization is already in progress.")
    );
  }

  return new Promise((resolve, reject) => {
    pendingRequest = { resolve, reject };

    try {
      tokenClient.requestAccessToken();
    } catch (error) {
      pendingRequest = null;
      reject(error);
    }
  });
}

export function clearGoogleAccessToken() {
  accessToken = null;
  tokenExpiry = 0;
}
