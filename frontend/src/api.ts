const API = 'http://localhost:5001/api';

export async function fetchDashboard() {
  const res = await fetch(`${API}/dashboard`);
  return res.json();
}

export async function fetchLeads(filters?: Record<string, string>) {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  }
  const res = await fetch(`${API}/leads?${params}`);
  return res.json();
}

export async function fetchLead(id: number) {
  const res = await fetch(`${API}/leads/${id}`);
  return res.json();
}

export async function createLead(data: Record<string, unknown>) {
  const res = await fetch(`${API}/leads`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function updateLead(id: number, data: Record<string, unknown>) {
  const res = await fetch(`${API}/leads/${id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteLead(id: number) {
  const res = await fetch(`${API}/leads/${id}`, { method: 'DELETE' });
  return res.json();
}

export async function updateStage(id: number, status: string) {
  const res = await fetch(`${API}/leads/${id}/stage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return res.json();
}

export async function addActivity(id: number, data: Record<string, string>) {
  const res = await fetch(`${API}/leads/${id}/activity`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchPipeline() {
  const res = await fetch(`${API}/pipeline`);
  return res.json();
}

export async function fetchUsers() {
  const res = await fetch(`${API}/users`);
  return res.json();
}

export async function fetchMeta() {
  const res = await fetch(`${API}/meta`);
  return res.json();
}

// ─── Helpers ──────────────────────────────────────────────────
export function formatINR(n: number | null | undefined): string {
  if (!n) return '—';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`;
  return `₹${n.toLocaleString('en-IN')}`;
}

export function timeAgo(dateStr: string | null): string {
  if (!dateStr) return 'Never';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function scoreClass(score: number): string {
  if (score >= 70) return 'hot';
  if (score >= 40) return 'warm';
  return 'cold';
}

export const STAGE_COLORS: Record<string, string> = {
  'New Lead': '#5B6CFF', Contacted: '#8B5CF6', Interested: '#F59E0B',
  'Test Drive': '#FF7A00', Negotiation: '#EC4899', Converted: '#10B981', Lost: '#6B7280',
};

export const STAGE_ICONS: Record<string, string> = {
  'New Lead': '✦', Contacted: '📞', Interested: '⭐', 'Test Drive': '🚗',
  Negotiation: '💰', Converted: '🏆', Lost: '✗',
};

export const TEMP_CONFIG: Record<string, { color: string; bg: string; icon: string }> = {
  Hot: { color: '#EF4444', bg: '#FEF2F2', icon: '🔥' },
  Warm: { color: '#F59E0B', bg: '#FFFBEB', icon: '☀️' },
  Cold: { color: '#6B7280', bg: '#F3F4F6', icon: '❄️' },
};
