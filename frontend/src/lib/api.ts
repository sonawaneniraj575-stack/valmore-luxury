import {
  DEMO_PRODUCTS,
  getDemoCart,
  addDemoCartItem,
  updateDemoCartItem,
  removeDemoCartItem,
  clearDemoCart,
} from './demoData';

// Use same-origin /api by default so Vercel Services routing and Vite dev proxy both work without hardcoded ports
const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const FORCE_DEMO = import.meta.env.VITE_DEMO_MODE === 'true';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('valmore_access_token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('valmore_access_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('valmore_access_token');
    localStorage.removeItem('valmore_refresh_token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    if (!this.baseURL) {
      return { success: false, error: 'Demo mode', message: 'No backend URL configured' };
    }

    const url = `${this.baseURL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    let sessionId = localStorage.getItem('valmore_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      localStorage.setItem('valmore_session_id', sessionId);
    }
    headers['X-Session-ID'] = sessionId;

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'An error occurred',
          message: data.message || response.statusText,
        };
      }

      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: 'Network error',
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Authentication endpoints
  async register(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    return this.post('/auth/register', userData);
  }

  async login(credentials: { email: string; password: string }) {
    const response = await this.post('/auth/login', credentials);
    if (
      response.success &&
      response.data &&
      typeof response.data === 'object' &&
      'tokens' in response.data
    ) {
      const tokens = (response.data as any).tokens;
      this.setToken(tokens.accessToken);
      localStorage.setItem('valmore_refresh_token', tokens.refreshToken);
    }
    return response;
  }

  async logout() {
    const response = await this.post('/auth/logout');
    this.clearToken();
    return response;
  }

  async getProfile() {
    return this.get('/auth/profile');
  }

  // Product endpoints (with graceful demo catalog fallback)
  private filterDemoProducts(params?: {
    category?: string;
    search?: string;
    limit?: number;
  }) {
    let list = [...DEMO_PRODUCTS];
    if (params?.category) {
      list = list.filter((p) => p.category === params.category);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (params?.limit) {
      list = list.slice(0, params.limit);
    }
    return list;
  }

  async getProducts(params?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const searchParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value) searchParams.append(key, value.toString());
        });
      }
      const query = searchParams.toString();
      const res = await this.get(`/products${query ? `?${query}` : ''}`);
      if (res.success && res.data) return res;
    }

    const products = this.filterDemoProducts(params);
    return {
      success: true,
      data: {
        products,
        pagination: {
          currentPage: 1,
          totalPages: 1,
          totalProducts: products.length,
          hasNextPage: false,
          hasPrevPage: false,
        },
      },
    };
  }

  async getProduct(id: string): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.get(`/products/${id}`);
      if (res.success) return res;
    }
    const product = DEMO_PRODUCTS.find((p) => p._id === id);
    return product
      ? { success: true, data: { product } }
      : { success: false, error: 'Product not found' };
  }

  async getProductBySlug(slug: string): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.get(`/products/slug/${slug}`);
      if (res.success) return res;
    }
    const product = DEMO_PRODUCTS.find((p) => p.slug === slug);
    return product
      ? { success: true, data: { product } }
      : { success: false, error: 'Product not found' };
  }

  async getFeaturedProducts(category?: string): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const query = category ? `?category=${category}` : '';
      const res = await this.get(`/products/featured${query}`);
      if (res.success) return res;
    }
    return { success: true, data: { products: this.filterDemoProducts({ category }) } };
  }

  async getLimitedEditionProducts(category?: string): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const query = category ? `?category=${category}` : '';
      const res = await this.get(`/products/limited-edition${query}`);
      if (res.success) return res;
    }
    return {
      success: true,
      data: {
        products: this.filterDemoProducts({ category }).filter((p) => p.isLimitedEdition),
      },
    };
  }

  // Contact endpoints (demo fallback confirms correspondence smoothly)
  async submitContactForm(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.post('/contact/submit', data);
      if (res.success) return res;
    }
    return {
      success: true,
      data: { demo: true },
      message: 'Your inquiry has been received (demo preview mode).',
    };
  }

  // Cart endpoints (with seamless localStorage fallback for live demos)
  async getCart(): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.get('/cart');
      if (res.success) return res;
    }
    return { success: true, data: { cart: getDemoCart() } };
  }

  async addToCart(product: string, quantity: number): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.post('/cart/add', { product, quantity });
      if (res.success) return res;
    }
    return { success: true, data: { cart: addDemoCartItem(product, quantity) } };
  }

  async updateCartItem(product: string, quantity: number): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.patch('/cart/update', { product, quantity });
      if (res.success) return res;
    }
    return { success: true, data: { cart: updateDemoCartItem(product, quantity) } };
  }

  async removeFromCart(productId: string): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.delete(`/cart/item/${productId}`);
      if (res.success) return res;
    }
    return { success: true, data: { cart: removeDemoCartItem(productId) } };
  }

  async clearCart(): Promise<ApiResponse> {
    if (!FORCE_DEMO) {
      const res = await this.delete('/cart/clear');
      if (res.success) return res;
    }
    return { success: true, data: { cart: clearDemoCart() } };
  }

  // Payment endpoints
  async createPaymentOrder(orderData: any) {
    return this.post('/payment/create-order', orderData);
  }

  async verifyPayment(paymentData: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    return this.post('/payment/verify', paymentData);
  }

  // Order endpoints
  async getOrders(params?: { page?: number; limit?: number; status?: string }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    const query = searchParams.toString();
    return this.get(`/orders${query ? `?${query}` : ''}`);
  }

  async getOrder(id: string) {
    return this.get(`/orders/${id}`);
  }

  async getOrderByNumber(orderNumber: string, email?: string) {
    const query = email ? `?email=${email}` : '';
    return this.get(`/orders/number/${orderNumber}${query}`);
  }

  // Waiting list endpoints
  async joinWaitingList(product: string, email: string, preferences?: any) {
    return this.post('/waiting-list/join', { product, email, preferences });
  }

  async getWaitingListStatus(productId: string) {
    return this.get(`/waiting-list/status/${productId}`);
  }

  async leaveWaitingList(productId: string, email?: string) {
    const endpoint = `/waiting-list/leave/${productId}`;
    if (email) {
      return this.request(endpoint, {
        method: 'DELETE',
        body: JSON.stringify({ email }),
      });
    }
    return this.delete(endpoint);
  }
}

export const api = new ApiClient(API_BASE_URL);
export default api;
