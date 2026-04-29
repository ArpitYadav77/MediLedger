const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// ── Core fetch wrapper ─────────────────────────────────────────────────────

export const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('accessToken');

  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  // Only set Content-Type to application/json if the body is not FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  } catch {
    throw new Error('Network error — is the backend server running on port 5000?');
  }

  // Handle 204 No Content
  if (response.status === 204) return { status: 'success', data: {} };

  const data = await response.json().catch(() => ({
    message: 'Invalid JSON response from server',
  }));

  if (!response.ok) {
    // Surface Zod validation errors cleanly
    const msg =
      data?.errors?.[0]?.message ||
      data?.message ||
      `Request failed with status ${response.status}`;
    throw new Error(msg);
  }

  return data;
};

// ── Auth ───────────────────────────────────────────────────────────────────

export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    apiCall('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData: any) =>
    apiCall('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => apiCall('/auth/me'),
};

// ── Batches ────────────────────────────────────────────────────────────────

export const batchApi = {
  // batchData should now be FormData to support file upload
  create: (batchData: FormData) =>
    apiCall('/batches', { method: 'POST', body: batchData }),

  getAll: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/batches${qs ? `?${qs}` : ''}`);
  },

  getById: (id: string) => apiCall(`/batches/${id}`),

  // Route: POST /batches/:id/transfer
  transfer: (id: string, newOwnerId: string) =>
    apiCall(`/batches/${id}/transfer`, {
      method: 'POST',
      body: JSON.stringify({ newOwnerId }),
    }),

  // Route: PATCH /batches/:id/status
  updateStatus: (id: string, status: string) =>
    apiCall(`/batches/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Route: PATCH /batches/:id/sync-chain  (was incorrectly /blockchain-sync)
  syncBlockchain: (id: string, data: { txHash?: string; chainStatus: string; chainTimestamp?: Date }) =>
    apiCall(`/batches/${id}/sync-chain`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};

// ── Alerts ────────────────────────────────────────────────────────────────

export const alertApi = {
  getAll: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/alerts${qs ? `?${qs}` : ''}`);
  },

  // Route: PATCH /alerts/:id/resolve  (was incorrectly POST)
  resolve: (id: string, resolutionNotes: string) =>
    apiCall(`/alerts/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ resolutionNotes }),
    }),
};

// ── Scans / Verification ──────────────────────────────────────────────────

export const scanApi = {
  verify: (batchId: string, location?: string) =>
    apiCall('/scans/verify', {
      method: 'POST',
      body: JSON.stringify({ batchId, location }),
    }),
  getLogs: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall(`/scans/logs${qs ? `?${qs}` : ''}`);
  },
};

// ── Users ─────────────────────────────────────────────────────────────────

export const userApi = {
  updateProfile: (data: any) =>
    apiCall('/users/profile', { method: 'PUT', body: JSON.stringify(data) }),
  getCompany: (id: string) => apiCall(`/users/company/${id}`),
  getByRole: (role: string) => apiCall(`/users/role?role=${role}`),
};
