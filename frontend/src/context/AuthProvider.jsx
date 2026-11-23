import { useCallback, useMemo, useState } from "react";
import { signInRequest } from "../services/authService";
import { AuthContext } from "./AuthContext";

function hasValidExpiry(token) {
  try {
    const encoded = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(encoded));
    return Number.isFinite(claims.exp) && claims.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function readStoredSession() {
  for (const storage of [localStorage, sessionStorage]) {
    try {
      const token = storage.getItem("civicmaps.token");
      const user = JSON.parse(storage.getItem("civicmaps.user") || "null");
      const validToken = token && hasValidExpiry(token);
      if (validToken && user) return { token, user };
      if (token) {
        storage.removeItem("civicmaps.token");
        storage.removeItem("civicmaps.user");
      }
    } catch {
      try { storage.removeItem("civicmaps.token"); storage.removeItem("civicmaps.user"); } catch { /* Storage unavailable. */ }
    }
  }
  return { token: null, user: null };
}

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);

  const signIn = useCallback(async (credentials, rememberMe) => {
    const response = await signInRequest(credentials);
    if (!response?.token || !response?.user) {
      throw new Error("The sign-in response did not include a user and token.");
    }

    localStorage.removeItem("civicmaps.token");
    localStorage.removeItem("civicmaps.user");
    sessionStorage.removeItem("civicmaps.token");
    sessionStorage.removeItem("civicmaps.user");

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem("civicmaps.token", response.token);
    storage.setItem("civicmaps.user", JSON.stringify(response.user));
    setSession({ token: response.token, user: response.user });
    return response.user;
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem("civicmaps.token");
    localStorage.removeItem("civicmaps.user");
    sessionStorage.removeItem("civicmaps.token");
    sessionStorage.removeItem("civicmaps.user");
    setSession({ token: null, user: null });
  }, []);

  const value = useMemo(() => ({
    user: session.user,
    token: session.token,
    isAuthenticated: Boolean(session.token && session.user),
    signIn,
    signOut,
  }), [session, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
