/* Запросы к серверу сайта. */
export const SESSION_KEY = 'kinderin2-customer';
export const savedSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY))?.session || ''; } catch { return ''; } };

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (savedSession()) headers.Authorization = `Bearer ${savedSession()}`;
  const res = await fetch(`/api/${path}`, { method, headers, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || String(res.status)), { code: data.error, status: res.status });
  return data;
}
