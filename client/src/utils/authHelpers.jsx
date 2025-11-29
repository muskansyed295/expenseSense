const API = import.meta.env.VITE_API_URL || "http://localhost:5000";


export async function fetchProfile(token) {
  const res = await fetch(`${API}/api/auth/profile`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}
