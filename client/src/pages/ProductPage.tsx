import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAddReviewMutation, useGetProductQuery } from '../features/shop/shopApi';
import { formatINR } from '../features/shop/types';
import { addToCart } from '../features/cart/cartSlice';
import { useAppDispatch, useAppSelector } from '../app/store';
import { errorMessage } from '../app/api';
import Stars from '../components/Stars';

export default function ProductPage() {
  const { id = '' } = useParams();
  const { data: p, isLoading, isError } = useGetProductQuery(id);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [addReview, reviewState] = useAddReviewMutation();
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  if (isLoading) return <div className="container muted">Loading…</div>;
  if (isError || !p) return <div className="container error">Product not found.</div>;

  function add() {
    if (!p) return;
    dispatch(addToCart({ product: p._id, name: p.name, image: p.image, price: p.price, stock: p.stock, qty }));
    navigate('/cart');
  }

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    setReviewError('');
    try {
      await addReview({ id, rating, comment }).unwrap();
      setComment('');
    } catch (err) {
      setReviewError(errorMessage(err));
    }
  }

  return (
    <div className="container">
      <Link to="/" className="muted">← Back to shop</Link>
      <div className="product-detail">
        <img src={p.image} alt={p.name} />
        <div className="stack">
          <span className="badge">{p.category}</span>
          <h1>{p.name}</h1>
          {p.brand && <p className="muted">by {p.brand}</p>}
          <Stars value={p.rating} count={p.numReviews} />
          <p className="price big">{formatINR(p.price)}</p>
          <p>{p.description}</p>
          {p.stock > 0 ? (
            <div className="row">
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))} aria-label="Quantity">
                {Array.from({ length: Math.min(p.stock, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <button className="btn primary" onClick={add}>Add to cart</button>
              {p.stock <= 5 && <span className="warn">Only {p.stock} left</span>}
            </div>
          ) : (
            <p className="error">Out of stock</p>
          )}
        </div>
      </div>

      <section className="reviews">
        <h2>Reviews</h2>
        {p.reviews?.length === 0 && <p className="muted">No reviews yet.</p>}
        {p.reviews?.map((r) => (
          <div key={r._id} className="card review">
            <div className="row between">
              <strong>{r.name}</strong>
              <Stars value={r.rating} />
            </div>
            <p>{r.comment}</p>
            <small className="muted">{new Date(r.createdAt).toLocaleDateString()}</small>
          </div>
        ))}
        {user ? (
          <form className="card stack" onSubmit={submitReview}>
            <h3>Write a review</h3>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} aria-label="Rating">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>
              ))}
            </select>
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your experience" required minLength={3} />
            {reviewError && <p className="error">{reviewError}</p>}
            <button className="btn primary" disabled={reviewState.isLoading}>Submit review</button>
          </form>
        ) : (
          <p className="muted"><Link to="/login">Log in</Link> to write a review.</p>
        )}
      </section>
    </div>
  );
}
