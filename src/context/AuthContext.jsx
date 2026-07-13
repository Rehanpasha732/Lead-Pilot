import { createContext, useContext, useState } from "react";
import { authApi } from "../lib/api.js";
import {
  getToken,
  setToken,
  getStoredUser,
  setStoredUser,
  clearAuth,
} from "../lib/token.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken());
  const [user, setUser] = useState(getStoredUser());

  const persist = ({ token: newToken, user: newUser }) => {
    setToken(newToken);
    setStoredUser(newUser);
    setTokenState(newToken);
    setUser(newUser);
    return newUser;
  };

  const login = async (email, password) =>
    persist(await authApi.login(email, password));

  const signup = async (email, password) =>
    persist(await authApi.signup(email, password));

  const logout = () => {
    clearAuth();
    setTokenState(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
