import { useCallback, useSyncExternalStore } from "react";

interface AuthState {
  token: string | null;
  refresh: string | null;
  username: string | null;
}

let state: AuthState = {
  token: localStorage.getItem("admin_token"),
  refresh: localStorage.getItem("admin_refresh"),
  username: localStorage.getItem("admin_user"),
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

export function setAuth(token: string, refresh: string, username: string) {
  localStorage.setItem("admin_token", token);
  localStorage.setItem("admin_refresh", refresh);
  localStorage.setItem("admin_user", username);
  state = { token, refresh, username };
  notify();
}

/** 仅更新 token（refresh 后调用） */
export function setTokens(token: string, refresh: string) {
  localStorage.setItem("admin_token", token);
  localStorage.setItem("admin_refresh", refresh);
  state = { ...state, token, refresh };
  notify();
}

export function clearAuth() {
  localStorage.removeItem("admin_token");
  localStorage.removeItem("admin_refresh");
  localStorage.removeItem("admin_user");
  state = { token: null, refresh: null, username: null };
  notify();
}

export function useAuth() {
  const auth = useSyncExternalStore(subscribe, getSnapshot);

  const logout = useCallback(() => {
    clearAuth();
    window.location.href = "/login";
  }, []);

  return {
    token: auth.token,
    username: auth.username,
    isLoggedIn: !!auth.token,
    logout,
  };
}
