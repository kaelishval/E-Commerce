const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      token ? localStorage.setItem('auth_token', token) : localStorage.removeItem('auth_token');
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = { 'Content-Type': 'application/json', Accept: 'application/json', ...options.headers };
    const token = this.getToken();
    if (token) (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const data = await response.json();

    if (!response.ok) throw { message: data.message || 'An error occurred', errors: data.errors };
    return data;
  }

  get<T>(endpoint: string) { return this.request<T>(endpoint, { method: 'GET' }); }
  post<T>(endpoint: string, body?: unknown) { return this.request<T>(endpoint, { method: 'POST', body: body ? JSON.stringify(body) : undefined }); }
  put<T>(endpoint: string, body?: unknown) { return this.request<T>(endpoint, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }); }
  patch<T>(endpoint: string, body?: unknown) { return this.request<T>(endpoint, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }); }
  delete<T>(endpoint: string) { return this.request<T>(endpoint, { method: 'DELETE' }); }
}

export const api = new ApiClient();

export interface User { id: number; name: string; email: string; role: 'admin' | 'customer'; }
export interface Product { id: number; name: string; description: string | null; price: number; price_formatted: string; currency: string; stock_qty: number; in_stock: boolean; image_url: string | null; is_active: boolean; created_at: string; updated_at: string; }
export interface OrderItem { id: number; product_id: number; qty: number; unit_price: number; unit_price_formatted: string; line_total: number; line_total_formatted: string; product?: { id: number; name: string; image_url: string | null; }; }
export interface Order { id: number; status: 'pending' | 'paid' | 'canceled' | 'failed'; total_amount: number; total_formatted: string; currency: string; stripe_session_id: string | null; items?: OrderItem[]; items_count?: number; user?: { id: number; name: string; email: string; }; created_at: string; updated_at: string; }
export interface PaginatedResponse<T> { data: T[]; meta: { current_page: number; last_page: number; per_page: number; total: number; }; }

export const authApi = {
  register: (data: { name: string; email: string; password: string; password_confirmation: string }) =>
    api.post<{ message: string; user: User; token: string }>('/register', data),
  login: (data: { email: string; password: string }) =>
    api.post<{ message: string; user: User; token: string }>('/login', data),
  logout: () => api.post<{ message: string }>('/logout'),
  getUser: () => api.get<{ user: User }>('/user'),
};

export const productsApi = {
  list: (params?: { page?: number; per_page?: number; search?: string; in_stock?: boolean }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', params.page.toString());
    if (params?.per_page) sp.set('per_page', params.per_page.toString());
    if (params?.search) sp.set('search', params.search);
    if (params?.in_stock) sp.set('in_stock', 'true');
    return api.get<PaginatedResponse<Product>>(`/products${sp.toString() ? `?${sp}` : ''}`);
  },
  get: (id: number) => api.get<{ data: Product }>(`/products/${id}`),
};

export const adminProductsApi = {
  list: (params?: { page?: number; per_page?: number; search?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', params.page.toString());
    if (params?.per_page) sp.set('per_page', params.per_page.toString());
    if (params?.search) sp.set('search', params.search);
    return api.get<PaginatedResponse<Product>>(`/admin/products${sp.toString() ? `?${sp}` : ''}`);
  },
  get: (id: number) => api.get<{ data: Product }>(`/admin/products/${id}`),
  create: (data: Partial<Product>) => api.post<{ message: string; product: { data: Product } }>('/admin/products', data),
  update: (id: number, data: Partial<Product>) => api.put<{ message: string; product: { data: Product } }>(`/admin/products/${id}`, data),
  delete: (id: number) => api.delete<{ message: string }>(`/admin/products/${id}`),
  toggleActive: (id: number) => api.patch<{ message: string; product: { data: Product } }>(`/admin/products/${id}/toggle-active`),
};

export const checkoutApi = {
  validateCart: (items: { product_id: number; qty: number }[]) =>
    api.post<{ valid: boolean; items: Array<{ product_id: number; name: string; price: number; qty: number; line_total: number; image_url: string | null; }>; total: number; errors?: Array<{ product_id: number; error: string; }>; }>('/cart/validate', { items }),
  createSession: (items: { product_id: number; qty: number }[]) =>
    api.post<{ session_id: string; checkout_url: string; order_id: number }>('/checkout/session', { items }),
  getSessionStatus: (sessionId: string) =>
    api.get<{ order_id: number; status: string; total: number; total_formatted: string }>(`/checkout/status?session_id=${sessionId}`),
};

export const ordersApi = {
  list: (params?: { page?: number }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', params.page.toString());
    return api.get<PaginatedResponse<Order>>(`/orders${sp.toString() ? `?${sp}` : ''}`);
  },
  get: (id: number) => api.get<{ data: Order }>(`/orders/${id}`),
};

export const adminOrdersApi = {
  list: (params?: { page?: number; status?: string }) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', params.page.toString());
    if (params?.status) sp.set('status', params.status);
    return api.get<PaginatedResponse<Order>>(`/admin/orders${sp.toString() ? `?${sp}` : ''}`);
  },
  get: (id: number) => api.get<{ data: Order }>(`/admin/orders/${id}`),
  updateStatus: (id: number, status: string) => api.patch<{ message: string; order: { data: Order } }>(`/admin/orders/${id}/status`, { status }),
};
