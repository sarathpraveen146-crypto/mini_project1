import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Cart() {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const { refreshCartCount } = useAuth();
  const navigate = useNavigate();

  const loadCart = async () => {
    try {
      const { data } = await api.get("/cart");
      setCart(data);
    } catch {
      toast.error("Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = async (productId, newQty) => {
    try {
      const { data } = await api.patch(`/cart/${productId}`, { quantity: newQty });
      setCart(data);
      refreshCartCount();
    } catch (err) {
      toast.error(err.response?.data?.message || "Cannot update quantity");
    }
  };

  const removeItem = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data);
      refreshCartCount();
      toast.info("Item removed");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  const validItems = (cart.items || []).filter((i) => i.product);
  const subtotal = validItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  if (loading) return <div className="container page-section">Loading cart...</div>;

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your cart</h1>
          <p className="page-subtitle">Quantities are checked against stock and MOQ</p>
        </div>
        <Link to="/marketplace" className="btn btn-outline btn-sm">
          ← Continue shopping
        </Link>
      </div>

      {validItems.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40 }}>
          <p style={{ color: "var(--muted)", marginBottom: 16 }}>Your cart is empty.</p>
          <Link to="/marketplace" className="btn btn-primary">
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 22, alignItems: "start" }}>
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {validItems.map((item) => {
              const p = item.product;
              const sellerName = p.seller?.companyName || p.seller?.name || "Seller";
              return (
                <div
                  key={p._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: 14,
                    borderBottom: "1px solid var(--border)",
                    gap: 12
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{p.name}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{sellerName}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                      ₹{p.price.toLocaleString("en-IN")} / unit · MOQ {p.minOrderQuantity}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div className="stepper">
                      <button onClick={() => updateQty(p._id, item.quantity - 1)}>-</button>
                      <span style={{ fontWeight: 700 }}>{item.quantity}</span>
                      <button onClick={() => updateQty(p._id, item.quantity + 1)}>+</button>
                    </div>
                    <div style={{ textAlign: "right", minWidth: 90 }}>
                      <div style={{ fontWeight: 700 }}>
                        ₹{(p.price * item.quantity).toLocaleString("en-IN")}
                      </div>
                      <button
                        onClick={() => removeItem(p._id)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--red)",
                          fontSize: "0.78rem",
                          cursor: "pointer"
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Order summary</h3>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.9rem" }}>
              <span style={{ color: "var(--muted)" }}>Items ({validItems.length})</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: "0.9rem" }}>
              <span style={{ color: "var(--muted)" }}>Delivery estimate</span>
              <span>Calculated at checkout</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 12,
                borderTop: "1px solid var(--border)",
                fontWeight: 800,
                fontSize: "1.1rem",
                marginBottom: 16
              }}
            >
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <button className="btn btn-primary" style={{ width: "100%" }} onClick={() => navigate("/checkout")}>
              Proceed to Checkout
            </button>
            <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 10 }}>
              Checkout creates a separate pending order for each seller in your cart.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
