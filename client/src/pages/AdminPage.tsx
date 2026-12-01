import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  useAllOrdersQuery,
  useDeleteProductMutation,
  useGetProductsQuery,
  useSaveProductMutation,
  useStatsQuery,
  useUpdateOrderStatusMutation,
} from '../features/shop/shopApi';
import { formatINR, type OrderStatus, type Product } from '../features/shop/types';
import { errorMessage } from '../app/api';

const EMPTY = { name: '', description: '', price: 0, category: '', brand: '', image: '', stock: 0 };
const STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];

export default function AdminPage() {
  const [tab, setTab] = useState<'products' | 'orders'>('products');
  const { data: stats } = useStatsQuery();

  return (
    <div className="container">
      <h1>Admin dashboard</h1>
      {stats && (
        <div className="stats">
          <div className="card"><span className="muted">Revenue</span><strong>{formatINR(stats.revenue)}</strong></div>
          <div className="card"><span className="muted">Paid orders</span><strong>{stats.paidOrders}</strong></div>
          <div className="card"><span className="muted">Products</span><strong>{stats.products}</strong></div>
          <div className="card"><span className="muted">Low stock (≤5)</span><strong>{stats.lowStock}</strong></div>
        </div>
      )}
      <div className="row tabs">
        <button className={`btn ${tab === 'products' ? 'primary' : ''}`} onClick={() => setTab('products')}>Products</button>
        <button className={`btn ${tab === 'orders' ? 'primary' : ''}`} onClick={() => setTab('orders')}>Orders</button>
      </div>
      {tab === 'products' ? <ProductsAdmin /> : <OrdersAdmin />}
    </div>
  );
}

function ProductsAdmin() {
  const { data } = useGetProductsQuery({ page: 1, sort: 'newest', q: '', category: '' });
  const [editing, setEditing] = useState<(typeof EMPTY & { _id?: string }) | null>(null);
  const [save, saveState] = useSaveProductMutation();
  const [remove] = useDeleteProductMutation();
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError('');
    const { _id, ...body } = editing;
    try {
      await save({ id: _id, body }).unwrap();
      setEditing(null);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const edit = (p: Product) =>
    setEditing({ _id: p._id, name: p.name, description: p.description, price: p.price, category: p.category, brand: p.brand, image: p.image, stock: p.stock });

  return (
    <div className="stack">
      <div className="row between">
        <h2>Products</h2>
        <button className="btn primary" onClick={() => setEditing({ ...EMPTY })}>+ New product</button>
      </div>
      {editing && (
        <form className="card admin-form" onSubmit={submit}>
          {(['name', 'category', 'brand', 'image'] as const).map((k) => (
            <label key={k}>
              {k[0].toUpperCase() + k.slice(1)}
              <input value={editing[k]} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} required={k !== 'brand'} type={k === 'image' ? 'url' : 'text'} />
            </label>
          ))}
          <label>Price (₹)<input type="number" min={0} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></label>
          <label>Stock<input type="number" min={0} value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} /></label>
          <label className="span2">Description<textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} required minLength={10} /></label>
          {error && <p className="error span2">{error}</p>}
          <div className="row span2">
            <button className="btn primary" disabled={saveState.isLoading}>Save</button>
            <button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {data?.products.map((p) => (
              <tr key={p._id}>
                <td><Link to={`/product/${p._id}`}>{p.name}</Link></td>
                <td>{p.category}</td>
                <td>{formatINR(p.price)}</td>
                <td className={p.stock <= 5 ? 'warn' : ''}>{p.stock}</td>
                <td><div className="row">
                  <button className="btn sm" onClick={() => edit(p)}>Edit</button>
                  <button className="btn sm danger" onClick={() => confirm(`Delete ${p.name}?`) && remove(p._id)}>Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersAdmin() {
  const { data: orders = [] } = useAllOrdersQuery();
  const [update] = useUpdateOrderStatusMutation();
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td><Link to={`/order/${o._id}`}>#{o._id.slice(-6).toUpperCase()}</Link></td>
              <td>{typeof o.user === 'object' ? o.user.name : '—'}</td>
              <td>{new Date(o.createdAt).toLocaleDateString()}</td>
              <td>{formatINR(o.totalPrice)}</td>
              <td>
                <select value={o.status} onChange={(e) => update({ id: o._id, status: e.target.value as OrderStatus })}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
