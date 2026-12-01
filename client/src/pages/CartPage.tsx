import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/store';
import { cartTotals, removeFromCart, setQty } from '../features/cart/cartSlice';
import { formatINR } from '../features/shop/types';

export default function CartPage() {
  const items = useAppSelector((s) => s.cart.items);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const t = cartTotals(items);

  if (items.length === 0)
    return (
      <div className="container empty">
        <h2>Your cart is empty</h2>
        <Link to="/" className="btn primary">Start shopping</Link>
      </div>
    );

  return (
    <div className="container checkout-layout">
      <div className="stack">
        <h1>Shopping cart</h1>
        {items.map((i) => (
          <div key={i.product} className="card cart-item">
            <img src={i.image} alt={i.name} />
            <div className="stack grow">
              <Link to={`/product/${i.product}`}><strong>{i.name}</strong></Link>
              <span className="muted">{formatINR(i.price)}</span>
            </div>
            <input
              type="number"
              min={1}
              max={i.stock}
              value={i.qty}
              aria-label={`Quantity of ${i.name}`}
              onChange={(e) => dispatch(setQty({ product: i.product, qty: Number(e.target.value) }))}
            />
            <button className="btn sm danger" onClick={() => dispatch(removeFromCart(i.product))}>Remove</button>
          </div>
        ))}
      </div>
      <Summary {...t}>
        <button className="btn primary full" onClick={() => navigate('/checkout')}>Proceed to checkout</button>
      </Summary>
    </div>
  );
}

export function Summary({
  itemsPrice,
  shippingPrice,
  taxPrice,
  totalPrice,
  children,
}: ReturnType<typeof cartTotals> & { children?: React.ReactNode }) {
  return (
    <aside className="card stack summary">
      <h2>Order summary</h2>
      <div className="row between"><span>Items</span><span>{formatINR(itemsPrice)}</span></div>
      <div className="row between"><span>Shipping</span><span>{shippingPrice ? formatINR(shippingPrice) : 'Free'}</span></div>
      <div className="row between"><span>GST (18%)</span><span>{formatINR(taxPrice)}</span></div>
      <div className="row between total"><span>Total</span><span>{formatINR(totalPrice)}</span></div>
      {children}
    </aside>
  );
}
