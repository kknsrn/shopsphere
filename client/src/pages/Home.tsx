import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGetCategoriesQuery, useGetProductsQuery } from '../features/shop/shopApi';
import { formatINR } from '../features/shop/types';
import Stars from '../components/Stars';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page') || 1);
  const [search, setSearch] = useState(q);

  const { data, isFetching, isError } = useGetProductsQuery({ q, category, sort, page });
  const { data: categories = [] } = useGetCategoriesQuery();

  // Debounce search input → URL
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== q) update({ q: search, page: '1' });
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v ? merged.set(k, v) : merged.delete(k)));
    setParams(merged);
  }

  return (
    <div className="container">
      <section className="hero">
        <h1>Everything you need, delivered.</h1>
        <p className="muted">Free shipping on orders above ₹999</p>
      </section>

      <div className="filters">
        <input placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => update({ category: e.target.value, page: '1' })}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {isError && <p className="error">Could not load products.</p>}
      {data && data.products.length === 0 && <div className="empty">No products match your search.</div>}

      <div className={`grid ${isFetching ? 'loading' : ''}`}>
        {data?.products.map((p) => (
          <Link key={p._id} to={`/product/${p._id}`} className="card product-card">
            <img src={p.image} alt={p.name} loading="lazy" />
            <span className="badge">{p.category}</span>
            <h3>{p.name}</h3>
            <Stars value={p.rating} count={p.numReviews} />
            <div className="row between">
              <strong className="price">{formatINR(p.price)}</strong>
              {p.stock === 0 ? <span className="error">Out of stock</span> : p.stock <= 5 && <span className="warn">Only {p.stock} left</span>}
            </div>
          </Link>
        ))}
      </div>

      {data && data.pages > 1 && (
        <div className="pagination">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
            <button key={n} className={`btn sm ${n === page ? 'primary' : ''}`} onClick={() => update({ page: String(n) })}>
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
