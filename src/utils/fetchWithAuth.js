const API_BASE = 'http://localhost:8000/api';

export async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem('access_token');

  const headers = {
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  // Kirim request pertama
  let res = await fetch(url, { ...options, headers });

  // Kalau bukan 401 (aman / error lain), langsung kembalikan
  if (res.status !== 401) {
    return res;
  }

  // Kalau 401, coba minta access_token baru pakai refresh_token
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) {
    return res;
  }

  const refreshRes = await fetch(`${API_BASE}/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  // Kalau refresh_token ikut kadaluarsa/invalid -> paksa login ulang
  if (!refreshRes.ok) {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/Login';
    return res;
  }

  const data = await refreshRes.json();
  const newToken = data.access_token;

  // Simpan access_token baru
  localStorage.setItem('access_token', newToken);

  // Ulangi request awal yang tadi gagal dengan token baru
  const retryHeaders = {
    ...options.headers,
    Authorization: `Bearer ${newToken}`,
  };

  return fetch(url, { ...options, headers: retryHeaders });
}
