import { useCallback, useState } from 'react';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { clearSession, getSession } from './session';

const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${host}:4000`;

export const imageUrl = (file) => {
  if (!file) return null;
  return /^https?:\/\//i.test(file) ? file : `${API_URL}/images/${file}`;
};

async function request(method, path, body) {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(getSession() ? { Authorization: `Bearer ${getSession().token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch {}

  // The server forgets sessions when it restarts, so send the user back to login.
  if (res.status === 401 && getSession()) {
    clearSession();
    router.replace('/login');
  }
  if (!res.ok) throw new Error(data?.error ?? `${method} ${path} failed (HTTP ${res.status})`);
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
};

/** GET `path` every time the screen comes into focus (and when `path` changes). */
export function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(() => {
    api.get(path).then(
      (d) => { setData(d); setError(null); },
      (e) => setError(e.message),
    );
  }, [path]);
  useFocusEffect(load);
  return { data, error, reload: load };
}