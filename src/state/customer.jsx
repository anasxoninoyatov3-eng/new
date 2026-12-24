import { createContext, useContext, useState } from 'react';
import { SESSION_KEY as KEY, api } from '../api.js';
import { cardOf } from '../card.js';

const Ctx = createContext(null);

export function formatPhone(value) {
  const d = value.replace(/\D/g, '').replace(/^998/, '').slice(0, 9);
  return ['+998', d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
}
export const validPhone = value => value.replace(/\D/g, '').length === 12;

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      // Карты без подтверждённого входа (старый демо-вход и вход по номеру) не действуют.
      return saved?.verified ? saved : null;
    } catch { return null; }
  });
  // id — то, по чему выдаётся карта: 'google:…' или 'tg:…'.
  const login = ({ id, name = '', phone = '', username = '', session = '', admin = false }) => {
    const next = { name, phone, username, session, admin, verified: true, card: cardOf(id) };
    localStorage.setItem(KEY, JSON.stringify(next));
    setCustomer(next);
  };
  const logout = () => {
    api('auth', { method: 'DELETE' }).catch(() => {});
    localStorage.removeItem(KEY);
    setCustomer(null);
  };
  return <Ctx.Provider value={{ customer, login, logout }}>{children}</Ctx.Provider>;
}
export const useCustomer = () => useContext(Ctx);
