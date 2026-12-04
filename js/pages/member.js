/* Member login: sends members to the site's own sign-in page and keeps their session.
   Follows Wix's "Add a Wix Login Page (REST)" flow (PKCE, code returned in the URL fragment). */
import { wixRequest, loadTokens, setTokens, clearTokens, mintTokens } from "/js/wix/client.js";
import { WIX_CLIENT_ID } from "/js/wix/config.js";

var KEY = "ptis-login";

function b64url(bytes) {
  var s = "";
  bytes.forEach(function (b) { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomString() {
  var a = new Uint8Array(32);
  crypto.getRandomValues(a);
  return b64url(a);
}

export function isMember() {
  var t = loadTokens();
  return !!(t && t.role === "member" && t.refreshToken);
}

/* Opens the sign-in page. Members come back to account.html. */
export async function startLogin() {
  var verifier = randomString();
  var state = randomString();
  var digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  var redirectUri = location.origin + "/account.html";
  try { localStorage.setItem(KEY, JSON.stringify({ verifier: verifier, state: state, redirectUri: redirectUri })); } catch (e) { /* no storage */ }
  var body = {
    auth: {
      authRequest: {
        redirectUri: redirectUri,
        clientId: WIX_CLIENT_ID,
        codeChallenge: b64url(new Uint8Array(digest)),
        codeChallengeMethod: "S256",
        responseMode: "fragment",
        responseType: "code",
        scope: "offline_access",
        state: state
      }
    }
  };
  var s = await wixRequest("/headless/v1/redirect-session", { body: body });
  var url = s && s.redirectSession && s.redirectSession.fullUrl;
  if (!url) throw new Error("no login url");
  location.assign(url);
}

/* On account.html after sign-in: swaps the returned code for member tokens.
   Returns false when the page wasn't opened by a sign-in. */
export async function finishLogin() {
  var h = new URLSearchParams(location.hash.slice(1));
  var code = h.get("code");
  var state = h.get("state");
  var error = h.get("error");
  if (!code && !error) return false;
  history.replaceState(null, "", location.pathname + location.search);
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); localStorage.removeItem(KEY); } catch (e) { /* no storage */ }
  if (error) throw new Error("login-" + error);
  if (!saved || saved.state !== state) throw new Error("login-state");
  var tokens = await mintTokens({
    grantType: "authorization_code",
    redirectUri: saved.redirectUri,
    code: code,
    codeVerifier: saved.verifier
  }, "member");
  setTokens(tokens);
  return true;
}

export async function logout() {
  var url = "";
  try {
    var s = await wixRequest("/headless/v1/redirect-session", {
      body: { logout: { clientId: WIX_CLIENT_ID }, callbacks: { postFlowUrl: location.origin + "/index.html" } }
    });
    url = s && s.redirectSession && s.redirectSession.fullUrl;
  } catch (e) { /* still sign out here */ }
  clearTokens();
  location.assign(url || "/index.html");
}
