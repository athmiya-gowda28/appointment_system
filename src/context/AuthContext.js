import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMe, loginRequest } from '../api/services';
import { setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  const clearSession = async () => {
    await AsyncStorage.multiRemove(['token', 'user']);
    setToken(null);
    setUser(null);
  };

  const logout = async () => {
    await clearSession();
  };

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        const storedUser = await AsyncStorage.getItem('user');

        if (!storedToken || !storedUser) return;

        let parsedUser;
        try {
          parsedUser = JSON.parse(storedUser);
        } catch {
          await clearSession();
          return;
        }

        if (!parsedUser?.role) {
          await clearSession();
          return;
        }

        setToken(storedToken);
        setUser(parsedUser);

        try {
          const { data } = await getMe();
          const me = data.data;
          await AsyncStorage.setItem('user', JSON.stringify(me));
          setUser(me);
        } catch (err) {
          // Only wipe session for auth failures; keep cached session on network errors
          if (err?.status === 401) {
            await clearSession();
          }
        }
      } finally {
        setBootstrapping(false);
      }
    })();
  }, []);

  const login = async (email, password, role) => {
    const { data } = await loginRequest(email, password, role);
    const payload = data.data;
    await AsyncStorage.setItem('token', payload.token);
    await AsyncStorage.setItem('user', JSON.stringify(payload.user));
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  };

  const value = useMemo(
    () => ({
      user,
      token,
      bootstrapping,
      login,
      logout,
      isAuthenticated: !!(token && user),
    }),
    [user, token, bootstrapping]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
