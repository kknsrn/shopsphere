import { useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/store';
import { cartTotals, clearCart } from '../features/cart/cartSlice';
import { useCreateOrderMutation } from '../features/shop/shopApi';
import type { ShippingAddress } from '../features/shop/types';
import { errorMessage } from '../app/api';
import { Summary } from './CartPage';

const FIELDS: { key: keyof ShippingAddress; label: string; pattern?: string }[] = [
  { key: 'fullName', label: 'Full name' },
  { key: 'address', label: 'Address' },
  { key: 'city', label: 'City' },
  { key: 'pincode', label: 'Pincode', pattern: '\\d{6}' },
  { key: 'phone', label: 'Phone', pattern: '\\d{10}' },
];

export default function CheckoutPage() {
  const items = useAppSelector((s) => s.cart.items);
  const user = useAppSelector((s) => s.auth.user);
  const [addr, setAddr] = useState<ShippingAddress>({ fullName: user?.name || '', address: '', city: '', pincode: '', phone: '' });
  const [error, setError] = useState('');
  const [createOrder, { isLoading }] = useCreateOrderMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const placed = useRef(false);

  if (items.length === 0 && !placed.current) return <Navigate to="/cart" replace />;

  async function placeOrder(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const order = await createOrder({
        items: items.map((i) => ({ product: i.product, qty: i.qty })),
        shippingAddress: addr,
      }).unwrap();
      // Mark as placed so the empty-cart redirect doesn't override the navigation
      placed.current = true;
      dispatch(clearCart());
      navigate(`/order/${order._id}`, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <form className="container checkout-layout" onSubmit={placeOrder}>
      <div className="card stack">
        <h1>Shipping address</h1>
        {FIELDS.map((f) => (
          <label key={f.key}>
            {f.label}
            <input
              value={addr[f.key]}
              pattern={f.pattern}
              required
              onChange={(e) => setAddr({ ...addr, [f.key]: e.target.value })}
            />
          </label>
        ))}
        {error && <p className="error">{error}</p>}
      </div>
      <Summary {...cartTotals(items)}>
        <button className="btn primary full" disabled={isLoading}>{isLoading ? 'Placing order…' : 'Place order'}</button>
      </Summary>
    </form>
  );
}
