import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/store';
import { logout } from '../features/auth/authSlice';
import { selectCartCount } from '../features/cart/cartSlice';

export default function Navbar() {
  const user = useAppSelector((s) => s.auth.user);
  const count = useAppSelector(selectCartCount);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="inner">
        <Link to="/" className="brand">🛍️ ShopSphere</Link>
        <div className="spacer" />
        <NavLink to="/cart" className="navlink">
          Cart {count > 0 && <span className="badge">{count}</span>}
        </NavLink>
        {user ? (
          <>
            <NavLink to="/orders" className="navlink">My Orders</NavLink>
            {user.role === 'admin' && <NavLink to="/admin" className="navlink">Admin</NavLink>}
            <button
              className="btn sm"
              onClick={() => {
                dispatch(logout());
                navigate('/');
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <NavLink to="/login" className="btn sm primary">Login</NavLink>
        )}
      </div>
    </header>
  );
}
