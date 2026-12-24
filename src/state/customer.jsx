import { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);
const KEY = 'kinderin2-customer';

export function formatPhone(value) {
  const d = value.replace(/\D/g, '').replace(/^998/, '').slice(0, 9);
  return ['+998', d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
}
export const validPhone = value => value.replace(/\D/g, '').length === 12;

/* Номер карты выводится из идентификатора, чтобы телефон и аккаунт не попадали в QR-код. */
function cardOf(phone) {
  let h = 2166136261;
  for (const ch of phone) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return 'KN-' + (h >>> 0).toString(36).toUpperCase().padStart(7, '0');
}

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      // Карты без подтверждённого входа (старый демо-вход и вход по номеру) не действуют.
      return saved?.verified ? saved : null;
    } catch { return null; }
  });
  // id — то, по чему выдаётся карта: 'google:…' или 'tg:…'.
  const login = ({ id, name = '', phone = '', username = '' }) => {
    const next = { name, phone, username, verified: true, card: cardOf(id) };
    localStorage.setItem(KEY, JSON.stringify(next));
    setCustomer(next);
  };
  const logout = () => { localStorage.removeItem(KEY); setCustomer(null); };
  return <Ctx.Provider value={{ customer, login, logout }}>{children}</Ctx.Provider>;
}
export const useCustomer = () => useContext(Ctx);
