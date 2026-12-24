/* Номер карты выводится из идентификатора, чтобы аккаунт не попадал в QR-код. */
export function cardOf(id) {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return 'KN-' + (h >>> 0).toString(36).toUpperCase().padStart(7, '0');
}
