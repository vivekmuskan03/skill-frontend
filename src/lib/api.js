const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

async function request(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts
  });
  if (!res.ok) throw new Error((await res.json()).message || 'Request failed');
  return await res.json();
}

export const api = {
  get: (p) => request(p),
  post: (p, body) => request(p, { method: 'POST', body: JSON.stringify(body) }),
  put: (p, body) => request(p, { method: 'PUT', body: JSON.stringify(body) }),
  del: (p) => request(p, { method: 'DELETE' }),
  upload: async (p, file) => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${BASE}${p}`, { method: 'POST', body: form, credentials: 'include' });
    if (!res.ok) throw new Error((await res.json()).message || 'Upload failed');
    return await res.json();
  }
};


