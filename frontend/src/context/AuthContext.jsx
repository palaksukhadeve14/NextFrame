import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, firebaseConfigured, firebaseConfigError } from "../lib/firebase";
import * as api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseConfigured || !auth) { setLoading(false); return undefined; }
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) { setUser(null); setLoading(false); return; }
      try { setUser(await api.syncProfile({ name: firebaseUser.displayName || "" })); }
      catch (error) { console.error("Profile synchronization failed:", error); setUser(null); }
      finally { setLoading(false); }
    });
  }, []);

  const register = useCallback(async (values) => setUser(await api.register(values)), []);
  const login = useCallback(async (values) => setUser(await api.login(values)), []);
  const logout = useCallback(async () => { await api.logout(); setUser(null); }, []);
  const saveProfile = useCallback(async (values) => setUser(await api.updateProfile(values)), []);

  const value = useMemo(() => ({ user, loading, register, login, logout, saveProfile, configurationError: firebaseConfigError }),
    [user, loading, register, login, logout, saveProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
