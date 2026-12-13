import { reactive } from 'vue';
export const sesion = reactive(JSON.parse(sessionStorage.getItem('sesion') || '{}'));
export function guardarSesion(d) {
  Object.assign(sesion, { user: null, token: null }, d);
  sessionStorage.setItem('sesion', JSON.stringify(sesion));
}
export async function cerrarSesion() {
  await fetch('/api/logout', { method: 'POST' }).catch(() => {});
  guardarSesion();
}
export async function api(url, method = 'GET', body) {
  const headers = { Authorization: `Bearer ${sesion.token}` };
  if (body && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  const r = await fetch('/api' + url, { method, headers, body });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && url !== '/login') { guardarSesion(); location.href = '/login'; }
  if (!r.ok) throw new Error(d.error || 'Error de conexión');
  return d;
}
