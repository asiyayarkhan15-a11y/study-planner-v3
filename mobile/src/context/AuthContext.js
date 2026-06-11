// src/context/AuthContext.js
// Manages auth + storage mode. Three states:
//   - loading: still reading AsyncStorage
//   - guest: user picked offline mode, all data on device
//   - remote: signed in, data syncs via API
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeStorage } from '../lib/storage';

const AuthCtx = createContext(null);

const TOKEN_KEY = '@auth_token';
const USER_KEY = '@auth_user';
const API_URL_KEY = '@auth_api_url';
const GUEST_KEY = '@auth_guest';

const GUEST_USER = {
  _id: 'guest',
  name: 'Guest',
  email: 'guest@local',
  avatarColor: '#E8B98F',
  isGuest: true,
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [apiUrl, setApiUrlState] = useState('');
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [t, u, a, g] = await Promise.all([
        AsyncStorage.getItem(TOKEN_KEY),
        AsyncStorage.getItem(USER_KEY),
        AsyncStorage.getItem(API_URL_KEY),
        AsyncStorage.getItem(GUEST_KEY),
      ]);
      if (g === '1') {
        setIsGuest(true);
        setUser(GUEST_USER);
      } else {
        if (t) setToken(t);
        if (u) setUser(JSON.parse(u));
      }
      if (a) setApiUrlState(a);
      setLoading(false);
    })();
  }, []);

  const setApiUrl = useCallback(async (url) => {
    setApiUrlState(url);
    await AsyncStorage.setItem(API_URL_KEY, url);
  }, []);

  const signIn = useCallback(async (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    setIsGuest(false);
    await AsyncStorage.setItem(TOKEN_KEY, newToken);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
    await AsyncStorage.removeItem(GUEST_KEY);
  }, []);

  const startGuest = useCallback(async () => {
    setIsGuest(true);
    setUser(GUEST_USER);
    setToken(null);
    await AsyncStorage.setItem(GUEST_KEY, '1');
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  }, []);

  const signOut = useCallback(async () => {
    setToken(null);
    setUser(null);
    setIsGuest(false);
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY, GUEST_KEY]);
  }, []);

  const updateUser = useCallback(async (next) => {
    setUser(next);
    if (!isGuest) {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(next));
    }
  }, [isGuest]);

  const isAuthed = isGuest || !!token;

  // Storage adapter all screens use
  const storage = useMemo(() => makeStorage({
    mode: isGuest ? 'guest' : 'remote',
    apiUrl,
    token,
  }), [isGuest, apiUrl, token]);

  return (
    <AuthCtx.Provider value={{
      token, user, apiUrl, isGuest, isAuthed, loading, storage,
      signIn, signOut, startGuest, setApiUrl, updateUser,
    }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
