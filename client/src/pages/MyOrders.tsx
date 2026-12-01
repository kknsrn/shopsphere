import { Link } from 'react-router-dom';
import { useMyOrdersQuery } from '../features/shop/shopApi';
import { formatINR } from '../features/shop/types';

export default function MyOrders() {
  const { data: orders = [], isLoading } = useMyOrdersQuery();
  return (
    <div className="container">
      <h1>My orders</h1>
      {isLoading && <p className="muted">Loading…</p>}
      {!isLoading && orders.length === 0 && <div className="empty">No orders yet. <Link to="/">Shop now</Link></div>}
      <div className="table-wrap">
        {orders.length > 0 && (
          <table>
            <thead>
              <tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><Link to={`/order/${o._id}`}>#{o._id.slice(-6).toUpperCase()}</Link></td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td>{formatINR(o.totalPrice)}</td>
                  <td><span className={`status ${o.status}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
