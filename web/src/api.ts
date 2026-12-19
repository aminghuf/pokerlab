const profile = () => localStorage.getItem('profile') || 'player';
export const setProfile = (p: string) => localStorage.setItem('profile', p);
export const getProfile = profile;

export async function api<T = any>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'content-type': 'application/json', 'x-profile': profile() },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && res.status !== 503) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
