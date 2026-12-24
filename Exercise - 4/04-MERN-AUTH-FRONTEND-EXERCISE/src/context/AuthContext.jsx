import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import * as api from '../api/authApi';
import { onExpired, errorMessage } from '../api/axiosClient';

const C = createContext();
export const useAuth = () => useContext(C);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [restoreError, setRestoreError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const nav = useNavigate();

  function guest(expired = false) {
    setSessionExpired(expired);
    setUser(null);
    setStatus('guest');
  }

  useEffect(() => {
    let live = true;
    onExpired(() => guest(true));
    api.me(true).then(r => {
      if (live) {
        setUser(r.data);
        setStatus('authenticated');
      }
    }).catch(e => {
      if (live) {
        guest(e.response?.status === 401);
        if (e.response?.status !== 401) {
          setRestoreError(errorMessage(e));
        }
      }
    });
    return () => {
      live = false;
      onExpired(() => {});
    };
  }, []);

  async function login(b) {
    const r = await api.login(b);
    setSessionExpired(false);
    setRestoreError('');
    setUser(r.data);
    setStatus('authenticated');
    return r;
  }

  async function logout() {
    try {
      await api.logout();
    } finally {
      guest();
      nav('/login', { replace: true });
    }
  }

  async function reload() {
    const r = await api.me();
    setUser(r.data);
  }

  return (
    <C.Provider value={{ user, status, restoreError, sessionExpired, login, logout, reload, register: api.register }}>
      {children}
    </C.Provider>
  );
}