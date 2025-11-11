export type Tokens = { access_token: string; refresh_token?: string };

export const saveAuth = (t: Tokens) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("access_token", t.access_token);
  if (t.refresh_token) localStorage.setItem("refresh_token", t.refresh_token);
};

export const clearAuth = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

export const getAccessToken = () => (typeof window === "undefined" ? null : localStorage.getItem("access_token"));
export const isAuthenticated = () => !!getAccessToken();
