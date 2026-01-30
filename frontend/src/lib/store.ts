import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, api, authApi } from './api';

export interface CartItem { product_id: number; name: string; price: number; qty: number; image_url: string | null; }

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, qty: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => set((state) => {
        const existing = state.items.find((i) => i.product_id === item.product_id);
        if (existing) {
          return { items: state.items.map((i) => i.product_id === item.product_id ? { ...i, qty: i.qty + item.qty } : i) };
        }
        return { items: [...state.items, item] };
      }),
      removeItem: (productId) => set((state) => ({ items: state.items.filter((i) => i.product_id !== productId) })),
      updateQuantity: (productId, qty) => set((state) => ({ items: state.items.map((i) => i.product_id === productId ? { ...i, qty: Math.max(1, qty) } : i) })),
      clearCart: () => set({ items: [] }),
      getTotal: () => get().items.reduce((total, item) => total + item.price * item.qty, 0),
      getItemCount: () => get().items.reduce((count, item) => count + item.qty, 0),
    }),
    { name: 'cart-storage' }
  )
);

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, passwordConfirmation: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoading: false,
  isInitialized: false,
  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login({ email, password });
      api.setToken(response.token);
      set({ user: response.user, isLoading: false });
    } catch (error) { set({ isLoading: false }); throw error; }
  },
  register: async (name, email, password, passwordConfirmation) => {
    set({ isLoading: true });
    try {
      const response = await authApi.register({ name, email, password, password_confirmation: passwordConfirmation });
      api.setToken(response.token);
      set({ user: response.user, isLoading: false });
    } catch (error) { set({ isLoading: false }); throw error; }
  },
  logout: async () => {
    try { await authApi.logout(); } catch { }
    api.setToken(null);
    set({ user: null });
  },
  checkAuth: async () => {
    const token = api.getToken();
    if (!token) { set({ isInitialized: true }); return; }
    set({ isLoading: true });
    try {
      const response = await authApi.getUser();
      set({ user: response.user, isLoading: false, isInitialized: true });
    } catch { api.setToken(null); set({ user: null, isLoading: false, isInitialized: true }); }
  },
}));
