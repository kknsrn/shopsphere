import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

export interface CartItem {
  product: string;
  name: string;
  image: string;
  price: number;
  stock: number;
  qty: number;
}

const KEY = 'shopsphere-cart';

function load(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]') as CartItem[];
  } catch {
    return [];
  }
}

function persist(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: load() },
  reducers: {
    addToCart(state, action: PayloadAction<CartItem>) {
      const existing = state.items.find((i) => i.product === action.payload.product);
      if (existing) existing.qty = Math.min(existing.stock, existing.qty + action.payload.qty);
      else state.items.push(action.payload);
      persist(state.items);
    },
    setQty(state, action: PayloadAction<{ product: string; qty: number }>) {
      const item = state.items.find((i) => i.product === action.payload.product);
      if (item) item.qty = Math.max(1, Math.min(item.stock, action.payload.qty));
      persist(state.items);
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.product !== action.payload);
      persist(state.items);
    },
    clearCart(state) {
      state.items = [];
      persist(state.items);
    },
  },
});

// Mirrors the server pricing rules so the summary matches the final order
export function cartTotals(items: CartItem[]) {
  const itemsPrice = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
  const shippingPrice = items.length === 0 || itemsPrice >= 999 ? 0 : 49;
  const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100;
  return { itemsPrice, shippingPrice, taxPrice, totalPrice: Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100 };
}

export const selectCartCount = (s: RootState) => s.cart.items.reduce((n, i) => n + i.qty, 0);
export const { addToCart, setQty, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
