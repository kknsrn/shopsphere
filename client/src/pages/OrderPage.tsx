import { Link, useParams } from 'react-router-dom';
import { useGetOrderQuery, usePayOrderMutation } from '../features/shop/shopApi';
import { formatINR } from '../features/shop/types';
import { Summary } from './CartPage';

export default function OrderPage() {
  const { id = '' } = useParams();
  const { data: order, isLoading } = useGetOrderQuery(id);
  const [pay, payState] = usePayOrderMutation();

  if (isLoading) return <div className="container muted">Loading…</div>;
  if (!order) return <div className="container error">Order not found.</div>;

  const a = order.shippingAddress;
  return (
    <div className="container checkout-layout">
      <div className="stack">
        <h1>Order #{order._id.slice(-6).toUpperCase()}</h1>
        <span className={`status ${order.status}`}>{order.status}</span>
        <div className="card">
          <h3>Shipping to</h3>
          <p>{a.fullName}, {a.address}, {a.city} - {a.pincode}<br />📞 {a.phone}</p>
        </div>
        <div className="card stack">
          <h3>Items</h3>
          {order.items.map((i) => (
            <div key={i.product} className="row between">
              <Link to={`/product/${i.product}`}>{i.name} × {i.qty}</Link>
              <span>{formatINR(i.price * i.qty)}</span>
            </div>
          ))}
        </div>
      </div>
      <Summary {...order}>
        {order.status === 'pending' && (
          <>
            <button className="btn primary full" disabled={payState.isLoading} onClick={() => pay(order._id)}>
              {payState.isLoading ? 'Processing…' : 'Pay now (demo)'}
            </button>
            <small className="muted">Demo payment — no real money is charged.</small>
          </>
        )}
        {order.paidAt && <p className="success">Paid on {new Date(order.paidAt).toLocaleString()}</p>}
      </Summary>
    </div>
  );
}
