// Tiny fetch wrapper. The API runs on the same machine as the Expo dev server,
// so reuse its host (works for web and for Expo Go on a phone on your Wi-Fi).
import { useCallback, useState } from 'react';
import Constants from 'expo-constants';
import { getSession } from './session';
import { useFocusEffect } from 'expo-router';

const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${host}:4000`;

export const imageUrl = (file) => (file ? `${API_URL}/images/${file}` : null);

async function request(method, path, body) {
  const res = await fetch(API_URL + path, {
    method,
        headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(getSession() ? { Authorization: `Bearer ${getSession().token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
};

/** GET `path` every time the screen comes into focus. */
export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    api.get(path).then(setData, (e) => setError(e.message));
  }, [path]);
  useFocusEffect(load);
  return { data, error, reload: load };
}
