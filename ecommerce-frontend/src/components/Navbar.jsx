import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, cartCount } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-badge">TB</span>
          <span>TradeBridge</span>
          <span className="brand-tag">B2B</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/marketplace">Marketplace</NavLink>
          <NavLink to="/marketplace?category=Electronics">Categories</NavLink>
          {(!user || user.role === "BUYER") && <NavLink to="/orders">Orders</NavLink>}
          {user?.role === "SELLER" && (
            <>
              <NavLink to="/seller">Seller Dashboard</NavLink>
              <NavLink to="/seller/orders">Seller Orders</NavLink>
            </>
          )}
          {user?.role === "ADMIN" && <NavLink to="/admin">Admin Dashboard</NavLink>}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-pill">
                <span>{user.companyName || user.name}</span>
                <span className="role-badge">{user.role}</span>
              </span>
              {user.role === "BUYER" && (
                <Link to="/cart" className="cart-btn">
                  Cart <span className="cart-count">{cartCount}</span>
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
